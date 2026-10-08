import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { hashPassword, verifyPassword, signToken } from "../lib/auth";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { requireAuth, requireRole } from "../middleware/auth";
import { logAction } from "../lib/audit";

const router = Router();

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new ApiError(401, "We couldn't find an account with those details.");
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new ApiError(401, "Incorrect email or password.");
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    await logAction({ userId: user.id, action: "user.login", entity: "User", entityId: user.id });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) throw new ApiError(404, "Account not found.");
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  })
);

const registerSchema = z.object({
  name: z.string().min(1, "Name is required."),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["ADMIN", "MANAGER", "STAFF"]).default("STAFF"),
});

// Only an existing admin can create new staff logins.
router.post(
  "/register",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: { name: data.name, email: data.email, passwordHash, role: data.role },
    });
    await logAction({ userId: req.user!.userId, action: "user.created", entity: "User", entityId: user.id });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  })
);

export default router;
