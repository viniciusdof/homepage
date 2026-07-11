// @ts-check

import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://viniciusdof.com",
  output: "server",
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "pt-br",
        locales: {
          en: "en",
          "pt-br": "pt-BR",
          es: "es",
        },
      },
    }),
  ],
  adapter: cloudflare({
    imageService: "compile",
  }),

  i18n: {
    defaultLocale: "pt-br",
    locales: ["en", "pt-br", "es"],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  vite: {
    plugins: [tailwindcss()],
    build: {
      assetsInlineLimit: 0,
    },
  },
});
