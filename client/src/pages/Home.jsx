import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errMsg } from "../api/client.js";
import RequestCard from "../components/RequestCard.jsx";
import { TYPES } from "../components/BloodTypePicker.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setList(null);
    api
      .get("/requests", { params: filter ? { bloodType: filter } : {} })
      .then((r) => setList(r.data.requests))
      .catch((e) => setError(errMsg(e)));
  }, [filter]);

  return (
    <>
      <section className="hero">
        <h1>كن سندًا لحياة</h1>
        <p>
          سجّل كمتبرع بالدم، وسنخبرك فور أن يحتاج أحد قريبًا لفصيلتك. وإن كنت تبحث عن متبرع، انشر طلبك دون تسجيل ويصل
          للمتبرعين المؤهلين مباشرة.
        </p>
        <div className="row">
          <Link to="/new" className="btn">اطلب تبرعًا بالدم</Link>
          {!user && <Link to="/profile" className="btn ghost">سجّل كمتبرع</Link>}
        </div>
      </section>

      <section>
        <div className="sec-head">
          <h2>الطلبات المفتوحة الآن{list ? ` (${list.length})` : ""}</h2>
          <p className="muted">كل طلب يبقى مفتوحًا 24 ساعة ثم يُغلق تلقائيًا.</p>
        </div>

        <div className="chips filter">
          <button className={`chip ${filter === "" ? "on" : ""}`} onClick={() => setFilter("")}>الكل</button>
          {TYPES.map((t) => (
            <button key={t} className={`chip ${filter === t ? "on" : ""}`} onClick={() => setFilter(t)}>
              <span dir="ltr">{t}</span>
            </button>
          ))}
        </div>

        {error && <p className="alert">{error}</p>}
        {!list && !error && <p className="muted pad">جارٍ التحميل…</p>}
        {list && list.length === 0 && (
          <p className="empty">لا توجد طلبات مفتوحة{filter ? ` لفصيلة ${filter}` : ""} حاليًا.</p>
        )}
        <div className="grid">{list?.map((r) => <RequestCard key={r._id} r={r} />)}</div>
      </section>
    </>
  );
}
