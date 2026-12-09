import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves this repo at https://wildrandy0908.github.io/cozy-cup-cafe/
export default defineConfig({
  base: "/cozy-cup-cafe/",
  plugins: [react()],
});
