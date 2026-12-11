import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { loadInterface, pickedInterface } from "./interfaces/registry";
import "./index.css";

const render = () =>
  createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

// The picked interface (docs/interfaces.md §1) is in its own chunk; it loads
// before the first render, so the homepage draws whole, never a fallback. A
// failed load renders anyway: the homepage's Suspense tries it again.
loadInterface(pickedInterface()).then(render, render);
