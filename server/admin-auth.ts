import crypto from "crypto";
import type { Request, Response, NextFunction } from "express";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "";

if (!ADMIN_PASSWORD) {
  throw new Error(
    "ADMIN_PASSWORD is not set. Add it to your .env file before starting the server.",
  );
}

export function createAdminSessionToken(): string {
  return crypto
    .createHmac("sha256", ADMIN_PASSWORD)
    .update("new-motor-land-admin-session-v1")
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(password: string): boolean {
  return safeEqual(password, ADMIN_PASSWORD);
}

export function isValidAdminToken(token: string | undefined | null): boolean {
  if (!token) return false;
  return safeEqual(token, createAdminSessionToken());
}

export function adminAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const adminToken = req.headers["x-admin-token"] as string | undefined;

  if (!adminToken) {
    return res
      .status(401)
      .json({ message: "Unauthorized: Admin token required" });
  }

  if (!isValidAdminToken(adminToken)) {
    return res.status(403).json({ message: "Forbidden: Invalid admin token" });
  }

  next();
}
