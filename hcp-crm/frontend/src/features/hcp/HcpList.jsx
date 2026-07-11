export default function HcpList({ items, selectedId, onSelect }) {
  return (
    <div>
      {items.map((h) => (
        <div key={h.id}
             className={`hcp-item ${h.id === selectedId ? "active" : ""}`}
             onClick={() => onSelect(h.id)}>
          <div className="name">{h.name}</div>
          <div className="meta">{h.specialty} · {h.location}</div>
        </div>
      ))}
    </div>
  );
}
