import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from './events.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';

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

    // TODO A3
    it.todo(
      'search looks in the title and the location, ignoring case and spaces around it',
    );
    it.todo('an empty search is no search');
  });

  // TODO A3
  it.todo('create sets the organiser from the logged-in user');

  describe('update and remove: only the event’s own organiser', () => {
    // TODO A3
    it.todo('the owner may update');
    it.todo('another organiser gets 403 and nothing is written');
    it.todo('a missing event is 404 before any ownership check');
  });
});
