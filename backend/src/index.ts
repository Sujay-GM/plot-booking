import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

// Env validation
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
if (!process.env.JWT_SECRET)   throw new Error("JWT_SECRET is required");

import authRouter     from "./routes/auth";
import plotsRouter    from "./routes/plots";
import enquiryRouter  from "./routes/enquiry";
import shortlistRouter from "./routes/shortlist";

const app = express();
const PORT = process.env.PORT ?? 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use("/auth",      authRouter);
app.use("/plots",     plotsRouter);
app.use("/enquiries", enquiryRouter);
app.use("/shortlist", shortlistRouter);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
