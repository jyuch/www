import { getCollection } from 'astro:content';

/** Returns all posts sorted by date, newest first. Drafts are excluded from production builds. */
export async function getSortedPosts() {
	const posts = await getCollection('posts', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
	return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
