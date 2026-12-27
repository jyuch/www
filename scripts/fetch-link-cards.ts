// Fetches Open Graph data for bare URLs in the content and adds it to src/data/link-cards.json.
// Existing entries are never touched: edit them by hand, or delete them to fetch them again.
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { satteri } from '@astrojs/markdown-satteri';
import { decodeHTML, decodeHTMLAttribute } from 'entities';
import {
	bareUrlPlugin,
	linkCardsFile,
	readLinkCards,
	type LinkCard,
} from '../src/plugins/link-card.ts';

async function collectUrls(): Promise<Set<string>> {
	const urls = new Set<string>();
	const plugin = bareUrlPlugin((url) => {
		urls.add(url);
		return undefined;
	});
	const renderer = await satteri({ mdastPlugins: [plugin] }).createRenderer({
		syntaxHighlight: false,
	});
	const root = new URL('../src/content/', import.meta.url);
	for (const file of globSync('**/*.md', { cwd: root })) {
		await renderer.render(readFileSync(new URL(file.replaceAll('\\', '/'), root), 'utf8'));
	}
	return urls;
}

async function fetchCard(url: string): Promise<LinkCard> {
	const response = await fetch(url, {
		headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link-card-fetcher)', Accept: 'text/html' },
		signal: AbortSignal.timeout(15_000),
	});
	if (!response.ok) throw new Error(`HTTP ${response.status}`);

	const contentType = response.headers.get('content-type') ?? '';
	if (!contentType.includes('html')) throw new Error(`Not an HTML page (${contentType})`);

	const html = decodeBody(new Uint8Array(await response.arrayBuffer()), contentType);
	const meta = readMetaTags(html);
	const title =
		meta.get('og:title') ?? clean(decodeHTML(/<title[^>]*>([^<]*)/i.exec(html)?.[1] ?? ''));
	if (!title) throw new Error('No title found');

	const card = {
		title,
		description: meta.get('og:description') ?? meta.get('description'),
		image: resolveImage(meta.get('og:image'), response.url),
	};
	return new URL(url).host === 'github.com' ? simplifyGitHubCard(card) : card;
}

function clean(text: string): string | undefined {
	return text.replace(/\s+/g, ' ').trim() || undefined;
}

/** Some Japanese sites are not UTF-8, so honor the charset of the header or the meta tag */
function decodeBody(body: Uint8Array, contentType: string): string {
	const charset = /charset\s*=\s*["']?([\w-]+)/i;
	const head = new TextDecoder('latin1').decode(body.subarray(0, 4096));
	const label = charset.exec(contentType)?.[1] ?? charset.exec(head)?.[1] ?? 'utf-8';
	return new TextDecoder(label).decode(body);
}

/** Returns the attributes of every `name` tag */
function* readTags(html: string, name: string): Generator<Map<string, string>> {
	for (const [tag] of html.matchAll(new RegExp(`<${name}\\s(?:"[^"]*"|'[^']*'|[^'">])*>`, 'gi'))) {
		const attributes = new Map<string, string>();
		for (const [, key, double, single, bare] of tag.matchAll(
			/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g,
		)) {
			attributes.set(key.toLowerCase(), decodeHTMLAttribute(double ?? single ?? bare));
		}
		yield attributes;
	}
}

function resolveImage(src: string | undefined, pageUrl: string): string | undefined {
	if (!src || !URL.canParse(src, pageUrl)) return undefined;
	const image = new URL(src, pageUrl);
	// Avoid mixed content, since this site is served over HTTPS
	if (image.protocol === 'http:') image.protocol = 'https:';
	return image.protocol === 'https:' ? image.href : undefined;
}

/** Maps the name or property of each meta tag to its content. The first non-empty one wins. */
function readMetaTags(html: string): Map<string, string> {
	const result = new Map<string, string>();
	for (const attributes of readTags(html, 'meta')) {
		const key = (attributes.get('property') ?? attributes.get('name'))?.toLowerCase();
		const content = clean(attributes.get('content') ?? '');
		if (key && content && !result.has(key)) result.set(key, content);
	}
	return result;
}

/** GitHub repeats the repository description in the title and appends boilerplate to it */
function simplifyGitHubCard({ title, description, ...rest }: LinkCard): LinkCard {
	return {
		...rest,
		title: title.replace(/^GitHub - ([^\s:]+\/[^\s:]+)(?::.*)?$/, '$1'),
		description:
			description?.replace(/\s*Contribute to \S+ development by creating an account on GitHub\.$/, '') ||
			undefined,
	};
}

const cards = readLinkCards();
const missing = [...(await collectUrls())].filter((url) => !Object.hasOwn(cards, url));

for (const url of missing) {
	try {
		cards[url] = await fetchCard(url);
		console.log(`Added ${url}`);
	} catch (error) {
		console.error(`Failed ${url}: ${error instanceof Error ? error.message : error}`);
		process.exitCode = 1;
	}
}

if (missing.length === 0) {
	console.log('No new URLs');
} else {
	const sorted = Object.fromEntries(Object.entries(cards).sort(([a], [b]) => (a < b ? -1 : 1)));
	writeFileSync(linkCardsFile, `${JSON.stringify(sorted, null, '\t')}\n`);
}
