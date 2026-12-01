import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, errMsg } from "../api/client.js";
import BloodTypePicker from "../components/BloodTypePicker.jsx";

export default function NewRequest() {
  const nav = useNavigate();
  const [f, setF] = useState({ patientName: "", bloodType: "", bagsCount: 1, contactPhone: "", hospitalName: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await api.post("/requests", f);
      nav(`/requests/${r.data.request._id}`, { state: { created: true } });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="narrow">
      <h1 className="h1">طلب تبرع بالدم</h1>
      <p className="muted">لا تحتاج إلى تسجيل. يمكنك إنشاء طلب واحد فقط كل 24 ساعة.</p>
      <form onSubmit={submit} className="form">
        <label>
          اسم المريض
          <input value={f.patientName} onChange={set("patientName")} required maxLength={80} />
        </label>
        <div className="field">
          <span>فصيلة الدم</span>
          <BloodTypePicker value={f.bloodType} onChange={(v) => setF({ ...f, bloodType: v })} />
        </div>
        <label>
          عدد الأكياس
          <input type="number" min="1" max="20" value={f.bagsCount} onChange={set("bagsCount")} required />
        </label>
        <label>
          اسم المستشفى
          <input value={f.hospitalName} onChange={set("hospitalName")} required maxLength={120} />
        </label>
        <label>
          رقم التواصل
          <input dir="ltr" inputMode="tel" placeholder="01012345678" value={f.contactPhone} onChange={set("contactPhone")} required />
          <small>رقم الطلب يظهر لكل زائر في الموقع.</small>
        </label>
        {error && <p className="alert">{error}</p>}
        <button className="btn" disabled={busy || !f.bloodType}>{busy ? "جارٍ النشر…" : "انشر الطلب"}</button>
      </form>
    </section>
  );
}
