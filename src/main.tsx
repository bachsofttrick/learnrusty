import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import "./dashboard.css";
import "./dashboard-panels.css";
import "./path.css";
import "./lesson.css";
import "./practice-resources.css";
import "./notebook.css";
import "./mobile.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
