// @ts-check

import sitemap from '@astrojs/sitemap';
import { defineConfig, envField, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	// 本番公開時は https://www.jyuch.dev に変更する（public/CNAMEも合わせて変更すること）
	site: 'https://test.jyuch.dev',
	// 統合前のブログのURLからの転送
	redirects: {
		'/posts/[...slug]': '/blog/posts/[...slug]',
		'/posts': '/blog/',
		'/tags/[tag]': '/blog/tags/[tag]',
		'/tags': '/blog/tags/',
	},
	integrations: [
		sitemap({
			filter: (page) => {
				const { pathname } = new URL(page);
				// Exclude the about page (not meant to be indexed), tag pages, paginated post listings (/blog/2/, ...) and 404 quiz explanations (/404/a/, ...)
				return (
					!pathname.startsWith('/about/') &&
					!pathname.startsWith('/blog/tags/') &&
					!/^\/blog\/\d+\/$/.test(pathname) &&
					!pathname.startsWith('/404/')
				);
			},
		}),
	],
	markdown: {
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
