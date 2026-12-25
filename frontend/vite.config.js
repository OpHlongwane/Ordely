import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // During development, pass /api requests on to the C# back end
  server: { proxy: { "/api": "http://localhost:5215" } },
});