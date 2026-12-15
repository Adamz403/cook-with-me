import { useEffect, useState } from 'react';
import { useHydrated } from '@/hooks/use-hydrated';
import {
	addRecent,
	getRecents,
	getSaved,
	isSaved,
	toggleSaved,
	SAVED_CHANGE_EVENT,
	type SavedItem,
} from '@/lib/saved-items';

/**
 * Hydration-safe hook over the localStorage saved/recent lists. Returns empty
 * lists on the server and during the first client render, then loads after
 * hydration and stays in sync across tabs via the `storage` and custom change
 * events.
 */
export function useSavedItems() {
	const hydrated = useHydrated();
	const [recents, setRecents] = useState<SavedItem[]>([]);
	const [saved, setSaved] = useState<SavedItem[]>([]);

	useEffect(() => {
		if (!hydrated) return;
		const load = () => {
			setRecents(getRecents());
			setSaved(getSaved());
		};
		load();
		window.addEventListener(SAVED_CHANGE_EVENT, load);
		window.addEventListener('storage', load);
		return () => {
			window.removeEventListener(SAVED_CHANGE_EVENT, load);
			window.removeEventListener('storage', load);
		};
	}, [hydrated]);

	return {
		ready: hydrated,
		recents,
		saved,
		isSaved: (type: string, slug: string) => isSaved(type, slug),
		toggleSaved: (item: SavedItem) => toggleSaved(item),
		addRecent: (item: SavedItem) => addRecent(item),
	};
}
