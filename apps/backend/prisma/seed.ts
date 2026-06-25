import { PrismaClient, Role, ProjectRole, TaskStatus, TaskPriority } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const connectionString = process.env['DATABASE_URL'] as string;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@mail.com' },
    update: {},
    create: {
      email: 'admin@mail.com',
      name: 'Admin User',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@mail.com' },
    update: {},
    create: {
      email: 'manager@mail.com',
      name: 'Manager User',
      passwordHash,
      role: Role.MANAGER,
    },
  });

  const member = await prisma.user.upsert({
    where: { email: 'member@mail.com' },
    update: {},
    create: {
      email: 'member@mail.com',
      name: 'Member User',
      passwordHash,
      role: Role.MEMBER,
    },
  });

  const project = await prisma.project.upsert({
    where: { id: 'seed-project-001' },
    update: {},
    create: {
      id: 'seed-project-001',
      name: 'TeamSync Demo',
      description: 'A demo project for the TeamSync platform',
      ownerId: admin.id,
    },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: admin.id } },
    update: {},
    create: { projectId: project.id, userId: admin.id, role: ProjectRole.MANAGER },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: manager.id } },
    update: {},
    create: { projectId: project.id, userId: manager.id, role: ProjectRole.MANAGER },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: member.id } },
    update: {},
    create: { projectId: project.id, userId: member.id, role: ProjectRole.MEMBER },
  });

  const tasks = [
    { id: 'seed-task-001', title: 'Set up CI/CD pipeline', status: TaskStatus.DONE, priority: TaskPriority.HIGH, assigneeId: admin.id, dueDate: new Date('2026-06-01') },
    { id: 'seed-task-002', title: 'Design database schema', status: TaskStatus.DONE, priority: TaskPriority.HIGH, assigneeId: manager.id, dueDate: new Date('2026-06-05') },
    { id: 'seed-task-003', title: 'Build authentication API', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, assigneeId: manager.id, dueDate: new Date('2026-07-01') },
    { id: 'seed-task-004', title: 'Create project dashboard UI', status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, assigneeId: member.id, dueDate: new Date('2026-07-15') },
    { id: 'seed-task-005', title: 'Write API documentation', status: TaskStatus.TODO, priority: TaskPriority.LOW, assigneeId: member.id, dueDate: new Date('2026-07-30') },
  ];

  for (const task of tasks) {
    await prisma.task.upsert({
      where: { id: task.id },
      update: {},
      create: { ...task, projectId: project.id },
    });
  }

  console.log('Seed completed successfully');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
