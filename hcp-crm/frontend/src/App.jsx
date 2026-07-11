import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchHcps, selectHcp, fetchInteractions } from "./store";
import HcpList from "./features/hcp/HcpList.jsx";
import LogFormTab from "./features/log/LogFormTab.jsx";
import LogChatTab from "./features/log/LogChatTab.jsx";

export default function App() {
  const dispatch = useDispatch();
  const { list, selectedId } = useSelector((s) => s.hcps);

  useEffect(() => { dispatch(fetchHcps()); }, [dispatch]);
  useEffect(() => { if (selectedId) dispatch(fetchInteractions(selectedId)); }, [selectedId, dispatch]);

  const active = list.find((h) => h.id === selectedId);

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Healthcare Professionals</h2>
        <HcpList items={list} selectedId={selectedId} onSelect={(id) => dispatch(selectHcp(id))} />
      </aside>
      <main className="main">
        <div className="topbar">
          <h1>{active ? active.name : "Select an HCP"}</h1>
          <div className="sub">{active ? `${active.specialty} · ${active.location}` : "\u00a0"}</div>
        </div>
        {!active ? (
          <div className="card">Pick an HCP from the sidebar to begin.</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, height: "calc(100vh - 140px)" }}>
            <LogFormTab hcp={active} />
            <LogChatTab hcp={active} />
          </div>
        )}
      </main>
    </div>
  );
}
