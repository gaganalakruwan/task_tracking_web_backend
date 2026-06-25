import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private projectsService: ProjectsService,
  ) {}

  async findMyTasks(userId: string) {
    return this.prisma.task.findMany({
      where: { assigneeId: userId },
      orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
      include: {
        assignee: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
      },
    });
  }

  async findAllForProject(projectId: string, filters: FilterTasksDto) {
    const {
      status,
      priority,
      assigneeId,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = filters;

    const where = {
      projectId,
      ...(status && { status }),
      ...(priority && { priority }),
      ...(assigneeId && { assigneeId }),
    };

    const [data, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          assignee: { select: { id: true, name: true, email: true } },
        },
      }),
      this.prisma.task.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(taskId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        comments: {
          include: { author: { select: { id: true, name: true, email: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async create(projectId: string, userId: string, userRole: string, dto: CreateTaskDto) {
    await this.projectsService.assertManager(projectId, userId, userRole);
    return this.prisma.task.create({
      data: {
        ...dto,
        projectId,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
      },
    });
  }

  private resolveTimestamps(
    currentStatus: string,
    newStatus?: string,
  ): { startedAt?: Date | null; completedAt?: Date | null } {
    if (!newStatus || newStatus === currentStatus) return {};

    if (newStatus === 'TODO') {
      return { startedAt: null, completedAt: null };
    }
    if (newStatus === 'IN_PROGRESS') {
      // Set startedAt only if not already set; always clear completedAt
      return {
        startedAt: currentStatus === 'TODO' ? new Date() : undefined,
        completedAt: null,
      };
    }
    if (newStatus === 'DONE') {
      return { completedAt: new Date() };
    }
    return {};
  }

  async update(taskId: string, userId: string, userRole: string, dto: UpdateTaskDto) {
    const task = await this.findOne(taskId);

    const isAdmin = userRole === 'ADMIN';
    const isAssignee = task.assigneeId === userId;
    const isProjectManager = await this.projectsService
      .assertManager(task.projectId, userId, userRole)
      .then(() => true)
      .catch(() => false);

    if (!isAdmin && !isAssignee && !isProjectManager) {
      throw new ForbiddenException('You do not have permission to update this task');
    }

    const timestampData = this.resolveTimestamps(task.status, dto.status);

    return this.prisma.task.update({
      where: { id: taskId },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        ...timestampData,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
      },
    });
  }
}
