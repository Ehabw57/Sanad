import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errMsg } from "../api/client.js";

export default function Notifications() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/notifications")
      .then(async (r) => {
        setItems(r.data.notifications);
        if (r.data.unread) await api.patch("/notifications/read").catch(() => {});
      })
      .catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <section className="narrow">
      <h1 className="h1">إشعاراتي</h1>
      {error && <p className="alert">{error}</p>}
      {!items && !error && <p className="muted pad">جارٍ التحميل…</p>}
      {items?.length === 0 && <p className="empty">لا توجد إشعارات بعد. سنخبرك عندما يحتاج أحد لفصيلتك.</p>}
      <ul className="notes">
        {items?.map((n) => (
          <li key={n._id} className={n.read ? "" : "unread"}>
            <Link to={`/requests/${n.request._id}`}>
              <b dir="ltr">{n.request.bloodType}</b>
              <span>
                مطلوب {n.request.bagsCount} {n.request.bagsCount === 1 ? "كيس" : "أكياس"} في {n.request.hospitalName}
                {!n.open && " (انتهى)"}
              </span>
              <time>{new Date(n.createdAt).toLocaleString("ar-EG")}</time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
