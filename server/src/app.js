import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDb } from "./config/db.js";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.js";
import meRoutes from "./routes/me.js";
import requestRoutes from "./routes/requests.js";
import notificationRoutes from "./routes/notifications.js";
import pushRoutes from "./routes/push.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();

if (env.trustProxy) app.set("trust proxy", env.trustProxy);

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());
app.use(async (_req, _res, next) => {
  try {
    await connectDb();
    next();
  } catch (e) {
    next(e);
  }
});

app.use(
  rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "طلبات كثيرة، حاول بعد قليل" },
  }),
);
const strict = rateLimit({
  windowMs: 15 * 60_000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "محاولات كثيرة، حاول لاحقًا" },
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", strict, authRoutes);
app.use("/api/me", meRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/push", pushRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
