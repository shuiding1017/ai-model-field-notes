import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Explorer } from "@/components/explorer";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("missing #root");

createRoot(root).render(
  <StrictMode>
    <Explorer />
  </StrictMode>,
);
