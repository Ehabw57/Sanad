import webpush from "web-push";
import { env } from "../config/env.js";
import { User } from "../models/User.js";

const enabled = Boolean(env.vapid.publicKey && env.vapid.privateKey);
if (enabled) {
  webpush.setVapidDetails(env.vapid.subject, env.vapid.publicKey, env.vapid.privateKey);
} else {
  console.warn("مفاتيح VAPID غير مضبوطة: إشعارات Web Push معطّلة");
}

export const pushEnabled = enabled;

export async function pushToUser(user, payload) {
  if (!enabled || !user.pushSubscriptions?.length) return;
  const body = JSON.stringify(payload);
  for (const sub of user.pushSubscriptions) {
    try {
      await webpush.sendNotification(sub, body);
    } catch (err) {
      if (err.statusCode === 404 || err.statusCode === 410) {
        await User.updateOne({ _id: user._id }, { $pull: { pushSubscriptions: { endpoint: sub.endpoint } } });
      } else {
        console.error("push error", err.statusCode || err.message);
      }
    }
  }
}
