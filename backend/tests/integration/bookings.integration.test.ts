import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import request from "supertest";
import { app } from "../../src/app";
import { disconnectDatabase, prisma } from "../../src/config/database";
import { signAuthToken } from "../../src/utils/jwt";

describe("Bookings API - Integration Tests", () => {
  let adminToken: string;
  let userOneToken: string;
  let userTwoToken: string;

  const futureDate = (daysFromNow: number) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash("Password123!", 10);

    const [admin, userOne, userTwo] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Admin",
          email: "admin@bookings.test",
          passwordHash,
          role: Role.ADMIN,
        },
      }),
      prisma.user.create({
        data: {
          name: "User One",
          email: "user1@bookings.test",
          passwordHash,
          role: Role.USER,
        },
      }),
      prisma.user.create({
        data: {
          name: "User Two",
          email: "user2@bookings.test",
          passwordHash,
          role: Role.USER,
        },
      }),
    ]);

    adminToken = signAuthToken({ userId: admin.id, email: admin.email, role: admin.role });
    userOneToken = signAuthToken({
      userId: userOne.id,
      email: userOne.email,
      role: userOne.role,
    });
    userTwoToken = signAuthToken({
      userId: userTwo.id,
      email: userTwo.email,
      role: userTwo.role,
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await disconnectDatabase();
  });

  describe("POST /api/events/:id/book", () => {
    it("books tickets, decrements seatsAvailable, and records totalPrice", async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: "EVT-B1",
          name: "Tech Summit",
          venue: "Convention Hall",
          category: "conference",
          dateTime: futureDate(5),
          ticketPrice: 125.5,
          seatsAvailable: 10,
        },
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${userOneToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        eventId: event.id,
        tickets: 3,
        totalPrice: 376.5,
        status: "CONFIRMED",
      });

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(7);
    });

    it("rejects invalid ticket counts (0, negative, float, exceeding seats) without changing seatsAvailable", async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: "EVT-B2",
          name: "Jazz Show",
          venue: "Club",
          category: "concert",
          dateTime: futureDate(3),
          ticketPrice: 50,
          seatsAvailable: 4,
        },
      });

      for (const payload of [{ tickets: 0 }, { tickets: -2 }, { tickets: 1.5 }, { tickets: 5 }]) {
        const res = await request(app)
          .post(`/api/events/${event.id}/book`)
          .set("Authorization", `Bearer ${userOneToken}`)
          .send(payload);

        expect(res.status).toBe(400);
      }

      const untouched = await prisma.event.findUnique({ where: { id: event.id } });
      expect(untouched?.seatsAvailable).toBe(4);
    });

    it("rejects booking for a past event", async () => {
      const pastEvent = await prisma.event.create({
        data: {
          eventCode: "EVT-PAST-1",
          name: "Old Concert",
          venue: "Old Venue",
          category: "concert",
          dateTime: pastDate,
          ticketPrice: 40,
          seatsAvailable: 20,
        },
      });

      const res = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set("Authorization", `Bearer ${userOneToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      const untouched = await prisma.event.findUnique({ where: { id: pastEvent.id } });
      expect(untouched?.seatsAvailable).toBe(20);
    });

    it("prevents overselling under concurrent booking requests", async () => {
      const scarceEvent = await prisma.event.create({
        data: {
          eventCode: "EVT-SCARCE",
          name: "Limited VIP Show",
          venue: "Studio",
          category: "theatre",
          dateTime: futureDate(4),
          ticketPrice: 200,
          seatsAvailable: 3,
        },
      });

      const [resOne, resTwo] = await Promise.all([
        request(app)
          .post(`/api/events/${scarceEvent.id}/book`)
          .set("Authorization", `Bearer ${userOneToken}`)
          .send({ tickets: 2 }),
        request(app)
          .post(`/api/events/${scarceEvent.id}/book`)
          .set("Authorization", `Bearer ${userTwoToken}`)
          .send({ tickets: 2 }),
      ]);

      const statuses = [resOne.status, resTwo.status].sort();
      expect(statuses).toEqual([201, 400]);

      const updatedEvent = await prisma.event.findUnique({ where: { id: scarceEvent.id } });
      expect(updatedEvent?.seatsAvailable).toBe(1);
    });
  });

  describe("POST /api/events/:id/add-seats", () => {
    it("allows admin to add seats and rejects non-admin with 403", async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: "EVT-SEATS",
          name: "Stadium Match",
          venue: "Arena",
          category: "sports",
          dateTime: futureDate(6),
          ticketPrice: 60,
          seatsAvailable: 10,
        },
      });

      const userRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Authorization", `Bearer ${userOneToken}`)
        .send({ seats: 50 });
      expect(userRes.status).toBe(403);

      const adminRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.event.seatsAvailable).toBe(60);
    });
  });

  describe("GET /api/bookings/me & POST /api/bookings/:id/cancel", () => {
    it("lists only the logged-in user's bookings", async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: "EVT-ME",
          name: "Expo",
          venue: "Center",
          category: "conference",
          dateTime: futureDate(7),
          ticketPrice: 80,
          seatsAvailable: 20,
        },
      });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${userOneToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${userTwoToken}`)
        .send({ tickets: 1 });

      const userOneBookings = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userOneToken}`);

      expect(userOneBookings.status).toBe(200);
      expect(userOneBookings.body.bookings).toHaveLength(1);
      expect(userOneBookings.body.bookings[0].tickets).toBe(2);
    });

    it("allows owner to cancel before event start, restores seats, and prevents double cancel or other-user cancel", async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: "EVT-CAN",
          name: "Comedy Night",
          venue: "Laugh Club",
          category: "theatre",
          dateTime: futureDate(8),
          ticketPrice: 35,
          seatsAvailable: 10,
        },
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${userOneToken}`)
        .send({ tickets: 4 });

      const bookingId = bookRes.body.booking.id;

      // Another user cannot cancel
      const otherCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userTwoToken}`);
      expect(otherCancel.status).toBe(403);

      // Owner cancels successfully
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userOneToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe("CANCELLED");

      const afterCancelEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(afterCancelEvent?.seatsAvailable).toBe(10);

      // Cannot cancel twice
      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userOneToken}`);
      expect(secondCancel.status).toBe(400);
    });

    it("rejects cancellation if the event has already started", async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: "EVT-STARTED",
          name: "Started Show",
          venue: "Hall",
          category: "concert",
          dateTime: futureDate(1),
          ticketPrice: 50,
          seatsAvailable: 10,
        },
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${userOneToken}`)
        .send({ tickets: 2 });

      // Simulate event starting in the past
      await prisma.event.update({
        where: { id: event.id },
        data: { dateTime: pastDate },
      });

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
        .set("Authorization", `Bearer ${userOneToken}`);

      expect(cancelRes.status).toBe(400);
    });
  });
});
