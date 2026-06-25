import { RolesGuard } from './roles.guard';
import { Reflector } from '@nestjs/core';
import { ExecutionContext } from '@nestjs/common';
import { Role } from '@prisma/client';

const mockReflector = (roles: Role[] | undefined) =>
  ({ getAllAndOverride: jest.fn().mockReturnValue(roles) }) as unknown as Reflector;

const mockContext = (userRole: Role) =>
  ({
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({
      getRequest: () => ({ user: { role: userRole } }),
    }),
  }) as unknown as ExecutionContext;

describe('RolesGuard', () => {
  it('allows access when no roles required', () => {
    const guard = new RolesGuard(mockReflector(undefined));
    expect(guard.canActivate(mockContext(Role.MEMBER))).toBe(true);
  });

  it('allows ADMIN when ADMIN role required', () => {
    const guard = new RolesGuard(mockReflector([Role.ADMIN]));
    expect(guard.canActivate(mockContext(Role.ADMIN))).toBe(true);
  });

  it('allows MANAGER when MANAGER role required', () => {
    const guard = new RolesGuard(mockReflector([Role.MANAGER]));
    expect(guard.canActivate(mockContext(Role.MANAGER))).toBe(true);
  });

  it('blocks MEMBER when MANAGER role required', () => {
    const guard = new RolesGuard(mockReflector([Role.MANAGER]));
    expect(guard.canActivate(mockContext(Role.MEMBER))).toBe(false);
  });

  it('allows ADMIN when MANAGER role required (ADMIN is superuser)', () => {
    const guard = new RolesGuard(mockReflector([Role.MANAGER]));
    expect(guard.canActivate(mockContext(Role.ADMIN))).toBe(true);
  });
});
