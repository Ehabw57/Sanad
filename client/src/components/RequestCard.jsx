import { Link } from "react-router-dom";
import Countdown from "./Countdown.jsx";

export default function RequestCard({ r }) {
  return (
    <Link to={`/requests/${r._id}`} className="req">
      <div className="req-type" aria-label={`فصيلة ${r.bloodType}`}>
        <span dir="ltr">{r.bloodType}</span>
      </div>
      <div className="req-body">
        <h3>{r.hospitalName}</h3>
        <p>المريض: {r.patientName}</p>
        <p>
          {r.bagsCount} {r.bagsCount === 1 ? "كيس" : "أكياس"} مطلوبة
        </p>
        <p className="time">
          <Countdown expiresAt={r.expiresAt} />
        </p>
      </div>
    </Link>
  );
}
