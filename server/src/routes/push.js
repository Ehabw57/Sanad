import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { User } from "../models/User.js";

const router = Router();

router.get("/public-key", (_req, res) => res.json({ publicKey: env.vapid.publicKey || null }));

const subSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({ p256dh: z.string(), auth: z.string() }),
});

router.post("/subscribe", requireAuth, validate(subSchema), async (req, res, next) => {
  try {
    await User.updateOne(
      { _id: req.user._id },
      { $pull: { pushSubscriptions: { endpoint: req.body.endpoint } } }
    );
    await User.updateOne({ _id: req.user._id }, { $push: { pushSubscriptions: req.body } });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
