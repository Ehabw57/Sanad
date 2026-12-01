import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";

export const COOKIE_NAME = "sanad_token";

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? "none" : "lax",
    maxAge: 1000 * 60 * 60 * 24 * 30,
  };
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return res.status(401).json({ message: "يجب تسجيل الدخول أولًا" });
    const { id } = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ message: "الحساب غير موجود" });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "انتهت الجلسة، سجّل الدخول من جديد" });
  }
}

// يضع req.user إن وُجدت جلسة، ولا يرفض الزائر
export async function optionalAuth(req, _res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (token) {
      const { id } = jwt.verify(token, env.jwtSecret);
      req.user = await User.findById(id);
    }
  } catch {
    /* تجاهل */
  }
  next();
}
