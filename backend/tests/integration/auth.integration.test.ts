import request from "supertest";
import { app } from "../../src/app";
import { disconnectDatabase, prisma } from "../../src/config/database";

describe("Auth API - Integration Tests", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await disconnectDatabase();
  });

  describe("POST /api/auth/register", () => {
    it("registers a new user and returns 201 with token and safe user", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Jane Doe",
        email: "jane@example.com",
        password: "Password123!",
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: "Jane Doe",
        email: "jane@example.com",
        role: "USER",
      });
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it("rejects duplicate email with 409 Conflict", async () => {
      await request(app).post("/api/auth/register").send({
        name: "Jane Doe",
        email: "jane@example.com",
        password: "Password123!",
      });

      const dupRes = await request(app).post("/api/auth/register").send({
        name: "Jane Two",
        email: "JANE@example.com",
        password: "Password123!",
      });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error).toBeDefined();
    });

    it("rejects invalid registration payload with 400 Bad Request", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "J",
        email: "not-an-email",
        password: "123",
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send({
        name: "Jane Doe",
        email: "jane@example.com",
        password: "Password123!",
      });
    });

    it("logs in an existing user and returns 200 with JWT token", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "jane@example.com",
        password: "Password123!",
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user.email).toBe("jane@example.com");
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it("rejects wrong password with 401 Unauthorized", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "jane@example.com",
        password: "WrongPassword!",
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toBeDefined();
    });
  });

  describe("GET /api/auth/me", () => {
    it("returns 401 without Authorization token", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.status).toBe(401);
    });

    it("returns current user profile with valid Bearer token", async () => {
      const registerRes = await request(app).post("/api/auth/register").send({
        name: "Jane Doe",
        email: "jane@example.com",
        password: "Password123!",
      });

      const meRes = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${registerRes.body.token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.user).toMatchObject({
        email: "jane@example.com",
        name: "Jane Doe",
        role: "USER",
      });
    });
  });

  describe("Unknown routes", () => {
    it("returns 404 JSON error for unknown endpoints", async () => {
      const res = await request(app).get("/api/does-not-exist");
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Route not found");
    });
  });
});
