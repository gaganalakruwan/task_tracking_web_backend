import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';

interface AuthUser { id: string; email: string; role: Role; }

@ApiTags('tasks')
@ApiBearerAuth()
@Controller()
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get('tasks/my-tasks')
  @ApiOperation({ summary: 'Get all tasks assigned to the current user' })
  findMyTasks(@CurrentUser() user: AuthUser) {
    return this.tasksService.findMyTasks(user.id);
  }

  @Get('projects/:id/tasks')
  @ApiOperation({ summary: 'Get tasks for a project with filtering and pagination' })
  findAll(@Param('id') projectId: string, @Query() filters: FilterTasksDto) {
    return this.tasksService.findAllForProject(projectId, filters);
  }

  @Post('projects/:id/tasks')
  @Roles(Role.MANAGER, Role.ADMIN)
  @ApiOperation({ summary: 'Create a task in a project (Manager/Admin only)' })
  create(
    @Param('id') projectId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.create(projectId, user.id, user.role, dto);
  }

  @Get('tasks/:id')
  @ApiOperation({ summary: 'Get task detail with assignee and comments' })
  findOne(@Param('id') taskId: string) {
    return this.tasksService.findOne(taskId);
  }

  @Patch('tasks/:id')
  @ApiOperation({ summary: 'Update a task (assignee, project manager, or admin)' })
  update(
    @Param('id') taskId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(taskId, user.id, user.role, dto);
  }
}
