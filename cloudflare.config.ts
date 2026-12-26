import { defineConfig } from "cf/config";

// Only files are served, no code runs on the server. Cloudflare does not bill
// or limit file requests, so the site stays on the free plan.
export default defineConfig({
  worker: {
    name: "oyunmola",
    compatibilityDate: "2026-12-17",
    assets: { htmlHandling: "auto-trailing-slash", notFoundHandling: "404-page" },
  },
});
