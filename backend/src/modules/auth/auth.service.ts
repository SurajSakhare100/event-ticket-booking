import { Role, User } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "../../config/database";
import { SafeUser } from "../../types/models";
import { ConflictError, NotFoundError, UnauthorizedError } from "../../utils/errors";
import { signAuthToken } from "../../utils/jwt";
import { LoginInput, RegisterInput } from "./auth.validation";

const SALT_ROUNDS = 10;

function toSafeUser(user: User): SafeUser {
  const { passwordHash: _ignored, ...safeUser } = user;
  return safeUser;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function buildAuthResponse(user: User): { user: SafeUser; token: string } {
  const safeUser = toSafeUser(user);
  const token = signAuthToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  return { user: safeUser, token };
}

export const authService = {
  /**
   * Registers a new customer account with hashed password and returns a signed JWT.
   */
  async register(input: RegisterInput): Promise<{ user: SafeUser; token: string }> {
    const email = normalizeEmail(input.email);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictError("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash,
        role: Role.USER,
      },
    });

    return buildAuthResponse(user);
  },

  /**
   * Authenticates an existing user by email/password and returns a signed JWT.
   */
  async login(input: LoginInput): Promise<{ user: SafeUser; token: string }> {
    const email = normalizeEmail(input.email);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const isValidPassword = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError("Invalid email or password");
    }

    return buildAuthResponse(user);
  },

  /**
   * Fetches the authenticated user's profile without sensitive fields.
   */
  async getProfile(userId: string): Promise<SafeUser> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return toSafeUser(user);
  },
};
