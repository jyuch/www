// @ts-check

import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig, envField, fontProviders } from 'astro/config';
import { linkCardPlugin, linkCardsFile } from './src/plugins/link-card.ts';

// https://astro.build/config
export default defineConfig({
	// Production URL (keep public/CNAME in sync)
	site: 'https://www.jyuch.dev',
	// GitHub Pages serves /foo/index.html at /foo/ and redirects /foo with a 301, so always generate URLs with a trailing slash
	trailingSlash: 'always',
	// Redirects from the old blog URLs (before the merge)
	redirects: {
		'/posts/[...slug]': '/blog/posts/[...slug]',
		'/posts': '/blog/',
		// Moved from posts to docs
		'/posts/2026/12-19-databricks-renaming-hub': '/docs/databricks/renaming-hub/',
	},
	integrations: [
		{
			name: 'link-card-watch',
			hooks: {
				// Restart the dev server when the card data changes
				'astro:config:setup': ({ addWatchFile }) => addWatchFile(linkCardsFile),
			},
		},
		sitemap({
			filter: (page) => {
				const { pathname } = new URL(page);
				// Exclude the about page and search pages (not meant to be indexed), tag pages, paginated post listings (/blog/2/, ...) and 404 quiz explanations (/404/a/, ...)
				return (
					!pathname.startsWith('/about/') &&
					!pathname.startsWith('/search/') &&
					!pathname.startsWith('/tags/') &&
					!/^\/blog\/\d+\/$/.test(pathname) &&
					!pathname.startsWith('/404/')
				);
			},
		}),
	],
	markdown: {
		processor: satteri({ mdastPlugins: [linkCardPlugin()] }),
		shikiConfig: {
			theme: 'github-light',
			langAlias: {
				Dockerfile: 'dockerfile',
			},
		},
	},
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Noto Sans JP',
			cssVariable: '--font-noto-sans-jp',
			weights: [300],
			fallbacks: ['sans-serif'],
		},
	],
	env: {
		schema: {
			ENABLE_GOOGLE_ANALYTICS: envField.boolean({
				context: 'server',
				access: 'public',
				default: false,
			}),
		},
	},
});
