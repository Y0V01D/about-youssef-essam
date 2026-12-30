import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import content from "./src/data/content.json";

const name = content.profile.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Link previews and search engines read index.html before any script runs, so the name goes in at build time.
    { name: "site-name", transformIndexHtml: (html) => html.replaceAll("Youssef Essam", () => name) },
  ],
});
