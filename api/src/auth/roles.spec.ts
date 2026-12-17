import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles, RolesGuard } from './roles.js';
import type { AuthUser } from './auth-user.js';

// A guard is a plain class: give it a fake ExecutionContext and call canActivate
function contextFor(user: AuthUser, handler: () => void): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

class Routes {
  @Roles(['ORGANISER'])
  create() {}

  open() {}
}

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());
  const organiser: AuthUser = {
    id: 1,
    email: 'organiser@example.edu',
    role: 'ORGANISER',
  };
  // A second user with a different role, for the refusal test
  const student: AuthUser = {
    id: 2,
    email: 'student@example.edu',
    role: 'STUDENT',
  };

  it('lets an organiser call an @Roles(["ORGANISER"]) route', () => {
    expect(
      guard.canActivate(contextFor(organiser, Routes.prototype.create)),
    ).toBe(true);
  });

  // A5: the two tests below replace the it.todo lines
  it('refuses a student with 403', () => {
    // A guard that returns false makes Nest answer 403.
    // CHECK in roles.ts: if your guard throws ForbiddenException instead,
    // use this version (and import ForbiddenException from '@nestjs/common'):
    //   expect(() =>
    //     guard.canActivate(contextFor(student, Routes.prototype.create)),
    //   ).toThrow(ForbiddenException);
    expect(() =>
    guard.canActivate(contextFor(student, Routes.prototype.create)),
  ).toThrow(ForbiddenException);
  });

  it('a route without @Roles is open to every logged-in user', () => {
    // `open` has no @Roles, so no role is required: student and organiser pass
    expect(guard.canActivate(contextFor(student, Routes.prototype.open))).toBe(
      true,
    );
    expect(
      guard.canActivate(contextFor(organiser, Routes.prototype.open)),
    ).toBe(true);
  });
});