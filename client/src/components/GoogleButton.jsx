import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { errMsg } from "../api/client.js";

export default function GoogleButton({ onDone }) {
  const ref = useRef(null);
  const { loginWithGoogle } = useAuth();
  const [error, setError] = useState("");
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    let tries = 0;
    const init = () => {
      if (!window.google?.accounts?.id) {
        if (tries++ < 40) return setTimeout(init, 250);
        return setError("تعذّر تحميل خدمة Google");
      }
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp) => {
          try {
            const u = await loginWithGoogle(resp.credential);
            onDone?.(u);
          } catch (e) {
            setError(errMsg(e));
          }
        },
      });
      window.google.accounts.id.renderButton(ref.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        locale: "ar",
        width: 280,
      });
    };
    init();
  }, [clientId, loginWithGoogle, onDone]);

  if (!clientId) {
    return <p className="alert">لم يتم ضبط VITE_GOOGLE_CLIENT_ID في ملف client/.env</p>;
  }
  return (
    <div>
      <div ref={ref} dir="ltr" />
      {error && <p className="alert">{error}</p>}
    </div>
  );
}
