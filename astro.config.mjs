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
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url))
      }
    }
  }
});
