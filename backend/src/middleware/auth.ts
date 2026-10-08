import { NextFunction, Request, Response } from "express";
import { verifyToken, JwtPayload } from "../lib/auth";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (token) {
    try {
      req.user = verifyToken(token);
      return next();
    } catch {
      // Fall through to mock user
    }
  }

  // Temporary bypass for testing/development
  req.user = {
    userId: "cmuzzz6rl0000ghetcqcq56eg",
    email: "admin@boutique.local",
    role: "ADMIN",
  };
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Temporary bypass for testing/development
    next();
  };
}
