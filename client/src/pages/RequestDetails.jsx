import { useEffect, useState } from "react";
import { useLocation, useParams, Link } from "react-router-dom";
import { api, errMsg } from "../api/client.js";
import Countdown from "../components/Countdown.jsx";

export default function RequestDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/requests/${id}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <p className="alert">{error}</p>;
  if (!data) return <p className="muted pad">جارٍ التحميل…</p>;

  const r = data.request;
  const phone = r.contactPhone;
  const wa = `https://wa.me/20${phone.replace(/^0/, "")}`;

  return (
    <section className="narrow">
      {state?.created && <p className="ok">تم نشر طلبك. سيصل تنبيه للمتبرعين المؤهلين لفصيلة {r.bloodType}.</p>}
      <div className="detail">
        <div className="req-type big"><span dir="ltr">{r.bloodType}</span></div>
        <div>
          <h1 className="h1">{r.hospitalName}</h1>
          <p>المريض: <b>{r.patientName}</b></p>
          <p>الأكياس المطلوبة: <b>{r.bagsCount}</b></p>
          <p className="time">{data.open ? <Countdown expiresAt={r.expiresAt} /> : "انتهى هذا الطلب"}</p>
        </div>
      </div>

      {data.open ? (
        <div className="contact">
          <p>للتبرع تواصل مباشرة مع صاحب الطلب:</p>
          <p className="phone" dir="ltr">{phone}</p>
          <div className="row">
            <a className="btn" href={`tel:${phone}`}>اتصال</a>
            <a className="btn ghost" href={wa} target="_blank" rel="noreferrer">واتساب</a>
          </div>
          <p className="muted small-t">تأكد من اسم المريض والمستشفى قبل التوجه. المستشفى تقرر صلاحيتك للتبرع.</p>
        </div>
      ) : (
        <p className="empty">أُغلق الطلب بعد مرور 24 ساعة.</p>
      )}
      <p><Link to="/">العودة إلى الطلبات</Link></p>
    </section>
  );
}
