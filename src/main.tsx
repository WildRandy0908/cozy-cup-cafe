import { createRoot } from "react-dom/client";
import CafeDate from "./game/CozyCupCafe";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root");
createRoot(root).render(<CafeDate />);
