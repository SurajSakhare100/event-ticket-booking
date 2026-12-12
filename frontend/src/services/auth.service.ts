import type { AuthResponse, LoginCredentials, RegisterPayload, User } from "../types/auth";
import { apiRequest } from "./api";

export const authService = {
  login(credentials: LoginCredentials): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },

  register(payload: RegisterPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getMe(): Promise<{ user: User }> {
    return apiRequest<{ user: User }>("/auth/me");
  },
};
