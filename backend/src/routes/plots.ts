import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// GET /plots  (public, filterable)
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { city, locality, status, plotType, search, minSize, maxSize } = req.query as Record<string, string>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {};
    if (city)     where.city     = { contains: city,     mode: "insensitive" };
    if (locality) where.locality = { contains: locality, mode: "insensitive" };
    if (status)   where.status   = status;
    if (plotType) where.plotType = plotType;
    if (search)   where.title    = { contains: search,   mode: "insensitive" };
    if (minSize || maxSize) {
      where.sizeSqFt = {};
      if (minSize) where.sizeSqFt.gte = Number(minSize);
      if (maxSize) where.sizeSqFt.lte = Number(maxSize);
    }
    const plots = await prisma.plot.findMany({ where, orderBy: { createdAt: "desc" } });
    res.json({ success: true, data: { plots } });
  } catch (err) {
    console.error("[GET /plots]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// GET /plots/:id (public)
router.get("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const plot = await prisma.plot.findUnique({ where: { id: req.params.id } });
    if (!plot) { res.status(404).json({ success: false, error: "Plot not found" }); return; }
    res.json({ success: true, data: { plot } });
  } catch (err) {
    console.error("[GET /plots/:id]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// POST /plots (admin only)
router.post("/", requireAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, city, locality, sizeSqFt, status, price, plotType, facing, address, amenities } = req.body;
    if (!title || !city || !locality || !sizeSqFt) {
      res.status(400).json({ success: false, error: "title, city, locality, sizeSqFt are required" });
      return;
    }
    const plot = await prisma.plot.create({
      data: {
        title, city, locality,
        sizeSqFt: Number(sizeSqFt),
        status:   status   ?? "AVAILABLE",
        price:    Number(price ?? 0),
        plotType: plotType ?? "RESIDENTIAL",
        facing:   facing   ?? "",
        address:  address  ?? "",
        amenities: Array.isArray(amenities) ? amenities : [],
      },
    });
    res.status(201).json({ success: true, data: { plot }, message: "Plot created" });
  } catch (err) {
    console.error("[POST /plots]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// PUT /plots/:id (admin only)
router.put("/:id", requireAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { sizeSqFt, price, amenities, ...rest } = req.body;
    const plot = await prisma.plot.update({
      where: { id: req.params.id },
      data: {
        ...rest,
        ...(sizeSqFt !== undefined && { sizeSqFt: Number(sizeSqFt) }),
        ...(price    !== undefined && { price:    Number(price)    }),
        ...(amenities !== undefined && { amenities: Array.isArray(amenities) ? amenities : [] }),
      },
    });
    res.json({ success: true, data: { plot } });
  } catch (err) {
    console.error("[PUT /plots/:id]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// DELETE /plots/:id (admin only)
router.delete("/:id", requireAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.plot.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Plot deleted" });
  } catch (err) {
    console.error("[DELETE /plots/:id]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default router;
