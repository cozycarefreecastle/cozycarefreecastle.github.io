import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

const consolidated = new Set([
  "/",
  "/interior/",
  "/exterior/",
  "/area/",
  "/seasons/",
  "/stay/",
  "/faq/",
]);

export default defineConfig({
  site: "https://cozycarefreecastle.com",
  output: "static",
  integrations: [
    sitemap({
      filter: (page) => consolidated.has(new URL(page).pathname),
    }),
  ],
});
