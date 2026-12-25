import { getCollection, type CollectionEntry } from 'astro:content';

type Doc = CollectionEntry<'docs'>;

/** Returns all docs sorted by last-updated date, newest first. Drafts are excluded from production builds. */
export async function getDocs() {
	const docs = await getCollection('docs', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
	return docs.sort((a, b) => docUpdated(b).valueOf() - docUpdated(a).valueOf());
}

/** Docs are continuously updated, so the last-updated date is the one that matters. */
export function docUpdated(doc: Doc) {
	return doc.data.lastModified ?? doc.data.date;
}

export function docUrl(doc: Doc) {
	return `/docs/${doc.id}/`;
}
