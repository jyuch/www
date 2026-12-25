import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { docUpdated, docUrl, getDocs } from '../utils/docs';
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
	const docs = (await getDocs()).map((doc) => ({
		title: doc.data.title,
		description: doc.data.description,
		pubDate: docUpdated(doc),
		categories: doc.data.tags,
		link: docUrl(doc),
	}));

	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site!,
		items: [...posts, ...docs].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf()).slice(0, 10),
	});
}
