import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectRole } from '@prisma/client';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async findAllForUser(userId: string) {
    return this.prisma.project.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { members: true, tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, dto: CreateProjectDto) {
    return this.prisma.project.create({
      data: {
        name: dto.name,
        description: dto.description,
        ownerId: userId,
        members: {
          create: { userId, role: ProjectRole.MANAGER },
        },
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async getMembers(projectId: string, userId: string, userRole: string) {
    if (userRole !== 'ADMIN') {
      await this.assertMember(projectId, userId);
    }
    return this.prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { user: { name: 'asc' } },
    });
  }

  async addMember(projectId: string, requesterId: string, requesterRole: string, targetUserId: string, role: ProjectRole = ProjectRole.MEMBER) {
    await this.assertManager(projectId, requesterId, requesterRole);
    const existing = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: targetUserId } },
    });
    if (existing) throw new ConflictException('User is already a member of this project');
    return this.prisma.projectMember.create({
      data: { projectId, userId: targetUserId, role },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async assertMember(projectId: string, userId: string) {
    const member = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    if (!member) throw new NotFoundException('Project not found');
    return member;
  }

  async assertManager(projectId: string, userId: string, userRole: string) {
    if (userRole === 'ADMIN') return;
    const member = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    if (!member || member.role !== ProjectRole.MANAGER) {
      throw new ForbiddenException('Manager or Admin access required');
    }
  }
}
