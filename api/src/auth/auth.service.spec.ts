import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaMock;
  // A fake JwtService: we test our code, not the jsonwebtoken library
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed.token.here') };

  // A real argon2 hash, made once (hashing is slow, so not in every test)
  let hash: string;
  beforeAll(async () => {
    hash = await argon2.hash('student-pass');
  });

  // A user row as the fake database would return it
  // GUESS 1: the column that stores the hash is called "passwordHash".
  // Check prisma/schema.prisma and rename it here if it is different.
  const HASH_FIELD = 'passwordHash';
  const aUserRow = () => ({
    id: 7,
    email: 'dara@example.com',
    name: 'Dara',
    role: 'STUDENT',
    [HASH_FIELD]: hash,
  });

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

  // A4: the six tests below replace the it.todo lines
  describe('register', () => {
    it('stores a lower-case email and an argon2 hash, never the password', async () => {
      // Arrange: the email is free, and create returns what it was given
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockImplementation(async ({ data }: any) => ({
        id: 1,
        ...data,
      }));

      // Act: GUESS 2: register(dto) with { email, password, name }
      await service.register({
        email: 'Dara@Example.COM',
        password: 'student-pass',
        name: 'Dara',
      } as any);

      // Assert: look at what the service asked the database to store
      const { data } = prisma.user.create.mock.calls[0][0];
      expect(data.email).toBe('dara@example.com');
      expect(data[HASH_FIELD]).toMatch(/^\$argon2/);
      // The plain password must not be stored anywhere in the data
      expect(data.password).toBeUndefined();
      expect(JSON.stringify(data)).not.toContain('student-pass');
    });

    it('409 if the email is taken, in any letter case', async () => {
      // GUESS 3: the service looks the email up first (findUnique).
      // If it relies on the P2002 error of create instead, see the notes.
      prisma.user.findUnique.mockResolvedValue(aUserRow());

      await expect(
        service.register({
          email: 'DARA@EXAMPLE.COM',
          password: 'student-pass',
          name: 'Dara',
        } as any),
      ).rejects.toThrow(ConflictException);

      // The lookup used the lower-case email, so "DARA@" finds "dara@"
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'dara@example.com' },
      });
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('signs a token with the user id as `sub`, and returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue(aUserRow());

      // GUESS 4: login(dto) with { email, password }
      const result = await service.login({
        email: 'dara@example.com',
        password: 'student-pass',
      } as any);

      // The token payload has the user id as `sub`
      expect(jwt.signAsync).toHaveBeenCalledWith(
        expect.objectContaining({ sub: 7 }),
      );
      // Whatever the shape of the result is, the hash is not in it
      const json = JSON.stringify(result);
      expect(json).not.toContain(HASH_FIELD);
      expect(json).not.toContain(hash);
      // ...and the signed token is
      expect(json).toContain('signed.token.here');
    });

    it('the same 401 for a wrong password and for an unknown email', async () => {
      // Wrong password
      prisma.user.findUnique.mockResolvedValue(aUserRow());
      const wrongPassword = service.login({
        email: 'dara@example.com',
        password: 'not-the-password',
      } as any);
      await expect(wrongPassword).rejects.toThrow(UnauthorizedException);

      // Unknown email
      prisma.user.findUnique.mockResolvedValue(null);
      const unknownEmail = service.login({
        email: 'nobody@example.com',
        password: 'student-pass',
      } as any);
      await expect(unknownEmail).rejects.toThrow(UnauthorizedException);

      // Same message too, so an attacker cannot tell which emails exist
      const messageOf = async (p: Promise<unknown>) =>
        p.catch((e: Error) => e.message);
      prisma.user.findUnique.mockResolvedValue(aUserRow());
      const m1 = await messageOf(
        service.login({ email: 'dara@example.com', password: 'wrong' } as any),
      );
      prisma.user.findUnique.mockResolvedValue(null);
      const m2 = await messageOf(
        service.login({ email: 'nobody@example.com', password: 'x' } as any),
      );
      expect(m1).toBe(m2);

      // No token was signed in any of these cases
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });
  });

  describe('me', () => {
    it('returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue(aUserRow());

      // GUESS 5: me(userId). If yours takes the user object, pass { id: 7 }.
      const result = await service.me(7);

      expect(result).toMatchObject({ id: 7, email: 'dara@example.com' });
      expect(JSON.stringify(result)).not.toContain(HASH_FIELD);
    });

    it('401 if the account was deleted after the token was issued', async () => {
      // The token is still valid, but the user row is gone
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.me(7)).rejects.toThrow(UnauthorizedException);
    });
  });
});