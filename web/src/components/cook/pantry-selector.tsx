import { useId, useMemo, useRef, useState } from 'react';
import { Search, X, Plus, ShoppingBasket } from 'lucide-react';
import { ingredients, ingredientName, type Ingredient, type Region } from '@/data/ingredients';
import { useRegion } from '@/components/site-header';

export type PantryItem = {
	slug: string;
	name: string;
	aliases: string[];
	regional?: Ingredient['regional'];
};

function displayName(item: PantryItem, region: Region): string {
	return item.regional?.[region] || item.name;
}

/**
 * Pantry Selector for the guided cooking flow.
 *
 * Lets a cook build a list of ingredients they already have on hand, using
 * autocomplete against the shared ingredient database (no second database).
 * Selected ingredients show as removable chips. Keyboard navigation:
 * ArrowUp/Down to move, Enter to add, Escape to close and clear.
 */
export function PantrySelector({
	value,
	onChange,
}: {
	value: PantryItem[];
	onChange: (items: PantryItem[]) => void;
}) {
	const { region } = useRegion();
	const [query, setQuery] = useState('');
	const [open, setOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);
	const inputRef = useRef<HTMLInputElement>(null);
	const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const listId = useId();

	const results = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return [];
		const selected = new Set(value.map((v) => v.slug));
		return ingredients
			.filter((i) => !selected.has(i.slug))
			.filter((i) =>
				[i.name, ...i.aliases, ...Object.values(i.regional || {})].some((n) =>
					n ? n.toLowerCase().includes(q) : false,
				),
			)
			.slice(0, 6);
	}, [query, value]);

	const add = (i: Ingredient) => {
		onChange([
			...value,
			{ slug: i.slug, name: i.name, aliases: i.aliases, regional: i.regional },
		]);
		setQuery('');
		setActiveIndex(-1);
		setOpen(true);
		inputRef.current?.focus();
	};

	const remove = (slug: string) => {
		onChange(value.filter((v) => v.slug !== slug));
		inputRef.current?.focus();
	};

	const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			setOpen(true);
			setActiveIndex((i) => Math.min(i + 1, results.length - 1));
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			setActiveIndex((i) => Math.max(i - 1, 0));
		} else if (e.key === 'Enter') {
			e.preventDefault();
			const pick = results[activeIndex] ?? results[0];
			if (pick) add(pick);
		} else if (e.key === 'Escape') {
			setActiveIndex(-1);
			setOpen(false);
			setQuery('');
		} else if (e.key === 'Backspace' && query === '' && value.length > 0) {
			remove(value[value.length - 1].slug);
		}
	};

	const onFocus = () => {
		if (blurTimer.current) clearTimeout(blurTimer.current);
		setOpen(true);
	};
	const onBlur = () => {
		blurTimer.current = setTimeout(() => setOpen(false), 120);
	};

	return (
		<div className="pantry-selector">
			<div className="pantry-input-wrap">
				<Search size={20} />
				<input
					ref={inputRef}
					type="search"
					value={query}
					onChange={(e) => {
						setQuery(e.target.value);
						setOpen(true);
						setActiveIndex(-1);
					}}
					onFocus={onFocus}
					onBlur={onBlur}
					onKeyDown={onKeyDown}
					placeholder="Add an ingredient you have — milk, butter, oats…"
					aria-label="Add a pantry ingredient"
					aria-autocomplete="list"
					aria-expanded={open && results.length > 0}
					aria-controls={listId}
					aria-activedescendant={activeIndex >= 0 ? `${listId}-opt-${results[activeIndex]?.slug}` : undefined}
					role="combobox"
				/>
				{query && results[0] && (
					<button
						type="button"
						className="pantry-add-btn"
						onClick={() => add(results[0])}
						aria-label={`Add ${ingredientName(results[0], region)} to pantry`}
					>
						<Plus size={16} /> Add
					</button>
				)}
			</div>

			{open && results.length > 0 && (
				<ul id={listId} className="pantry-suggestions" role="listbox">
					{results.map((i, idx) => (
						<li key={i.slug} id={`${listId}-opt-${i.slug}`} role="option" aria-selected={idx === activeIndex}>
							<button
								type="button"
								className={idx === activeIndex ? 'active' : ''}
								onMouseDown={(e) => e.preventDefault()}
								onMouseEnter={() => setActiveIndex(idx)}
								onClick={() => add(i)}
							>
								<span>{ingredientName(i, region)}</span>
								<small>{i.category}</small>
							</button>
						</li>
					))}
				</ul>
			)}

			{open && query.trim() && results.length === 0 && (
				<p className="pantry-no-match">
					No ingredient in the database matches “{query.trim()}”. Try a broader name like
					“milk” or “flour”.
				</p>
			)}

			{value.length === 0 ? (
				<div className="pantry-empty">
					<ShoppingBasket size={22} />
					<p>
						Your pantry is empty. Add anything you have on hand — we’ll prioritise swaps
						that use what you already own.
					</p>
				</div>
			) : (
				<ul className="pantry-chips" aria-label="Selected pantry ingredients">
					{value.map((item) => (
						<li key={item.slug} className="pantry-chip">
							<span>{displayName(item, region)}</span>
							<button
								type="button"
								onClick={() => remove(item.slug)}
								aria-label={`Remove ${displayName(item, region)} from pantry`}
							>
								<X size={14} />
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
