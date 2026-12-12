import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import request from "supertest";
import { app } from "../../src/app";
import { disconnectDatabase, prisma } from "../../src/config/database";
import { signAuthToken } from "../../src/utils/jwt";

describe("Events API - Integration Tests", () => {
  let adminToken: string;
  let userToken: string;

  const futureDate = (daysFromNow: number) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash("Password123!", 10);

    const admin = await prisma.user.create({
      data: {
        name: "Admin User",
        email: "admin@test.com",
        passwordHash,
        role: Role.ADMIN,
      },
    });

    const regularUser = await prisma.user.create({
      data: {
        name: "Regular User",
        email: "user@test.com",
        passwordHash,
        role: Role.USER,
      },
    });

    adminToken = signAuthToken({
      userId: admin.id,
      email: admin.email,
      role: admin.role,
    });
    userToken = signAuthToken({
      userId: regularUser.id,
      email: regularUser.email,
      role: regularUser.role,
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await disconnectDatabase();
  });

  describe("Authentication & Authorization", () => {
    it("rejects unauthenticated access to GET /api/events with 401", async () => {
      const res = await request(app).get("/api/events");
      expect(res.status).toBe(401);
    });

    it("rejects non-admin POST /api/events with 403 Forbidden", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventCode: "EVT-100",
          name: "User Attempt",
          venue: "Hall",
          category: "concert",
          dateTime: futureDate(5),
          ticketPrice: 50,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(403);
    });
  });

  describe("POST /api/events", () => {
    it("allows admin to create an event and returns 201", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-CON-101",
          name: "Jazz Night",
          venue: "Symphony Hall",
          category: "concert",
          dateTime: futureDate(10),
          ticketPrice: 75.5,
          seatsAvailable: 80,
        });

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        eventCode: "EVT-CON-101",
        name: "Jazz Night",
        venue: "Symphony Hall",
        category: "concert",
        ticketPrice: 75.5,
        seatsAvailable: 80,
      });
    });

    it("rejects duplicate eventCode with 409 Conflict", async () => {
      const payload = {
        eventCode: "EVT-DUP-1",
        name: "First Event",
        venue: "Hall A",
        category: "conference",
        dateTime: futureDate(4),
        ticketPrice: 100,
        seatsAvailable: 50,
      };

      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(payload);

      const dupRes = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...payload, name: "Second Event" });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error).toBeDefined();
    });
  });

  describe("GET /api/events", () => {
    it("returns only upcoming events ordered chronologically", async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: "EVT-PAST",
            name: "Past Event",
            venue: "Old Hall",
            category: "theatre",
            dateTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
            ticketPrice: 20,
            seatsAvailable: 10,
          },
          {
            eventCode: "EVT-LATER",
            name: "Later Event",
            venue: "Main Hall",
            category: "concert",
            dateTime: new Date(futureDate(12)),
            ticketPrice: 50,
            seatsAvailable: 50,
          },
          {
            eventCode: "EVT-SOONER",
            name: "Sooner Event",
            venue: "Main Hall",
            category: "sports",
            dateTime: new Date(futureDate(3)),
            ticketPrice: 30,
            seatsAvailable: 40,
          },
        ],
      });

      const res = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        "EVT-SOONER",
        "EVT-LATER",
      ]);
    });
  });

  describe("GET /api/events/search", () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: "EVT-S1",
            name: "Indie Rock Festival",
            venue: "Madison Square",
            category: "concert",
            dateTime: new Date(futureDate(5)),
            ticketPrice: 120,
            seatsAvailable: 200,
          },
          {
            eventCode: "EVT-S2",
            name: "TypeScript Conf",
            venue: "Tech Hub",
            category: "conference",
            dateTime: new Date(futureDate(15)),
            ticketPrice: 300,
            seatsAvailable: 150,
          },
        ],
      });
    });

    it("filters events by name, category, and price range", async () => {
      const res = await request(app)
        .get("/api/events/search")
        .query({ name: "rock", category: "concert", minPrice: 100, maxPrice: 150 })
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe("EVT-S1");
    });

    it("filters events by venue and date range", async () => {
      const startDate = futureDate(10);
      const endDate = futureDate(20);

      const res = await request(app)
        .get("/api/events/search")
        .query({ venue: "tech", startDate, endDate })
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe("EVT-S2");
    });
  });

  describe("PUT /api/events/:id & DELETE /api/events/:id", () => {
    it("allows admin to update an event and rejects conflicting eventCode", async () => {
      const evt1 = await prisma.event.create({
        data: {
          eventCode: "EVT-U1",
          name: "Original Name",
          venue: "Venue 1",
          category: "theatre",
          dateTime: new Date(futureDate(8)),
          ticketPrice: 40,
          seatsAvailable: 30,
        },
      });
      await prisma.event.create({
        data: {
          eventCode: "EVT-U2",
          name: "Other Event",
          venue: "Venue 2",
          category: "sports",
          dateTime: new Date(futureDate(9)),
          ticketPrice: 60,
          seatsAvailable: 50,
        },
      });

      const conflictRes = await request(app)
        .put(`/api/events/${evt1.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventCode: "EVT-U2" });

      expect(conflictRes.status).toBe(409);

      const updateRes = await request(app)
        .put(`/api/events/${evt1.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated Name", ticketPrice: 55 });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.event.name).toBe("Updated Name");
      expect(updateRes.body.event.ticketPrice).toBe(55);
    });

    it("rejects non-admin DELETE and allows admin DELETE", async () => {
      const evt = await prisma.event.create({
        data: {
          eventCode: "EVT-DEL",
          name: "Deletable Event",
          venue: "Venue",
          category: "concert",
          dateTime: new Date(futureDate(6)),
          ticketPrice: 25,
          seatsAvailable: 20,
        },
      });

      const userDelRes = await request(app)
        .delete(`/api/events/${evt.id}`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(userDelRes.status).toBe(403);

      const adminDelRes = await request(app)
        .delete(`/api/events/${evt.id}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(adminDelRes.status).toBe(200);

      const missingRes = await request(app)
        .delete(`/api/events/${evt.id}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(missingRes.status).toBe(404);
    });
  });
});
