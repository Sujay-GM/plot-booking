import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// GET /enquiries  (admin: all; user: own)
router.get("/", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const isAdmin = req.user!.role === "ADMIN";
    const where = isAdmin ? {} : { userId: req.user!.userId };
    const enquiries = await prisma.enquiry.findMany({ where, orderBy: { createdAt: "desc" } });
    res.json({ success: true, data: { enquiries } });
  } catch (err) {
    console.error("[GET /enquiries]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// GET /enquiries/my
router.get("/my", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const enquiries = await prisma.enquiry.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: { enquiries } });
  } catch (err) {
    console.error("[GET /enquiries/my]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// POST /enquiries
router.post("/", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { plotId, message } = req.body;
    if (!plotId || !message) {
      res.status(400).json({ success: false, error: "plotId and message are required" });
      return;
    }
    const enquiry = await prisma.enquiry.create({
      data: { userId: req.user!.userId, plotId, message, status: "NEW", remarks: "" },
    });
    res.status(201).json({ success: true, data: { enquiry }, message: "Enquiry submitted" });
  } catch (err) {
    console.error("[POST /enquiries]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// PATCH /enquiries/:id (admin: update status + remarks)
router.patch("/:id", requireAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, remarks } = req.body;
    const enquiry = await prisma.enquiry.update({
      where: { id: req.params.id },
      data: {
        ...(status  !== undefined && { status  }),
        ...(remarks !== undefined && { remarks }),
      },
    });
    res.json({ success: true, data: { enquiry } });
  } catch (err) {
    console.error("[PATCH /enquiries/:id]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default router;
