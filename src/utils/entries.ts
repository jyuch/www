import type { CollectionEntry } from 'astro:content';
import { docUpdated, getDocs } from './docs';
import { getSortedPosts } from './posts';

export type Entry = CollectionEntry<'posts'> | CollectionEntry<'docs'>;

/** Date used to order an entry: docs are continuously updated, so they use their last-updated date. */
export function entryDate(entry: Entry) {
	return entry.collection === 'docs' ? docUpdated(entry) : entry.data.date;
}

/** Returns docs and blog posts mixed together, newest first. */
export async function getAllEntries() {
	const entries: Entry[] = [...(await getDocs()), ...(await getSortedPosts())];
	return entries.sort((a, b) => entryDate(b).valueOf() - entryDate(a).valueOf());
}

/** Returns the URL path segment for a tag (e.g. `character encoding` -> `character-encoding`). */
export function tagSlug(tag: string) {
	return tag.trim().replace(/\s+/g, '-');
}
