import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaMock;
  // A fake JwtService: we test our code, not the jsonwebtoken library
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed.token.here') };

  beforeEach(async () => {
    prisma = createPrismaMock();
    jwt.signAsync.mockClear();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('can be created', () => {
    expect(service).toBeDefined();
  });

  // TODO A4. Tip: argon2.hash('student-pass') in a beforeAll gives a real hash to log in with.
  describe('register', () => {
    it.todo('stores a lower-case email and an argon2 hash, never the password');
    it.todo('409 if the email is taken, in any letter case');
  });

  describe('login', () => {
    it.todo(
      'signs a token with the user id as `sub`, and returns the user without the hash',
    );
    it.todo('the same 401 for a wrong password and for an unknown email');
  });

  describe('me', () => {
    it.todo('returns the user without the hash');
    it.todo('401 if the account was deleted after the token was issued');
  });
});
