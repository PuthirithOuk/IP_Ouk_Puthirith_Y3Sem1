import { Test } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from './events.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { anEvent, dara } from '../testing/fixtures.js';

// GUESS 1: the field that stores the owner of an event is "organiserId".
// Check prisma/schema.prisma and rename it here if it is called differently.
const OWNER_FIELD = 'organiserId';

// Two organisers built from the dara fixture, so we do not depend on
// other fixtures. If fixtures.ts already has organisers, use those instead.
const owner = { ...dara, id: 10, role: 'ORGANISER' };
const otherOrganiser = { ...dara, id: 11, role: 'ORGANISER' };

describe('EventsService', () => {
  let service: EventsService;
  let prisma: PrismaMock;

  beforeEach(async () => {
    prisma = createPrismaMock();
    const moduleRef = await Test.createTestingModule({
      providers: [EventsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(EventsService);
  });

  describe('findAll', () => {
    it('without filters: all events, soonest first', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll();
      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: { category: undefined },
        orderBy: { startsAt: 'asc' },
      });
    });

    // A3-1
    it('search looks in the title and the location, ignoring case and spaces around it', async () => {
      prisma.event.findMany.mockResolvedValue([]);

      // GUESS 2: findAll(category, search). If your method takes one object,
      // change this to service.findAll({ search: '  Jazz  ' }).
      await service.findAll({ search: '  Jazz  ' });

      // Arrange is only the empty list. We check what the service asked for:
      // trimmed text ("Jazz", not "  Jazz  "), both fields, case-insensitive.
      const args = prisma.event.findMany.mock.calls[0][0];
      expect(args.where.OR).toEqual(
        expect.arrayContaining([
          { title: { contains: 'Jazz', mode: 'insensitive' } },
          { location: { contains: 'Jazz', mode: 'insensitive' } },
        ]),
      );
    });

    // A3-2
    it('an empty search is no search', async () => {
      prisma.event.findMany.mockResolvedValue([]);

      // Only spaces: the service should behave as if no search was given
      await service.findAll({ search: '   ' });

      const args = prisma.event.findMany.mock.calls[0][0];
      expect(args.where.OR).toBeUndefined();
    });
  });

  // A3-3
  it('create sets the organiser from the logged-in user', async () => {
    prisma.event.create.mockResolvedValue(anEvent());

    // GUESS 3: create(dto, user). Change the order if yours is different.
    const dto = { title: 'Jazz night', location: 'Main hall' } as any;
    await service.create(dto, owner as any);

    // The organiser comes from the token, never from the request body
    expect(prisma.event.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ [OWNER_FIELD]: owner.id }),
    });
  });

  describe('update and remove: only the event’s own organiser', () => {
    // A3-4
    it('the owner may update', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ id: 2, [OWNER_FIELD]: owner.id } as any),
      );
      prisma.event.update.mockResolvedValue(anEvent());

      // GUESS 4: update(id, dto, user)
      await service.update(2, { title: 'New title' } as any, owner as any);

      expect(prisma.event.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 2 },
          data: expect.objectContaining({ title: 'New title' }),
        }),
      );
    });

    // A3-5
    it('another organiser gets 403 and nothing is written', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ id: 2, [OWNER_FIELD]: owner.id } as any),
      );

      await expect(
        service.update(2, { title: 'Hacked' } as any, otherOrganiser as any),
      ).rejects.toThrow(ForbiddenException);

      // Nothing was written, for update and for remove
      expect(prisma.event.update).not.toHaveBeenCalled();
      await expect(
        service.remove(2, otherOrganiser as any),
      ).rejects.toThrow(ForbiddenException);
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });

    // A3-6
    it('a missing event is 404 before any ownership check', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.update(99, { title: 'X' } as any, owner as any),
      ).rejects.toThrow(NotFoundException);
      await expect(service.remove(99, owner as any)).rejects.toThrow(
        NotFoundException,
      );

      expect(prisma.event.update).not.toHaveBeenCalled();
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });
  });
});