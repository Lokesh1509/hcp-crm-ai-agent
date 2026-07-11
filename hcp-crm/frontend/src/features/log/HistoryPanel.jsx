import { useSelector } from "react-redux";

export default function HistoryPanel({ hcpId }) {
  const list = useSelector((s) => s.interactions.list);
  if (!list.length) return <div className="card">No interactions yet.</div>;
  return (
    <div className="card">
      <h3 style={{ margin: "0 0 12px" }}>Interaction history</h3>
      {list.map((i) => (
        <div className="interaction" key={i.id}>
          <div className="head">
            <span>#{i.id} · {i.interaction_type} · {i.product_discussed || "—"}</span>
            <span>
              {i.sentiment && <span className={`badge ${i.sentiment}`}>{i.sentiment}</span>}
              {" "}{new Date(i.created_at).toLocaleString()}
            </span>
          </div>
          <div className="summary">{i.summary || i.notes}</div>
          {i.next_steps && <div style={{ marginTop: 4, fontSize: 12, color: "var(--muted)" }}>Next: {i.next_steps}</div>}
        </div>
      ))}
    </div>
  );
}
