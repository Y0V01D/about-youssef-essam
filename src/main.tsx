import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import Dashboard from "./dashboard/Dashboard";
import { loadContent, restoreDraft } from "./dashboard/host";
import { startDepth } from "./depth";
import "./index.css";

const isDashboard = () => location.hash === "#dashboard";

// eslint-disable-next-line react-refresh/only-export-components -- entry file
function Root() {
  const [editing, setEditing] = useState(isDashboard);
  useEffect(() => {
    const change = () => setEditing(isDashboard());
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (editing) scrollTo({ top: 0, behavior: "instant" });
  }, [editing]);
  return editing ? <Dashboard /> : <App />;
}

await loadContent();
restoreDraft();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);

startDepth();
