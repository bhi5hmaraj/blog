import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import remarkIncludeCode from "./src/lib/remark-include-code.mjs";

export default defineConfig({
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
