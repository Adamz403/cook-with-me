import type { PantryItem } from '@/components/cook/pantry-selector';

/**
 * Pantry-aware matching helpers for the guided cooking flow.
 *
 * The meal swap data uses free-text substitute descriptions (e.g.
 * "Milk + 1 tbsp lemon juice or vinegar"), while the pantry holds structured
 * ingredient records from the shared ingredient database. These helpers bridge
 * the two with whole-phrase matching so a swap is only counted as "in pantry"
 * or "uses a missing ingredient" when the ingredient name actually appears as
 * a distinct phrase — not as a substring inside another word (e.g. "butter"
 * must not match "buttermilk").
 */

/** Lowercase, collapse non-alphanumeric runs to single spaces, trim. */
export function normalize(s: string): string {
	return s
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();
}

/** True if `text` references `name` as a whole word/phrase boundary. */
export function referencesName(text: string, name: string): boolean {
	const nn = normalize(name);
	if (!nn) return false;
	const t = normalize(text);
	const escaped = nn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return new RegExp(`\\b${escaped}\\b`).test(t);
}

/** Every display name + alias + regional name for a pantry item. */
function itemNames(item: PantryItem): string[] {
	return [item.name, ...item.aliases, ...Object.values(item.regional || {})].filter(
		(n): n is string => Boolean(n),
	);
}

/**
 * True if the substitute text uses an ingredient the user already has in their
 * pantry. Used to PRIORITIZE (not exclude) those swaps.
 */
export function swapUsesPantry(substitute: string, pantry: PantryItem[]): boolean {
	return pantry.some((item) => itemNames(item).some((n) => referencesName(substitute, n)));
}

/**
 * True if the substitute text references an ingredient the user marked as
 * missing (unavailable). Such swaps are excluded from recommendations — the
 * user cannot make a substitute that needs an ingredient they do not have.
 */
export function swapUsesMissing(substitute: string, missingNames: string[]): boolean {
	return missingNames.some((n) => referencesName(substitute, n));
}
