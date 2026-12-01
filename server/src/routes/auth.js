import { Router } from "express";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { COOKIE_NAME, cookieOptions } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
const client = new OAuth2Client(env.googleClientId);

const body = z.object({ credential: z.string().min(10, "رمز Google مفقود") });

router.post("/google", validate(body), async (req, res, next) => {
  try {
    const ticket = await client.verifyIdToken({
      idToken: req.body.credential,
      audience: env.googleClientId,
    });
    const p = ticket.getPayload();
    if (!p?.email || !p.email_verified) {
      return res.status(401).json({ message: "البريد غير موثّق في Google" });
    }

    let user = await User.findOne({ googleId: p.sub });
    if (!user) {
      user = await User.create({ googleId: p.sub, email: p.email, name: p.name || p.email });
    }

    const token = jwt.sign({ id: user._id }, env.jwtSecret, { expiresIn: "30d" });
    res.cookie(COOKIE_NAME, token, cookieOptions());
    res.json({ user });
  } catch (err) {
    if (err?.message?.includes("Token") || err?.message?.includes("audience")) {
      return res.status(401).json({ message: "فشل التحقق من حساب Google" });
    }
    next(err);
  }
});

router.post("/logout", (_req, res) => {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ ok: true });
});

export default router;
