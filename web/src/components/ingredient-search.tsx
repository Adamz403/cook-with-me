import { useEffect, useId, useRef, useState } from 'react';
import { Form, Link, useNavigate, useNavigation } from 'react-router';
import { Search, ArrowRight, X } from 'lucide-react';
import { ingredientName, searchIngredients } from '@/data/ingredients';
import { useRegion } from '@/components/site-header';

/**
 * Ingredient search with autocomplete.
 *
 * Implements the WAI-ARIA combobox pattern: the input owns a listbox of
 * suggestions that is keyboard-navigable (ArrowUp/Down to move, Enter to open
 * the focused ingredient or submit the search, Escape to close). Suggestions
 * are derived synchronously from the query so they can never go stale, a
 * clear button resets the field, and a no-results message appears when a
 * typed query matches nothing.
 */
export function IngredientSearch({ initial = '', compact = false }: { initial?: string; compact?: boolean }) {
	const [query, setQuery] = useState(initial);
	const [open, setOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);
	const { region } = useRegion();
	const navigation = useNavigation();
	const navigate = useNavigate();
	const inputRef = useRef<HTMLInputElement>(null);
	const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const listId = useId();

	const trimmed = query.trim();
	const suggestions = trimmed ? searchIngredients(trimmed).slice(0, 5) : [];
	const hasQuery = trimmed.length > 0;
	const showNoResults = open && hasQuery && suggestions.length === 0;
	const submitting = navigation.state !== 'idle';

	// Reset the active row whenever the result set changes so a stale highlight
	// can never point at a suggestion that no longer exists.
	useEffect(() => {
		setActiveIndex(-1);
	}, [query]);

	const close = () => {
		setOpen(false);
		setActiveIndex(-1);
	};

	const clear = () => {
		setQuery('');
		setActiveIndex(-1);
		inputRef.current?.focus();
	};

	const onFocus = () => {
		if (blurTimer.current) clearTimeout(blurTimer.current);
		setOpen(true);
	};

	const onBlur = () => {
		// Delay closing so a click on a suggestion registers before the blur.
		blurTimer.current = setTimeout(() => close(), 120);
	};

	const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			setOpen(true);
			setActiveIndex((i) => (suggestions.length === 0 ? -1 : Math.min(i + 1, suggestions.length - 1)));
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			setActiveIndex((i) => Math.max(i - 1, 0));
		} else if (e.key === 'Enter') {
			const pick = suggestions[activeIndex];
			if (pick) {
				e.preventDefault();
				navigate(`/ingredients/${pick.slug}`);
			}
			// Otherwise let the form submit to /ingredients?q=…
		} else if (e.key === 'Escape') {
			close();
		}
	};

	const inputId = compact ? 'finder-query' : 'hero-query';

	return (
		<div className={`search-wrap ${compact ? 'compact' : ''}`}>
			<Form method="get" action="/ingredients" className="ingredient-search" role="search">
				<Search size={22} />
				<label className="sr-only" htmlFor={inputId}>
					What ingredient are you missing?
				</label>
				<input
					ref={inputRef}
					id={inputId}
					autoComplete="off"
					name="q"
					value={query}
					onChange={(e) => {
						setQuery(e.target.value);
						setOpen(true);
					}}
					onFocus={onFocus}
					onBlur={onBlur}
					onKeyDown={onKeyDown}
					placeholder="What ingredient are you missing?"
					role="combobox"
					aria-autocomplete="list"
					aria-expanded={open && (suggestions.length > 0 || showNoResults)}
					aria-controls={listId}
					aria-activedescendant={activeIndex >= 0 ? `${listId}-opt-${suggestions[activeIndex]?.slug}` : undefined}
					aria-label="Search for an ingredient substitution"
				/>
				{hasQuery && (
					<button type="button" className="search-clear" onClick={clear} aria-label="Clear search">
						<X size={16} />
					</button>
				)}
				<button className="button" type="submit">
					{submitting ? 'Searching…' : (
						<>
							<span>Find a swap</span>
							<ArrowRight size={18} />
						</>
					)}
				</button>
			</Form>

			{open && (suggestions.length > 0 || showNoResults) && (
				<div id={listId} className="suggestions" role="listbox" aria-label="Ingredient suggestions">
					{suggestions.map((i, idx) => (
						<Link
							onMouseDown={(e) => e.preventDefault()}
							key={i.slug}
							id={`${listId}-opt-${i.slug}`}
							to={`/ingredients/${i.slug}`}
							role="option"
							aria-selected={idx === activeIndex}
							className={idx === activeIndex ? 'active' : ''}
							onClick={() => close()}
						>
							<span>{ingredientName(i, region)}</span>
							<ArrowRight size={16} />
						</Link>
					))}
					{showNoResults && (
						<p className="suggestions-empty">
							No ingredient matches “{trimmed}”. Try a simpler name, or{' '}
							<Link to="/ingredients" onMouseDown={(e) => e.preventDefault()} onClick={() => close()}>
								browse all ingredients
							</Link>
							.
						</p>
					)}
				</div>
			)}
		</div>
	);
}
