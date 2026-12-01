import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Notification } from "../models/Notification.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const items = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("requestId");
    const out = items
      .filter((n) => n.requestId)
      .map((n) => ({
        _id: n._id,
        read: n.read,
        createdAt: n.createdAt,
        open: n.requestId.expiresAt > new Date(),
        request: {
          _id: n.requestId._id,
          bloodType: n.requestId.bloodType,
          hospitalName: n.requestId.hospitalName,
          bagsCount: n.requestId.bagsCount,
        },
      }));
    res.json({ notifications: out, unread: out.filter((n) => !n.read).length });
  } catch (e) {
    next(e);
  }
});

router.patch("/read", async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user._id, read: false }, { read: true });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
