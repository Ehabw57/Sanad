import crypto from "crypto";
import { env } from "../config/env.js";

export function hashIp(ip) {
  return crypto.createHash("sha256").update(`${env.ipSalt}:${ip}`).digest("hex");
}
