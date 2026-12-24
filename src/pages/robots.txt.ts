import type { APIContext } from 'astro';
import { IS_PRODUCTION } from '../consts';

export function GET({ site }: APIContext) {
	// テスト環境はBaseHeadのnoindexで検索避けする（クロールを拒否するとnoindexが読まれない）
	const lines = IS_PRODUCTION
		? ['User-agent: *', 'Disallow: /about/', '', `Sitemap: ${new URL('sitemap-index.xml', site)}`]
		: ['User-agent: *', 'Disallow:'];
	return new Response(lines.join('\n') + '\n');
}
