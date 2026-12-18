import { phonePwa } from "./scripts/phone-pwa";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
export default defineConfig({
  plugins: [react(), tailwindcss(), phonePwa()],
  build: {
    rollupOptions: { input: { main: "index.html", phone: "phone/index.html" } },
  },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 3000, strictPort: true },
  preview: { port: 3000 },
});
