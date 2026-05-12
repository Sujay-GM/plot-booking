import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

function signTokens(userId: string, email: string, role: string) {
  const payload = { userId, email, role };
  const accessToken  = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "7d" });
  const refreshToken = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "30d" });
  return { accessToken, refreshToken };
}

// POST /auth/register
router.post("/register", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: "Email and password are required" });
      return;
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ success: false, error: "Email already registered" });
      return;
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, role: role === "ADMIN" ? "ADMIN" : "BUSINESS" },
    });
    const { accessToken, refreshToken } = signTokens(user.id, user.email, user.role);
    res.cookie("access_token",  accessToken,  COOKIE_OPTS);
    res.cookie("refresh_token", refreshToken, { ...COOKIE_OPTS, maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.status(201).json({
      success: true,
      data: { user: { id: user.id, email: user.email, role: user.role }, accessToken, refreshToken },
      message: "Registration successful",
    });
  } catch (err) {
    console.error("[POST /auth/register]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// POST /auth/login
router.post("/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: "Email and password are required" });
      return;
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ success: false, error: "Invalid credentials" });
      return;
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      res.status(401).json({ success: false, error: "Invalid credentials" });
      return;
    }
    const { accessToken, refreshToken } = signTokens(user.id, user.email, user.role);
    res.cookie("access_token",  accessToken,  COOKIE_OPTS);
    res.cookie("refresh_token", refreshToken, { ...COOKIE_OPTS, maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.json({
      success: true,
      data: { user: { id: user.id, email: user.email, role: user.role }, accessToken, refreshToken },
      message: "Login successful",
    });
  } catch (err) {
    console.error("[POST /auth/login]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// POST /auth/logout
router.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie("access_token");
  res.clearCookie("refresh_token");
  res.json({ success: true, message: "Logged out" });
});

// GET /auth/me
router.get("/me", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, role: true, createdAt: true },
    });
    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }
    res.json({ success: true, data: { user } });
  } catch (err) {
    console.error("[GET /auth/me]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default router;
