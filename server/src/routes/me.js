import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { User } from "../models/User.js";
import { Notification } from "../models/Notification.js";
import { BLOOD_TYPES, PHONE_REGEX } from "../utils/constants.js";

const router = Router();
router.use(requireAuth);

const profileSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير جدًا").max(80),
  birthDate: z.coerce.date({ invalid_type_error: "تاريخ الميلاد غير صحيح" }).refine((d) => d < new Date(), "تاريخ الميلاد غير صحيح"),
  bloodType: z.enum(BLOOD_TYPES, { errorMap: () => ({ message: "اختر فصيلة الدم" }) }),
  phone: z.string().regex(PHONE_REGEX, "رقم الهاتف يجب أن يكون رقمًا مصريًا مثل 01012345678"),
  lastDonationDate: z.preprocess(
    (v) => (v === "" || v === undefined ? null : v),
    z.coerce.date().max(new Date(), "تاريخ آخر تبرع لا يمكن أن يكون في المستقبل").nullable()
  ),
});

router.get("/", (req, res) => res.json({ user: req.user }));

router.put("/", validate(profileSchema), async (req, res, next) => {
  try {
    Object.assign(req.user, req.body, { profileComplete: true });
    await req.user.save();
    res.json({ user: req.user });
  } catch (e) {
    next(e);
  }
});

router.delete("/", async (req, res, next) => {
  try {
    await Notification.deleteMany({ userId: req.user._id });
    await User.deleteOne({ _id: req.user._id });
    res.clearCookie("sanad_token");
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
