import { useDispatch, useSelector } from "react-redux";
import { updateField, resetForm } from "../../store";

const FIELDS = [
  { key: "hcp_name", label: "HCP Name", type: "text" },
  { key: "date", label: "Date", type: "date" },
  { key: "sentiment", label: "Sentiment", type: "select", options: ["", "positive", "neutral", "negative"] },
  { key: "products", label: "Products Discussed", type: "text" },
  { key: "notes", label: "Notes", type: "textarea" },
  { key: "follow_up", label: "Follow-up", type: "text" },
];

export default function LogFormTab() {
  const dispatch = useDispatch();
  const form = useSelector((s) => s.form);

  const onChange = (field) => (e) =>
    dispatch(updateField({ field, value: e.target.value }));

  return (
    <div className="card" style={{ overflow: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0 }}>Interaction Details</h3>
        <button className="btn secondary" onClick={() => dispatch(resetForm())}>Clear</button>
      </div>

      {FIELDS.map((f) => (
        <div className="field" key={f.key} style={{ marginBottom: 12 }}>
          <label>{f.label}</label>
          {f.type === "textarea" ? (
            <textarea rows={4} value={form[f.key]} onChange={onChange(f.key)} />
          ) : f.type === "select" ? (
            <select value={form[f.key]} onChange={onChange(f.key)}>
              {f.options.map((o) => <option key={o} value={o}>{o || "— auto —"}</option>)}
            </select>
          ) : (
            <input type={f.type} value={form[f.key]} onChange={onChange(f.key)} />
          )}
        </div>
      ))}

      <div style={{ marginTop: 12, fontSize: 12, color: "var(--muted)" }}>
        💡 Use the AI Assistant on the right — the form fills automatically.
      </div>
    </div>
  );
}
