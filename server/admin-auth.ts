import { Request, Response, NextFunction } from "express";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "ibnAhmed";

export function adminAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const adminToken = req.headers["x-admin-token"] as string;

  if (!adminToken) {
    return res
      .status(401)
      .json({ message: "Unauthorized: Admin token required" });
  }

  if (adminToken !== ADMIN_PASSWORD) {
    return res.status(403).json({ message: "Forbidden: Invalid admin token" });
  }

  // Token is valid, proceed
  next();
}
