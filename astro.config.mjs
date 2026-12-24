import { existsSync } from "node:fs";
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import remarkIncludeCode from "./src/lib/remark-include-code.mjs";

// Vercel serves public/<folder>/index.html at /<folder>/, but the dev server
// doesn't, so do the same there (e.g. /demos/ai-risk/).
const publicFolderPages = {
  name: "public-folder-pages",
  hooks: {
    "astro:server:setup": ({ server }) => {
      server.middlewares.use((req, _res, next) => {
        const { pathname, search } = new URL(req.url ?? "/", "http://localhost");
        const page = `${pathname.replace(/\/$/, "")}/index.html`;
        if (existsSync(new URL(`./public${page}`, import.meta.url))) req.url = page + search;
        next();
      });
    },
  },
};

export default defineConfig({
  integrations: [publicFolderPages],
  redirects: {
    "/shower-thoughts": "/writing/?tag=shower-thoughts",
    "/writing/every-app-becomes-an-os": "/writing/every-harness-becomes-an-os/",
    "/writing/the-machinery-beneath-ordinary-life": "/writing/health-is-infrastructure-for-agency/",
  },
  image: {
    layout: "constrained",
  },
  markdown: {
    syntaxHighlight: "shiki",
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: "light",
    },
    processor: unified({
      remarkPlugins: [remarkMath, remarkIncludeCode],
      rehypePlugins: [rehypeKatex],
    }),
  },
});
