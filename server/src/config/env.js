import "dotenv/config";

const required = ["MONGODB_URI", "JWT_SECRET", "GOOGLE_CLIENT_ID", "IP_HASH_SALT"];
for (const k of required) {
  if (!process.env[k]) {
    console.error(`المتغير ${k} مفقود في ملف .env`);
    process.exit(1);
  }
}

export const env = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  ipSalt: process.env.IP_HASH_SALT,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  vapid: {
    publicKey: process.env.VAPID_PUBLIC_KEY,
    privateKey: process.env.VAPID_PRIVATE_KEY,
    subject: process.env.VAPID_SUBJECT || "mailto:admin@example.com",
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
  },
  trustProxy: Number(process.env.TRUST_PROXY || 0),
  isProd: process.env.NODE_ENV === "production",
};
