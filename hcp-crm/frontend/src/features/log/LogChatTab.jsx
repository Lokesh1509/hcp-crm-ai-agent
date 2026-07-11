import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { sendChat, clearChat } from "../../store";

export default function LogChatTab({ hcp }) {
  const dispatch = useDispatch();
  const { messages, status } = useSelector((s) => s.chat);
  const [text, setText] = useState("");
  const ref = useRef(null);

  useEffect(() => { ref.current?.scrollTo(0, ref.current.scrollHeight); }, [messages]);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim() || status === "loading") return;
    dispatch(sendChat({ message: text }));
    setText("");
  };

  return (
    <div className="card" style={{ padding: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>AI Assistant</strong>
        <button className="btn secondary" onClick={() => dispatch(clearChat())}>Clear</button>
      </div>

      <div className="chat" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div className="messages" ref={ref} style={{ flex: 1, overflow: "auto", padding: 16 }}>
          {messages.length === 0 && (
            <div className="msg assistant">
              Hi! Describe your interaction with <b>{hcp.name}</b>.<br />
              Try: <i>"Met Dr. Smith today, discussed CardioX, shared brochures, went positively."</i><br />
              Or edit: <i>"Actually the name is Dr. John and sentiment was negative."</i>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`} style={{ marginBottom: 12 }}>
              <div>{m.content}</div>
              {m.tools?.length > 0 && (
                <div className="tools" style={{ fontSize: 11, opacity: 0.7, marginTop: 4 }}>
                  🔧 {m.tools.map((t) => t.name).join(" → ")}
                </div>
              )}
            </div>
          ))}
          {status === "loading" && <div className="msg assistant">Thinking…</div>}
        </div>

        <form className="composer" onSubmit={submit} style={{ display: "flex", gap: 8, padding: 12, borderTop: "1px solid var(--border)" }}>
          <input
            style={{ flex: 1 }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Describe the interaction or ask a correction…"
          />
          <button className="btn" disabled={status === "loading"}>Send</button>
        </form>
      </div>
    </div>
  );
}
