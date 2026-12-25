import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// `tags:` may be left empty (null) in frontmatter
const tags = z
	.array(z.string())
	.nullish()
	.transform((tags) => tags ?? []);

const posts = defineCollection({
	// Load Markdown files in the `src/content/posts/` directory.
	loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
	// Type-check frontmatter using a schema
	schema: z.object({
		title: z.string(),
		description: z.string(),
		// Transform string to Date object
		date: z.coerce.date(),
		lastModified: z.coerce.date().optional(),
		draft: z.boolean().default(false),
		tags,
	}),
});

const docs = defineCollection({
	// `src/content/docs/databricks/foo.md` is published as `/docs/databricks/foo/`
	loader: glob({ base: './src/content/docs', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		// Heading the doc is listed under on /docs/ (independent of its folder)
		category: z.string(),
		date: z.coerce.date(),
		lastModified: z.coerce.date().optional(),
		draft: z.boolean().default(false),
		tags,
	}),
});

export const collections = { posts, docs };
