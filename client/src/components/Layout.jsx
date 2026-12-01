import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api/client.js";

export default function Layout() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return setUnread(0);
    const load = () =>
      api
        .get("/notifications")
        .then((r) => setUnread(r.data.unread))
        .catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [user]);

  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <Link to="/" className="brand">
            <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
              <path d="M32 6c-9 12-16 20-16 29a16 16 0 0 0 32 0c0-9-7-17-16-29z" fill="#9e1b32" />
            </svg>
            <span>سند</span>
          </Link>
          <nav>
            <NavLink to="/" end>الطلبات</NavLink>
            {user && (
              <NavLink to="/notifications">
                إشعاراتي{unread > 0 && <b className="badge">{unread}</b>}
              </NavLink>
            )}
            <NavLink to="/profile">{user ? "ملفي" : "سجّل كمتبرع"}</NavLink>
            <Link to="/new" className="btn small">اطلب تبرعًا</Link>
          </nav>
        </div>
      </header>
      <main className="wrap main">
        <Outlet />
      </main>
      <footer className="foot">
        <div className="wrap">
          <p>سند وسيط للتنبيه فقط ولا يقدّم استشارة طبية. المستشفى هي من تحدد صلاحية المتبرع طبيًا.</p>
          <Link to="/privacy">الخصوصية وإخلاء المسؤولية</Link>
        </div>
      </footer>
    </>
  );
}
