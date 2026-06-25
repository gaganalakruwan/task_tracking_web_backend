import { Test } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';
import { TaskStatus, TaskPriority } from '@prisma/client';

const mockTasks = [
  { id: '1', title: 'Task 1', status: TaskStatus.TODO, priority: TaskPriority.HIGH, assigneeId: 'user1', dueDate: new Date('2026-07-01'), createdAt: new Date('2026-06-01'), projectId: 'proj1', description: null, updatedAt: new Date(), comments: [], assignee: null },
  { id: '2', title: 'Task 2', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.MEDIUM, assigneeId: 'user2', dueDate: new Date('2026-07-10'), createdAt: new Date('2026-06-02'), projectId: 'proj1', description: null, updatedAt: new Date(), comments: [], assignee: null },
  { id: '3', title: 'Task 3', status: TaskStatus.DONE, priority: TaskPriority.LOW, assigneeId: 'user1', dueDate: new Date('2026-06-15'), createdAt: new Date('2026-06-03'), projectId: 'proj1', description: null, updatedAt: new Date(), comments: [], assignee: null },
];

const mockPrisma = {
  task: {
    findMany: jest.fn(),
    count: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  projectMember: {
    findUnique: jest.fn(),
  },
};

const mockProjectsService = {
  assertManager: jest.fn(),
};

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ProjectsService, useValue: mockProjectsService },
      ],
    }).compile();
    service = module.get<TasksService>(TasksService);
    jest.clearAllMocks();
  });

  describe('findAllForProject', () => {
    it('returns paginated tasks for a project', async () => {
      mockPrisma.task.findMany.mockResolvedValue(mockTasks);
      mockPrisma.task.count.mockResolvedValue(3);

      const result = await service.findAllForProject('proj1', {});

      expect(result.data).toHaveLength(3);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(mockPrisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { projectId: 'proj1' } }),
      );
    });

    it('filters by status', async () => {
      mockPrisma.task.findMany.mockResolvedValue([mockTasks[0]]);
      mockPrisma.task.count.mockResolvedValue(1);

      await service.findAllForProject('proj1', { status: TaskStatus.TODO });

      expect(mockPrisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { projectId: 'proj1', status: TaskStatus.TODO },
        }),
      );
    });

    it('filters by priority', async () => {
      mockPrisma.task.findMany.mockResolvedValue([mockTasks[0]]);
      mockPrisma.task.count.mockResolvedValue(1);

      await service.findAllForProject('proj1', { priority: TaskPriority.HIGH });

      expect(mockPrisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { projectId: 'proj1', priority: TaskPriority.HIGH },
        }),
      );
    });

    it('filters by assigneeId', async () => {
      mockPrisma.task.findMany.mockResolvedValue([mockTasks[0], mockTasks[2]]);
      mockPrisma.task.count.mockResolvedValue(2);

      await service.findAllForProject('proj1', { assigneeId: 'user1' });

      expect(mockPrisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { projectId: 'proj1', assigneeId: 'user1' },
        }),
      );
    });

    it('applies pagination with page and limit', async () => {
      mockPrisma.task.findMany.mockResolvedValue([mockTasks[2]]);
      mockPrisma.task.count.mockResolvedValue(3);

      const result = await service.findAllForProject('proj1', { page: 2, limit: 2 });

      expect(result.page).toBe(2);
      expect(result.limit).toBe(2);
      expect(mockPrisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 2, take: 2 }),
      );
    });

    it('sorts by dueDate ascending', async () => {
      mockPrisma.task.findMany.mockResolvedValue(mockTasks);
      mockPrisma.task.count.mockResolvedValue(3);

      await service.findAllForProject('proj1', { sortBy: 'dueDate', sortOrder: 'asc' });

      expect(mockPrisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { dueDate: 'asc' } }),
      );
    });
  });
});
