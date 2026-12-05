import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const house = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/house" }),
  schema: z.object({
    side: z.enum(["interior", "exterior"]),
    title: z.string(),
    weight: z.number().default(0),
  }),
});

const places = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/places" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    minutes: z.number().optional(),
    url: z.string().optional(),
    image: image().optional(),
    imageAlt: z.string().default(""),
  }),
});

const seasons = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/seasons" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    weight: z.number().default(0),
    image: image().optional(),
    imageAlt: z.string().default(""),
  }),
});

const activities = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/activities" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    weight: z.number().default(0),
    url: z.string().optional(),
    image: image().optional(),
    imageAlt: z.string().default(""),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/faq" }),
  schema: z.object({
    title: z.string(),
    weight: z.number().default(0),
  }),
});

export const collections = { house, places, seasons, activities, faq };
