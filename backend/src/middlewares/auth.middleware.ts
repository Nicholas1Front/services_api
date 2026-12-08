import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../config/app-error.js";
import { env } from "../config/env.js";
import { authRepository } from "../modules/auth/auth.repository.js";
import { jwtPayloadSchema } from "../modules/auth/auth.schema.js";

export const authMiddleware: RequestHandler = async (req, _res, next) => {
  const authorization = req.headers.authorization;
  const tokenMatch = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!tokenMatch) {
    throw new AppError("Authentication required", 401, "AUTHENTICATION_REQUIRED");
  }

  let decodedToken: string | jwt.JwtPayload;

  try {
    decodedToken = jwt.verify(tokenMatch[1], env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new AppError("Invalid or expired token", 401, "INVALID_TOKEN");
  }

  const parsedPayload = jwtPayloadSchema.safeParse(decodedToken);

  if (!parsedPayload.success) {
    throw new AppError("Invalid or expired token", 401, "INVALID_TOKEN");
  }

  const user = await authRepository.findSessionUser(parsedPayload.data.sub);

  if (!user || user.tokenVersion !== parsedPayload.data.tokenVersion) {
    throw new AppError("Session is no longer valid", 401, "SESSION_INVALIDATED");
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  next();
};
