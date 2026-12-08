import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/services_api_test";
process.env.REDIS_URL = "redis://localhost:6379";
process.env.JWT_SECRET = "test-secret-with-at-least-thirty-two-characters";

const findSessionUser = jest.fn<
  (id: string) => Promise<{
    id: string;
    name: string;
    email: string;
    role: string;
    tokenVersion: number;
  } | null>
>();

jest.unstable_mockModule("../modules/auth/auth.repository.js", () => ({
  authRepository: {
    findSessionUser,
  },
}));

const { authMiddleware } = await import("./auth.middleware.js");

const createRequest = (token: string) =>
  ({
    headers: {
      authorization: `Bearer ${token}`,
    },
  }) as Request;

const runMiddleware = (token: string, next: NextFunction = jest.fn()) => {
  const request = createRequest(token);
  const response = {} as Response;
  const result = authMiddleware(request, response, next) as unknown as Promise<void>;

  return { request, next, result };
};

const createToken = (tokenVersion = 0) =>
  jwt.sign({ tokenVersion }, process.env.JWT_SECRET!, {
    algorithm: "HS256",
    subject: "user-123",
    expiresIn: "1h",
  });

describe("authMiddleware", () => {
  beforeEach(() => {
    findSessionUser.mockReset();
  });

  it("should authenticate with the current user data from the database", async () => {
    findSessionUser.mockResolvedValue({
      id: "user-123",
      name: "Current Name",
      email: "current@example.com",
      role: "DEVELOPER",
      tokenVersion: 0,
    });

    const { request, next, result } = runMiddleware(createToken());

    await result;

    expect(findSessionUser).toHaveBeenCalledWith("user-123");
    expect(request.user).toEqual({
      id: "user-123",
      name: "Current Name",
      email: "current@example.com",
      role: "DEVELOPER",
    });
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("should reject a token after its session version changes", async () => {
    findSessionUser.mockResolvedValue({
      id: "user-123",
      name: "User",
      email: "user@example.com",
      role: "ADMIN",
      tokenVersion: 1,
    });

    const { next, result } = runMiddleware(createToken(0));

    await expect(result).rejects.toMatchObject({
      statusCode: 401,
      code: "SESSION_INVALIDATED",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject tokens belonging to deleted users", async () => {
    findSessionUser.mockResolvedValue(null);

    const { next, result } = runMiddleware(createToken());

    await expect(result).rejects.toMatchObject({
      statusCode: 401,
      code: "SESSION_INVALIDATED",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject invalid tokens before querying the user", async () => {
    const { next, result } = runMiddleware("invalid-token");

    await expect(result).rejects.toMatchObject({
      statusCode: 401,
      code: "INVALID_TOKEN",
    });
    expect(findSessionUser).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });
});
