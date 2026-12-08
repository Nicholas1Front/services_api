import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

export const jwtPayloadSchema = z.object({
  sub: z.string().min(1),
  tokenVersion: z.number().int().nonnegative(),
});

export type LoginInput = z.infer<typeof loginSchema>;
