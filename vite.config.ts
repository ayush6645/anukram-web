import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const PORT = { port: 3400, strictPort: true }; // our services accept changes only from this address

export default defineConfig({
  plugins: [react(), cloudflare()],
  resolve: { tsconfigPaths: true },
  server: PORT,
  preview: PORT
});
