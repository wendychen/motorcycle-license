import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

export default defineConfig(({ command, isPreview, mode }) => {
  // Local dev: make server-only secrets in .env.local (DATABASE_URL, ADMIN_PASSWORD…) visible to
  // server functions. Real environment variables win; on Vercel they're injected directly.
  Object.assign(process.env, { ...loadEnv(mode, process.cwd(), ""), ...process.env });
  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      tailwindcss(),
      tanstackStart(),
      // Nitro bundles the server output for Vercel; not needed for the dev server.
      ...(command === "build" || isPreview ? [nitro({ preset: "vercel" })] : []),
      viteReact(),
    ],
  };
});
