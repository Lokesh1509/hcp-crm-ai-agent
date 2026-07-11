import { useState } from "react";

export default function InteractionPage() {
  const [form, setForm] = useState({
    hcp_name: "",
    date: "",
    sentiment: "",
    notes: "",
    products: "",
    follow_up: "",
  });

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim()) return;

    const newMsgs = [...messages, { role: "user", content: input }];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMsgs }),
      });

      const data = await res.json();

      if (data.tool_calls) {
        data.tool_calls.forEach((tool) => {
          if (tool.name === "fill_form") {
            setForm((prev) => ({ ...prev, ...tool.arguments }));
          }
        });
      }

      setMessages([
        ...newMsgs,
        {
          role: "assistant",
          content: data.reply || "Got it — I've updated the form.",
        },
      ]);
    } catch (err) {
      setMessages([
        ...newMsgs,
        { role: "assistant", content: "Error: " + err.message },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen">
      {/* Left: Form */}
      <div className="w-1/2 p-6 border-r overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">HCP Interaction</h2>

        <div className="space-y-3">
          <input
            value={form.hcp_name}
            readOnly
            placeholder="HCP Name"
            className="w-full border rounded p-2 bg-gray-50"
          />
          <input
            value={form.date}
            readOnly
            placeholder="Date"
            className="w-full border rounded p-2 bg-gray-50"
          />
          <input
            value={form.sentiment}
            readOnly
            placeholder="Sentiment"
            className="w-full border rounded p-2 bg-gray-50"
          />
          <input
            value={form.products}
            readOnly
            placeholder="Products Discussed"
            className="w-full border rounded p-2 bg-gray-50"
          />
          <input
            value={form.follow_up}
            readOnly
            placeholder="Follow-up"
            className="w-full border rounded p-2 bg-gray-50"
          />
          <textarea
            value={form.notes}
            readOnly
            placeholder="Notes"
            className="w-full border rounded p-2 bg-gray-50 h-32"
          />
        </div>
      </div>

      {/* Right: Chat */}
      <div className="w-1/2 flex flex-col p-6">
        <h2 className="text-xl font-bold mb-4">Chat Assistant</h2>

        <div className="flex-1 overflow-y-auto space-y-3 mb-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-3 rounded ${
                m.role === "user" ? "bg-blue-100 self-end" : "bg-gray-100"
              }`}
            >
              <strong>{m.role === "user" ? "You" : "AI"}:</strong> {m.content}
            </div>
          ))}
          {loading && <div className="text-gray-500">AI is typing...</div>}
        </div>

        <div className="border-t flex gap-2 pt-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder='Try: "Met Dr. Sharma today, discussed CardioX, went well"'
            className="flex-1 border rounded p-2"
          />
          <button
            onClick={send}
            disabled={loading}
            className="bg-blue-600 text-white px-4 rounded disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
