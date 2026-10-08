import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { ApiError } from "../utils/asyncHandler";

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  // Validation errors — surface the first friendly message
  if (err instanceof ZodError) {
    const first = err.errors[0];
    return res.status(400).json({
      error: first ? `${first.path.join(".")}: ${first.message}` : "Please check the form and try again.",
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "That record already exists. Please use a different value." });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ error: "We couldn't find that record. It may have been removed." });
    }
    console.error(err);
    return res.status(400).json({ error: "Unable to save this. Please check the details and try again." });
  }

  console.error(err);
  return res.status(500).json({ error: "Something went wrong on our end. Please try again." });
}
