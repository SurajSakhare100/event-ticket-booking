import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextFunction, Request, Response } from "express";
import { authenticate, requireRole } from "../../middleware/auth.middleware";
import { ConflictError, ForbiddenError, UnauthorizedError } from "../../utils/errors";
import { verifyAuthToken } from "../../utils/jwt";
import { prisma } from "../../config/database";
import { authService } from "./auth.service";

jest.mock("../../config/database", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

const mockedPrismaUser = prisma.user as unknown as {
  findUnique: jest.Mock;
  create: jest.Mock;
};

describe("Auth Service - Unit Tests", () => {
  const baseDate = new Date("2026-12-12T10:00:00.000Z");

  describe("register", () => {
    it("creates a new USER with hashed password, strips passwordHash, and returns a JWT", async () => {
      mockedPrismaUser.findUnique.mockResolvedValue(null);
      mockedPrismaUser.create.mockImplementation(async ({ data }) => ({
        id: "user-1",
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role,
        createdAt: baseDate,
        updatedAt: baseDate,
      }));

      const result = await authService.register({
        name: "  Alice Wonder  ",
        email: "  Alice@Example.com ",
        password: "Password123!",
      });

      expect(mockedPrismaUser.findUnique).toHaveBeenCalledWith({
        where: { email: "alice@example.com" },
      });
      expect(mockedPrismaUser.create).toHaveBeenCalledTimes(1);

      const createArg = mockedPrismaUser.create.mock.calls[0][0].data;
      expect(createArg.name).toBe("Alice Wonder");
      expect(createArg.email).toBe("alice@example.com");
      expect(createArg.role).toBe(Role.USER);
      expect(createArg.passwordHash).not.toBe("Password123!");
      expect(await bcrypt.compare("Password123!", createArg.passwordHash)).toBe(true);

      expect(result.user).toEqual({
        id: "user-1",
        name: "Alice Wonder",
        email: "alice@example.com",
        role: Role.USER,
        createdAt: baseDate,
        updatedAt: baseDate,
      });
      expect((result.user as Record<string, unknown>).passwordHash).toBeUndefined();

      const decoded = verifyAuthToken(result.token);
      expect(decoded.userId).toBe("user-1");
      expect(decoded.email).toBe("alice@example.com");
      expect(decoded.role).toBe(Role.USER);
    });

    it("throws ConflictError if email is already registered", async () => {
      mockedPrismaUser.findUnique.mockResolvedValue({
        id: "existing-1",
        email: "alice@example.com",
      });

      await expect(
        authService.register({
          name: "Alice",
          email: "alice@example.com",
          password: "Password123!",
        })
      ).rejects.toThrow(ConflictError);

      expect(mockedPrismaUser.create).not.toHaveBeenCalled();
    });
  });

  describe("login", () => {
    it("authenticates valid credentials and returns safe user + JWT", async () => {
      const passwordHash = await bcrypt.hash("SecretPass1!", 10);
      mockedPrismaUser.findUnique.mockResolvedValue({
        id: "user-2",
        name: "Bob Builder",
        email: "bob@example.com",
        passwordHash,
        role: Role.ADMIN,
        createdAt: baseDate,
        updatedAt: baseDate,
      });

      const result = await authService.login({
        email: "BOB@example.com ",
        password: "SecretPass1!",
      });

      expect(mockedPrismaUser.findUnique).toHaveBeenCalledWith({
        where: { email: "bob@example.com" },
      });
      expect(result.user.id).toBe("user-2");
      expect(result.user.role).toBe(Role.ADMIN);
      expect((result.user as Record<string, unknown>).passwordHash).toBeUndefined();

      const decoded = verifyAuthToken(result.token);
      expect(decoded.userId).toBe("user-2");
      expect(decoded.role).toBe(Role.ADMIN);
    });

    it("throws UnauthorizedError when user does not exist", async () => {
      mockedPrismaUser.findUnique.mockResolvedValue(null);

      await expect(
        authService.login({
          email: "missing@example.com",
          password: "Password123!",
        })
      ).rejects.toThrow(UnauthorizedError);
    });

    it("throws UnauthorizedError when password is incorrect", async () => {
      const passwordHash = await bcrypt.hash("CorrectPass1!", 10);
      mockedPrismaUser.findUnique.mockResolvedValue({
        id: "user-3",
        name: "Charlie",
        email: "charlie@example.com",
        passwordHash,
        role: Role.USER,
        createdAt: baseDate,
        updatedAt: baseDate,
      });

      await expect(
        authService.login({
          email: "charlie@example.com",
          password: "WrongPassword",
        })
      ).rejects.toThrow(UnauthorizedError);
    });
  });
});

describe("Auth Middleware - Unit Tests", () => {
  const createMockReqResNext = (authHeader?: string, user?: Request["user"]) => {
    const req = {
      headers: authHeader ? { authorization: authHeader } : {},
      user,
    } as unknown as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;
    return { req, res, next };
  };

  it("rejects requests without Bearer token with UnauthorizedError", () => {
    const { req, res, next } = createMockReqResNext();
    expect(() => authenticate(req, res, next)).toThrow(UnauthorizedError);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects invalid JWT token with UnauthorizedError", () => {
    const { req, res, next } = createMockReqResNext("Bearer invalid.token.value");
    expect(() => authenticate(req, res, next)).toThrow(UnauthorizedError);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects non-admin user on ADMIN-only route with ForbiddenError", () => {
    const { req, res, next } = createMockReqResNext(undefined, {
      userId: "u1",
      email: "u1@example.com",
      role: Role.USER,
    });
    const guard = requireRole(Role.ADMIN);
    expect(() => guard(req, res, next)).toThrow(ForbiddenError);
    expect(next).not.toHaveBeenCalled();
  });

  it("allows ADMIN user on ADMIN-only route", () => {
    const { req, res, next } = createMockReqResNext(undefined, {
      userId: "a1",
      email: "admin@example.com",
      role: Role.ADMIN,
    });
    const guard = requireRole(Role.ADMIN);
    guard(req, res, next);
    expect(next).toHaveBeenCalledWith();
  });
});
