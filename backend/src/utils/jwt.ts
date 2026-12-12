import jwt from "jsonwebtoken";
import { AuthTokenPayload } from "../types/models";
import { UnauthorizedError } from "./errors";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return secret;
}

/**
 * Signs a JWT access token containing the user's identity and role.
 */
export function signAuthToken(payload: AuthTokenPayload): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN || "1d") as jwt.SignOptions["expiresIn"];
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

/**
 * Verifies a JWT access token and returns its decoded payload.
 */
export function verifyAuthToken(token: string): AuthTokenPayload {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (typeof decoded === "string" || !decoded.userId || !decoded.email || !decoded.role) {
      throw new UnauthorizedError("Invalid authentication token");
    }
    return {
      userId: String(decoded.userId),
      email: String(decoded.email),
      role: decoded.role as AuthTokenPayload["role"],
    };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError("Invalid or expired authentication token");
  }
}
