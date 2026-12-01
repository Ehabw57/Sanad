import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    console.log("SMTP settings are incomplete, email sending will be disabled");
    return null;
  }
  transporter = nodemailer.createTransport({
    service: env.smtp.service || "gmail",
    auth: { user: env.smtp.user, pass: env.smtp.pass },
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    pool: true,
    maxConnections: 2,
    maxMessages: 50,
  });
  console.log("setup transporter suceccfuly");
  return transporter;
}

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

export function buildRequestEmail(request) {
  const link = `${env.clientUrl}/requests/${request._id}`;
  const subject = `سند: مطلوب تبرع بدم ${request.bloodType} في ${request.hospitalName}`;
  const html = `
  <div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;line-height:1.8;color:#1b1f2a">
    <h2 style="color:#a4182f">مطلوب متبرع بفصيلة ${esc(request.bloodType)}</h2>
    <p>المريض: <b>${esc(request.patientName)}</b></p>
    <p>المستشفى: <b>${esc(request.hospitalName)}</b></p>
    <p>عدد الأكياس: <b>${request.bagsCount}</b></p>
    <p>رقم التواصل: <b dir="ltr">${esc(request.contactPhone)}</b></p>
    <p><a href="${link}" style="background:#a4182f;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">عرض الطلب</a></p>
    <p style="color:#666;font-size:13px">وصلتك هذه الرسالة لأنك مسجّل متبرعًا في سند ومؤهل للتبرع. الطلب يبقى مفتوحًا 24 ساعة.</p>
  </div>`;
  const text = `مطلوب متبرع بفصيلة ${request.bloodType}\nالمريض: ${request.patientName}\nالمستشفى: ${request.hospitalName}\nالأكياس: ${request.bagsCount}\nالتواصل: ${request.contactPhone}\n${link}`;
  return { subject, html, text };
}

export async function sendEmail(to, { subject, html, text }) {
  const t = getTransporter();
  if (!t) {
    console.warn("إعدادات SMTP غير مكتملة، تم تجاهل إرسال البريد");
    return false;
  }
  try {
    await t.sendMail({ from: env.smtp.from, to, subject, html, text });
  } catch (err) {
    console.error("email error", err);
    return false;
  }
  console.log(`email sent to ${to} with subject "${subject}"`);
  return true;
}
