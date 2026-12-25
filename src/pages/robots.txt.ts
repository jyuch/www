import type { APIContext } from 'astro';
import { IS_PRODUCTION } from '../consts';

export function GET({ site }: APIContext) {
	// The test environment is kept out of search results by the noindex in BaseHead (disallowing crawling would prevent noindex from being read)
	const lines = IS_PRODUCTION
		? ['User-agent: *', 'Disallow: /about/', '', `Sitemap: ${new URL('sitemap-index.xml', site)}`]
		: ['User-agent: *', 'Disallow:'];
	return new Response(lines.join('\n') + '\n');
}
