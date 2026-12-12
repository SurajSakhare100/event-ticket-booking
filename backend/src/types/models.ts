import { BookingStatus, Role, type Booking, type Event, type User } from "@prisma/client";

export { BookingStatus, Role };
export type { Booking, Event, User };

/** Public user representation without sensitive password hash. */
export type SafeUser = Omit<User, "passwordHash">;

/** Authenticated user payload stored inside JWT tokens and req.user. */
export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: Role;
}
