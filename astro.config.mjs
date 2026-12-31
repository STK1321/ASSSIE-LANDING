import { defineConfig } from "astro/config";
import { fileURLToPath } from "url";

export default defineConfig({
  // Astro 7 drops the spaces next to inline tags by default ("jsx"), which
  // glues words together. `true` keeps them.
  compressHTML: true,
  build: {
    inlineStylesheets: "always"
  },
  site: "https://www.asssie.co",
  vite: {
    // The CSP in vercel.json only runs scripts from files, so never inline them.
    build: {
      assetsInlineLimit: 0
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url))
      }
    }
  }
});
