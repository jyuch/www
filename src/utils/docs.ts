import { getCollection } from 'astro:content';

/** Returns all docs. Drafts are excluded from production builds. */
export async function getDocs() {
	return getCollection('docs', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
}
