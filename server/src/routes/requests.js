import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { BloodRequest } from "../models/BloodRequest.js";
import { IpLimit } from "../models/IpLimit.js";
import { validate } from "../middleware/validate.js";
import { hashIp } from "../utils/hashIp.js";
import {
  BLOOD_TYPES,
  PHONE_REGEX,
  REQUEST_TTL_HOURS,
} from "../utils/constants.js";
import { notifyDonors } from "../services/notify.service.js";
import { waitUntil } from "@vercel/functions";
// ...

const router = Router();

const createSchema = z.object({
  patientName: z.string().trim().min(2, "اكتب اسم المريض").max(80),
  bloodType: z.enum(BLOOD_TYPES, {
    errorMap: () => ({ message: "اختر فصيلة الدم" }),
  }),
  bagsCount: z.coerce
    .number({ invalid_type_error: "عدد الأكياس غير صحيح" })
    .int()
    .min(1, "على الأقل كيس واحد")
    .max(20, "الحد الأقصى 20 كيسًا"),
  contactPhone: z
    .string()
    .regex(PHONE_REGEX, "رقم الهاتف يجب أن يكون رقمًا مصريًا مثل 01012345678"),
  hospitalName: z.string().trim().min(2, "اكتب اسم المستشفى").max(120),
});

// الزائر والمتبرع يريان الطلب نفسه بالتفاصيل نفسها (بما فيها رقم التواصل)
const publicView = (r) => ({
  _id: r._id,
  patientName: r.patientName,
  bloodType: r.bloodType,
  bagsCount: r.bagsCount,
  contactPhone: r.contactPhone,
  hospitalName: r.hospitalName,
  createdAt: r.createdAt,
  expiresAt: r.expiresAt,
});

router.post("/", validate(createSchema), async (req, res, next) => {
  try {
    const ipHash = hashIp(req.ip);

    try {
      await IpLimit.create({ ipHash });
    } catch (e) {
      if (e.code === 11000) {
        return res
          .status(429)
          .json({
            message: "يمكنك إنشاء طلب واحد فقط كل 24 ساعة من نفس الجهاز/الشبكة",
          });
      }
      throw e;
    }

    let request;
    try {
      request = await BloodRequest.create({
        ...req.body,
        requesterIp: ipHash,
        expiresAt: new Date(Date.now() + REQUEST_TTL_HOURS * 60 * 60 * 1000),
      });
    } catch (e) {
      await IpLimit.deleteOne({ ipHash }); // فشل الإنشاء: لا نحرق المحاولة
      throw e;
    }

    res.status(201).json({ request: publicView(request) });
    const job = notifyDonors(request);
    if (process.env.VERCEL) waitUntil(job);
  } catch (e) {
    next(e);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const filter = { expiresAt: { $gt: new Date() } };
    if (BLOOD_TYPES.includes(req.query.bloodType))
      filter.bloodType = req.query.bloodType;
    const list = await BloodRequest.find(filter)
      .sort({ createdAt: -1 })
      .limit(200);
    res.json({ requests: list.map(publicView) });
  } catch (e) {
    next(e);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(404).json({ message: "الطلب غير موجود" });
    const r = await BloodRequest.findById(req.params.id);
    if (!r) return res.status(404).json({ message: "الطلب غير موجود" });
    res.json({ request: publicView(r), open: r.expiresAt > new Date() });
  } catch (e) {
    next(e);
  }
});

export default router;
