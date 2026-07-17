import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ThemeProvider } from "@uds/react";

import { App } from "./App";
import "./index.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element #root not found");
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="uds-playground-vite-theme">
      <App />
    </ThemeProvider>
  </StrictMode>,
);
