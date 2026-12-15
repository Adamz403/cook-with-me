import type { Region } from '@/data/ingredients';

/**
 * Shared regional preferences: persistence, terminology and measurement
 * conventions. Reused across the header picker, ingredient pages, meal pages
 * and the guided cooking flow so a single region selection is consistent
 * everywhere.
 *
 * Culinary RATIOS are never changed here — only the words and the measurement
 * reference. US source ratios keep their units; this module only translates
 * ingredient names and states the regional teaspoon/tablespoon/cup volumes.
 */

const STORAGE_KEY = 'cwm-region';
export const REGION_STORAGE_KEY = STORAGE_KEY;
export const REGION_CHANGE_EVENT = 'cwm-region-change';

export const REGION_OPTIONS: { value: Region; label: string }[] = [
	{ value: 'US', label: 'US' },
	{ value: 'UK', label: 'UK & Canada' },
	{ value: 'AU', label: 'Australia' },
];

const VALID_REGIONS: Region[] = ['US', 'UK', 'AU'];

export function isValidRegion(v: unknown): v is Region {
	return typeof v === 'string' && (VALID_REGIONS as string[]).includes(v);
}

/** Human label for a region, used in the picker and measurement notes. */
export function regionLabel(region: Region): string {
	return REGION_OPTIONS.find((o) => o.value === region)?.label ?? region;
}

/**
 * Read the persisted region from localStorage. Returns null when storage is
 * unavailable or the stored value is missing/invalid — callers fall back to
 * the default ('US').
 */
export function readPersistedRegion(): Region | null {
	if (typeof window === 'undefined') return null;
	try {
		const v = window.localStorage.getItem(STORAGE_KEY);
		if (!isValidRegion(v)) return null;
		return v;
	} catch {
		return null;
	}
}

/** Persist the region. Silently no-ops when localStorage is unavailable. */
export function writePersistedRegion(region: Region): void {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.setItem(STORAGE_KEY, region);
	} catch {
		/* localStorage unavailable (private mode / disabled) — keep in-memory only */
	}
}

/**
 * Region-aware terminology: translate US ingredient names to the user's
 * regional term. UK/Canada and Australia share plain-flour and bicarbonate
 * terminology. Ratios and amounts are never changed — only the words.
 */
export function localText(text: string, region: Region): string {
	if (region === 'US') return text;
	return text
		.replaceAll('All-purpose flour', 'Plain flour')
		.replaceAll('all-purpose flour', 'plain flour')
		.replaceAll('Baking soda', 'Bicarbonate of soda')
		.replaceAll('baking soda', 'bicarbonate of soda')
		.replaceAll('cornstarch', 'cornflour')
		.replaceAll('powdered sugar', 'icing sugar');
}

/** Tablespoon volume in ml for the region (AU = 20 ml, US/UK & Canada = 15 ml). */
export function tablespoonMl(region: Region): number {
	return region === 'AU' ? 20 : 15;
}

/** Cup volume description for the region. */
export function cupNote(region: Region): string {
	return region === 'US' ? '240 ml (culinary rounded)' : '250 ml (metric)';
}

/**
 * The measurement reference line shown on ingredient, meal and cook pages.
 * States the regional teaspoon/tablespoon/cup volumes and clarifies that
 * ingredient ratios are written in US culinary units — so a region change
 * never silently alters a verified ratio, and uncertain conversions are
 * flagged rather than invented.
 */
export function measureNote(region: Region): string {
	return `${regionLabel(region)} measurements: teaspoon 5 ml · tablespoon ${tablespoonMl(region)} ml · cup ${cupNote(region)}. Ingredient ratios are written in US culinary units; use these equivalents when converting.`;
}
