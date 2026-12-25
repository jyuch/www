import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { getDocs } from '../utils/docs';
import { getSortedPosts } from '../utils/posts';

// Publish both blog posts and docs, newest first
export async function GET(context: APIContext) {
	const posts = (await getSortedPosts()).map(({ id, data }) => ({
		title: data.title,
		description: data.description,
		pubDate: data.date,
		categories: data.tags,
		link: `/blog/posts/${id}/`,
	}));
	// Docs are continuously updated, so use the last-updated date
	const docs = (await getDocs()).map(({ id, data }) => ({
		title: data.title,
		description: data.description,
		pubDate: data.lastModified ?? data.date,
		link: `/${id}/`,
	}));

	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site!,
		items: [...posts, ...docs].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf()).slice(0, 10),
	});
}
