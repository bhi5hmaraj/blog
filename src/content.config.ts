import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const schema = z.object({
  title: z.string(),
  description: z.string().optional(),
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(true),
  // Interactive figures the page loads, e.g. "spanning-trees".
  widgets: z.string().optional(),
});

const posts = defineCollection({
  loader: glob({ base: "./src/content/posts", pattern: "**/*.{md,mdx}" }),
  schema,
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.{md,mdx}" }),
  schema: schema.extend({
    status: z.enum(["live", "archived"]).default("live"),
    featured: z.boolean().default(false),
    demo: z.string().optional(),
    cover: z.string().optional(),
  }),
});

export const collections = { posts, projects };
