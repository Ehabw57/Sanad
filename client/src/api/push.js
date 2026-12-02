import { api } from "./client";

const toUint8 = (b64) => {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
};

export const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
export const pushEnabled = async () => {
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return false;
  const sub = await reg.pushManager.getSubscription();
  return !!sub;
}

export async function enablePush() {
  if (!pushSupported()) throw new Error("متصفحك لا يدعم إشعارات الويب (على iPhone أضف الموقع إلى الشاشة الرئيسية أولًا)");
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("لم يتم السماح بالإشعارات من إعدادات المتصفح");
  const { data } = await api.get("/push/public-key");
  if (!data.publicKey) throw new Error("إشعارات المتصفح غير مفعّلة على الخادم");
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toUint8(data.publicKey) });
  }
  await api.post("/push/subscribe", sub.toJSON());
}
