import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import path from "path";
import { readFileSync } from "node:fs";

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ]!,
  );

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: "site-metadata",
      transformIndexHtml(html) {
        const settings = JSON.parse(
          readFileSync(
            new URL("./src/content/settings.json", import.meta.url),
            "utf8",
          ),
        );
        return html
          .replace("__SITE_TITLE__", escapeHtml(settings.siteTitle))
          .replace(
            "__SITE_DESCRIPTION__",
            escapeHtml(settings.metaDescription),
          );
      },
    },
  ],
  publicDir: "./static",
  base: "/client-5/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
