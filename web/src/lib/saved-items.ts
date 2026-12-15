/**
 * Lightweight localStorage-backed "Saved" and "Recent" lists for returning
 * cooks. No accounts, no server — purely browser-side. Hydration-safe: every
 * read guards `typeof window` so SSR never touches localStorage.
 */

export type SavedItem = {
	type: 'ingredient' | 'meal';
	slug: string;
	name: string;
	image?: string;
};

const RECENTS_KEY = 'cwm-recents';
const SAVED_KEY = 'cwm-saved';
const MAX = 8;
const CHANGE_EVENT = 'cwm-saved-change';

function read(key: string): SavedItem[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = window.localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as SavedItem[]) : [];
	} catch {
		return [];
	}
}

function write(key: string, items: SavedItem[]) {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.setItem(key, JSON.stringify(items));
	} catch {
		/* storage full or blocked — fail silently */
	}
	window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

function dedupe(items: SavedItem[]): SavedItem[] {
	const seen = new Set<string>();
	const out: SavedItem[] = [];
	for (const i of items) {
		const k = `${i.type}|${i.slug}`;
		if (!seen.has(k)) {
			seen.add(k);
			out.push(i);
		}
	}
	return out;
}

export function getRecents(): SavedItem[] {
	return dedupe(read(RECENTS_KEY));
}

export function getSaved(): SavedItem[] {
	return dedupe(read(SAVED_KEY));
}

export function addRecent(item: SavedItem) {
	const items = getRecents().filter(
		(i) => !(i.type === item.type && i.slug === item.slug),
	);
	items.unshift(item);
	write(RECENTS_KEY, items.slice(0, MAX));
}

export function isSaved(type: string, slug: string): boolean {
	return getSaved().some((i) => i.type === type && i.slug === slug);
}

export function toggleSaved(item: SavedItem): boolean {
	const items = getSaved();
	const exists = items.some((i) => i.type === item.type && i.slug === item.slug);
	const next = exists
		? items.filter((i) => !(i.type === item.type && i.slug === item.slug))
		: [item, ...items];
	write(SAVED_KEY, next.slice(0, MAX));
	return !exists;
}

export const SAVED_CHANGE_EVENT = CHANGE_EVENT;
