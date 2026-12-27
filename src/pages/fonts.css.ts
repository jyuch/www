import { Font } from 'astro:assets';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';

// <Font /> always inlines its CSS, and Noto Sans JP needs over 100 @font-face rules (about 32 KB gzipped).
// Serve them as a single stylesheet so that browsers can cache it across pages.
export async function GET() {
	const container = await AstroContainer.create();
	const html = await container.renderToString(Font, { props: { cssVariable: '--font-noto-sans-jp' } });
	const css = html.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1];
	if (!css?.includes('@font-face')) {
		throw new Error('Failed to extract the font CSS from <Font />');
	}
	return new Response(css, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
}
