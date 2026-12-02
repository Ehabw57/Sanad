import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { api, errMsg } from "../api/client.js";
import GoogleButton from "../components/GoogleButton.jsx";
import BloodTypePicker from "../components/BloodTypePicker.jsx";
import { enablePush, pushSupported } from "../api/push.js";

const d = (v) => (v ? new Date(v).toISOString().slice(0, 10) : "");

export default function Profile() {
  const { user, setUser, logout, loading } = useAuth();
  const [f, setF] = useState(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [pushMsg, setPushMsg] = useState("");

  useEffect(() => {
    if (user) {
      setF({
        name: user.name || "",
        birthDate: d(user.birthDate),
        bloodType: user.bloodType || "",
        phone: user.phone || "",
        lastDonationDate: d(user.lastDonationDate),
      });
    }
  }, [user]);

  if (loading) return <p className="muted pad">جارٍ التحميل…</p>;

  if (!user) {
    return (
      <section className="narrow">
        <h1 className="h1">سجّل كمتبرع</h1>
        <p className="muted">
          ادخل بحساب Google، ثم أكمل بياناتك. بياناتك خاصة ولا تظهر لأحد.
        </p>
        <div className="container">
          <GoogleButton />
        </div>
      </section>
    );
  }

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      const r = await api.put("/me", f);
      setUser(r.data.user);
      setMsg("تم حفظ بياناتك");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const donatedToday = async () => {
    setError("");
    try {
      const r = await api.put("/me", {
        ...f,
        lastDonationDate: new Date().toISOString().slice(0, 10),
      });
      setUser(r.data.user);
      setMsg("شكرًا لك! سنعاود تنبيهك بعد 90 يومًا");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const turnOnPush = async () => {
    setPushMsg("");
    try {
      await enablePush();
      setPushMsg("تم تفعيل إشعارات هذا المتصفح");
    } catch (e) {
      setPushMsg(e.response ? errMsg(e) : e.message);
    }
  };

  const remove = async () => {
    if (!confirm("سيتم حذف حسابك وبياناتك نهائيًا. هل أنت متأكد؟")) return;
    await api.delete("/me");
    await logout().catch(() => {});
    window.location.href = "/";
  };

  return (
    <section className="narrow">
      <h1 className="h1">ملفي كمتبرع</h1>
      {!user.profileComplete && (
        <p className="alert soft">أكمل بياناتك لتبدأ باستقبال الإشعارات.</p>
      )}
      <form onSubmit={save} className="form">
        <label>
          الاسم
          <input value={f?.name || ""} onChange={set("name")} required />
        </label>
        <label>
          تاريخ الميلاد
          <input
            type="date"
            value={f?.birthDate || ""}
            onChange={set("birthDate")}
            required
          />
        </label>
        <div className="field">
          <span>فصيلة الدم</span>
          <BloodTypePicker
            value={f?.bloodType || ""}
            onChange={(v) => setF({ ...f, bloodType: v })}
          />
        </div>
        <label>
          رقم التواصل
          <input
            dir="ltr"
            inputMode="tel"
            placeholder="01012345678"
            value={f?.phone || ""}
            onChange={set("phone")}
            required
          />
        </label>
        <label>
          تاريخ آخر تبرع (اختياري)
          <input
            type="date"
            value={f?.lastDonationDate || ""}
            onChange={set("lastDonationDate")}
          />
        </label>
        {error && <p className="alert">{error}</p>}
        {msg && <p className="ok">{msg}</p>}
        <div className="row">
          <button className="btn">احفظ البيانات</button>
          {user.profileComplete && (
            <button type="button" className="btn ghost" onClick={donatedToday}>
              تبرعت اليوم
            </button>
          )}
        </div>
      </form>

      {Notification.permission === "denied" && (
        <p className="alert soft">
          لقد رفضت إشعارات المتصفح. لتفعيلها، اذهب لإعدادات المتصفح وابحث عن
          إشعارات الموقع.
        </p>
      )}
      {Notification.permission === "default" && (
        <div className="box">
          <h2>إشعارات المتصفح</h2>
          <p className="muted">
            تصلك تنبيهات حتى والموقع مغلق. تصلك أيضًا رسالة على بريدك{" "}
            {user.email}.
          </p>
          {pushSupported() ? (
            <button className="btn ghost" onClick={turnOnPush}>
              فعّل إشعارات هذا الجهاز
            </button>
          ) : (
            <p className="muted">
              هذا المتصفح لا يدعم الإشعارات. على iPhone أضف الموقع إلى الشاشة
              الرئيسية أولًا.
            </p>
          )}
          {pushMsg && <p className="ok">{pushMsg}</p>}
        </div>
      )}
      {Notification.permission === "granted" && (
        <p className="ok soft">
          إشعارات المتصفح مفعّلة. ستصلك تنبيهات حتى والموقع مغلق.
        </p>
      )}

      <div className="row end">
        <button className="link" onClick={logout}>
          تسجيل الخروج
        </button>
        <button className="link danger" onClick={remove}>
          حذف حسابي
        </button>
      </div>
    </section>
  );
}
