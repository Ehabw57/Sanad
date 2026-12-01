const TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function BloodTypePicker({ value, onChange, name = "bloodType" }) {
  return (
    <div className="chips" role="radiogroup">
      {TYPES.map((t) => (
        <label key={t} className={`chip ${value === t ? "on" : ""}`}>
          <input type="radio" name={name} value={t} checked={value === t} onChange={() => onChange(t)} />
          <span dir="ltr">{t}</span>
        </label>
      ))}
    </div>
  );
}

export { TYPES };
