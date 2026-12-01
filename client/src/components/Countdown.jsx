import { useEffect, useState } from "react";

export function remainingText(expiresAt) {
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return null;
  const mins = Math.floor(ms / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `متبقي ${m} دقيقة`;
  return `متبقي ${h} ساعة${m ? ` و${m} دقيقة` : ""}`;
}

export default function Countdown({ expiresAt }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);
  return <span>{remainingText(expiresAt) || "انتهى الطلب"}</span>;
}
