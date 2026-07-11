const base = "/api";

async function req(path, opts = {}) {
  const res = await fetch(base + path, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  listHcps: () => req("/hcps"),
  listInteractions: (hcpId) => req(`/interactions?hcp_id=${hcpId}`),
  createInteraction: (body) => req("/interactions", { method: "POST", body: JSON.stringify(body) }),
  updateInteraction: (id, body) => req(`/interactions/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  chat: (message, hcpId) => req("/chat", { method: "POST", body: JSON.stringify({ message, hcp_id: hcpId }) }),
};
