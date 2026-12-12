import { Request, Response } from "express";
import { UnauthorizedError } from "../../utils/errors";
import { authService } from "./auth.service";
import { loginSchema, registerSchema } from "./auth.validation";

export async function registerController(req: Request, res: Response): Promise<void> {
  const input = registerSchema.parse(req.body);
  const result = await authService.register(input);
  res.status(201).json({
    message: "User registered successfully",
    ...result,
  });
}

export async function loginController(req: Request, res: Response): Promise<void> {
  const input = loginSchema.parse(req.body);
  const result = await authService.login(input);
  res.status(200).json({
    message: "Login successful",
    ...result,
  });
}

export async function meController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new UnauthorizedError("Authentication is required");
  }
  const user = await authService.getProfile(req.user.userId);
  res.status(200).json({ user });
}
