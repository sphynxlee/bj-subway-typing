import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Optional subpath deploy: BASE_PATH=/my-app/ pnpm build
// Default "/" for Vercel / Aliyun OSS root hosting.
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: "127.0.0.1",
  },
});
