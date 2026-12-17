import { Test } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { aBooking, anEvent, dara } from '../testing/fixtures.js';

// Unit tests: the real BookingsService with a fake PrismaService.
// They run in milliseconds and need no database.
describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: PrismaMock;

  beforeEach(async () => {
    prisma = createPrismaMock();
    // The same dependency injection as the app, but PrismaService is replaced
    const moduleRef = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(BookingsService);
  });

  describe('create', () => {
    // A finished example: arrange (what the fake database returns), act (call the
    // service), assert (what the service asked the database to do)
    it('adds the seats only if they still fit, then saves the booking for the logged-in user', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 27 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockResolvedValue(aBooking());

      await service.create(2, { seats: 2 }, dara);

      expect(prisma.event.updateMany).toHaveBeenCalledWith({
        where: { id: 2, booked: { lte: 28 } }, // 30 - 2
        data: { booked: { increment: 2 } },
      });
      expect(prisma.booking.create).toHaveBeenCalledWith({
        data: { seats: 2, eventId: 2, userId: dara.id },
      });
    });

    // A second example: an error, and a check that nothing was written
    it('404 when the event does not exist, without writing anything', async () => {
      prisma.event.findUnique.mockResolvedValue(null);
      await expect(service.create(99, { seats: 1 }, dara)).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.event.updateMany).not.toHaveBeenCalled();
      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    // A1: the four tests below replace the it.todo lines
    it('409 with the number of seats left when the update changed no row', async () => {
      // Arrange: the event has only 1 seat left (30 - 29), we try to book 2
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 29 }),
      );
      // updateMany matched no row, so nothing was changed
      prisma.event.updateMany.mockResolvedValue({ count: 0 });

      // Act + Assert: the message contains the seats that are left
      await expect(service.create(2, { seats: 2 }, dara)).rejects.toThrow(
        'Only 1 seat(s) left',
      );

      // No booking may be saved when the seats did not fit
      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    it('never says a negative number of seats is left', async () => {
      // CHANGED: booked: 30 gives 30 - 30 = 0, which never tests the clamp.
      // An overbooked event (32 of 30) gives -2 without the clamp,
      // so this test fails if the service forgets Math.max(0, ...).
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 32 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.create(2, { seats: 1 }, dara)).rejects.toThrow(
        'Only 0 seat(s) left',
      );
    });

    it('turns the unique constraint error (P2002) into 409 "already booked"', async () => {
      prisma.event.findUnique.mockResolvedValue(anEvent());
      prisma.event.updateMany.mockResolvedValue({ count: 1 });

      // Simulate the Prisma unique constraint violation
      prisma.booking.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: 'test',
        }),
      );

      // CHANGED: check the exception class (409) and not only the message
      const promise = service.create(2, { seats: 1 }, dara);
      await expect(promise).rejects.toThrow(ConflictException);
      await expect(promise).rejects.toThrow('You already booked this event');
      // This test stays red until you finish Part C2 (the try/catch in create)
    });

    it('lets other database errors through unchanged (they become a 500)', async () => {
      prisma.event.findUnique.mockResolvedValue(anEvent());
      prisma.event.updateMany.mockResolvedValue({ count: 1 });

      // Any other error (not P2002)
      prisma.booking.create.mockRejectedValue(
        new Error('Database connection lost'),
      );

      await expect(service.create(2, { seats: 1 }, dara)).rejects.toThrow(
        'Database connection lost',
      );
    });
  });

  describe('findOne and remove', () => {
    // A2: three tests
    it('returns my own booking', async () => {
      const booking = aBooking({ userId: dara.id });
      prisma.booking.findUnique.mockResolvedValue(booking);

      const result = await service.findOne(booking.id, dara);

      expect(result).toEqual(booking);
      // CHANGED: I only check the part I am sure about (the where),
      // so the test does not break when the include changes.
      expect(prisma.booking.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: booking.id } }),
      );
    });

    it('403 for someone else’s booking, 404 for a missing one', async () => {
      // Missing booking -> 404
      prisma.booking.findUnique.mockResolvedValue(null);
      await expect(service.findOne(999, dara)).rejects.toThrow(
        NotFoundException,
      );

      // Someone else’s booking -> 403
      // CHANGED: use the real class instead of a regex on the message.
      // Check in bookings.service.ts that it throws ForbiddenException.
      const otherBooking = aBooking({ userId: dara.id + 1 }); // not dara
      prisma.booking.findUnique.mockResolvedValue(otherBooking);
      await expect(service.findOne(otherBooking.id, dara)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('remove deletes the booking and gives the seats back, in one transaction', async () => {
      const booking = aBooking({ seats: 2, userId: dara.id, eventId: 5 });
      prisma.booking.findUnique.mockResolvedValue(booking);
      prisma.booking.delete.mockResolvedValue(booking);
      prisma.event.update.mockResolvedValue(anEvent());

      await service.remove(booking.id, dara);

      // Both writes happened, inside one transaction
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.booking.delete).toHaveBeenCalledWith({
        where: { id: booking.id },
      });
      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: 5 },
        data: { booked: { decrement: 2 } },
      });
    });
  });
});