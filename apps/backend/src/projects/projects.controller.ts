import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role, ProjectRole } from '@prisma/client';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';

interface AuthUser {
  id: string;
  email: string;
  role: Role;
}

@ApiTags('projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all projects for current user' })
  findAll(@CurrentUser() user: AuthUser) {
    return this.projectsService.findAllForUser(user.id);
  }

  @Post()
  @Roles(Role.MANAGER, Role.ADMIN)
  @ApiOperation({ summary: 'Create a new project (Manager/Admin only)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateProjectDto) {
    return this.projectsService.create(user.id, dto);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get members of a project' })
  getMembers(@Param('id') projectId: string, @CurrentUser() user: AuthUser) {
    return this.projectsService.getMembers(projectId, user.id, user.role);
  }

  @Post(':id/members')
  @Roles(Role.MANAGER, Role.ADMIN)
  @ApiOperation({ summary: 'Add a member to a project (Manager/Admin only)' })
  addMember(
    @Param('id') projectId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { userId: string; role?: 'MANAGER' | 'MEMBER' },
  ) {
    const role = body.role === 'MANAGER' ? ProjectRole.MANAGER : ProjectRole.MEMBER;
    return this.projectsService.addMember(projectId, user.id, user.role, body.userId, role);
  }
}
