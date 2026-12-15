import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
	ArrowRight,
	ArrowLeft,
	Search,
	UtensilsCrossed,
	ClipboardList,
	ShoppingBasket,
	Sparkles,
	CheckCircle2,
	AlertTriangle,
	ChefHat,
	RefreshCw,
} from 'lucide-react';
import { meals, countryLabels, type Meal, type MealSwap, type Role } from '@/data/meals';
import { mealSteps } from '@/data/meal-steps';
import { IngredientSearch } from '@/components/ingredient-search';
import { PantrySelector, type PantryItem } from '@/components/cook/pantry-selector';
import { normalize, swapUsesPantry, swapUsesMissing } from '@/lib/pantry-match';
import { useRegion } from '@/components/site-header';
import { localText, measureNote } from '@/lib/regional';

const roleColors: Record<Role, string> = {
	Binding: '#5b7a4a',
	Moisture: '#3f7a8c',
	Acidity: '#b07a3a',
	Fat: '#a8663f',
	Leavening: '#7a5a8c',
	'Savory umami': '#6a4a3a',
	Flavor: '#8c5a7a',
};

const SUGGESTION_SLUGS = [
	'poutine', 'mac-and-cheese', 'pavlova', 'chicken-parmesan',
	'pancakes', 'lasagna', 'butter-tarts', 'meat-pie',
	'chocolate-cake', 'fish-and-chips', 'banana-bread', 'anzac-biscuits',
];

type Step = 1 | 2 | 3 | 4;

export function GuidedCook() {
	const { region } = useRegion();
	const [step, setStep] = useState<Step>(1);
	const [query, setQuery] = useState('');
	const [meal, setMeal] = useState<Meal | null>(null);
	const [missing, setMissing] = useState<Set<string>>(new Set());
	const [pantry, setPantry] = useState<PantryItem[]>([]);

	const suggestions = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return SUGGESTION_SLUGS.map(s => meals.find(m => m.slug === s)!).filter(Boolean).slice(0, 8);
		return meals
			.filter(m => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.coreIngredients.some(i => i.name.toLowerCase().includes(q)))
			.slice(0, 12);
	}, [query]);



	const recommendations = useMemo(() => {
		if (!meal) return [];
		const missingNames = [...missing];
		return meal.coreIngredients
			.filter(ci => missing.has(ci.name))
			.map(ci => {
				const ciNorm = normalize(ci.name);
				const allSwaps = meal.swaps.filter(s => normalize(s.ingredient).startsWith(ciNorm));
				// Exclude swaps that reference an unavailable (missing) ingredient — req 6 & 7.
				const viable = allSwaps.filter(s => !swapUsesMissing(s.substitute, missingNames));
				// Prioritise swaps that use an ingredient already in the pantry — req 8.
				const sorted = [...viable].sort((a, b) => {
					const aP = swapUsesPantry(a.substitute, pantry) ? 1 : 0;
					const bP = swapUsesPantry(b.substitute, pantry) ? 1 : 0;
					return bP - aP;
				});
				return { ingredient: ci, swaps: sorted, allSwaps, excludedCount: allSwaps.length - viable.length };
		});
	}, [meal, missing, pantry]);

	const pickMeal = (m: Meal) => {
		setMeal(m);
		setMissing(new Set());
		setPantry([]);
		setStep(2);
	};

	const toggleMissing = (name: string) => {
		setMissing(prev => {
			const next = new Set(prev);
			if (next.has(name)) next.delete(name);
			else next.add(name);
			return next;
		});
	};

	const restart = () => {
		setStep(1);
		setMeal(null);
		setMissing(new Set());
		setPantry([]);
		setQuery('');
	};

	return (
		<main className="section cook-page">
			<span className="eyebrow">GUIDED COOKING · FIND YOUR SWAPS</span>
			<h1>What do you want to cook?</h1>
			<p>Tell us your dish, what you’re missing, and what’s in your pantry. We’ll build recipe-aware substitution recommendations for exactly your situation.</p>

			<div className="cook-alt-search">
				<div>
					<span className="eyebrow">KNOW THE INGREDIENT YOU’RE MISSING?</span>
					<p>Skip the dish picker and go straight to a substitution guide.</p>
				</div>
				<IngredientSearch />
			</div>

			<ol className="cook-stepper" aria-label="Guided cooking progress">
				<li aria-current={step >= 1 ? 'step' : undefined} className={step >= 1 ? 'active' : ''}><span>1</span> Pick a dish</li>
				<li aria-current={step >= 2 ? 'step' : undefined} className={step >= 2 ? 'active' : ''}><span>2</span> What are you missing?</li>
				<li aria-current={step >= 3 ? 'step' : undefined} className={step >= 3 ? 'active' : ''}><span>3</span> What do you have?</li>
				<li aria-current={step >= 4 ? 'step' : undefined} className={step >= 4 ? 'active' : ''}><span>4</span> Your swaps</li>
			</ol>

			{step === 1 && (
				<section className="cook-step">
					<div className="cook-search-wrap">
						<Search size={22} />
						<input
							type="search"
							value={query}
							onChange={e => setQuery(e.target.value)}
							placeholder="Search 99 dishes — poutine, pancakes, pavlova…"
							aria-label="Search dishes to cook"
						/>
					</div>
					{!query && <p className="cook-hint">Search by dish name (pancakes, poutine, pavlova) or by ingredient (chicken, chocolate, eggs). Try one of these:</p>}
					<div className="cook-meal-grid">
						{suggestions.map(m => (
							<button key={m.slug} className="cook-meal-pick" onClick={() => pickMeal(m)}>
								<img src={`${m.image}?width=300`} width={300} height={200} loading="lazy" alt={m.name} />
								<div className="cook-meal-pick-copy">
									<span className="meal-country">{m.country}</span>
									<strong>{m.name}</strong>
									<small>{m.category}</small>
								</div>
								<span className="cook-pick-arrow"><ArrowRight size={16} /></span>
							</button>
						))}
					</div>
					{suggestions.length === 0 && (
						<div className="empty-state">
							<Search size={36} />
							<h3>No dish matches that search</h3>
							<p>Try a dish name like <strong>pancakes</strong> or <strong>poutine</strong>, or an ingredient like <strong>chicken</strong> or <strong>chocolate</strong>. You can also browse the full directory or look up a specific ingredient.</p>
							<div className="empty-state-actions">
								<Link className="button" to="/meals">Browse all dishes</Link>
								<Link className="text-link" to="/ingredients">Search ingredients <ArrowRight size={16} /></Link>
							</div>
						</div>
					)}
				</section>
			)}

			{step === 2 && meal && (
				<section className="cook-step">
					<div className="cook-meal-banner">
						<img src={`${meal.image}?width=400`} width={400} height={267} alt={meal.name} />
						<div>
							<span className="eyebrow">{meal.category} · {countryLabels[meal.country]}</span>
							<h2>{meal.name}</h2>
							<p>{meal.description}</p>
							<button className="text-link" onClick={() => setStep(1)}><ArrowLeft size={15} /> Choose a different dish</button>
						</div>
					</div>
					<div className="cook-question">
						<ClipboardList size={20} />
						<h3>What are you missing?</h3>
						<p>Check every ingredient you don’t have right now. We’ll find swaps for those roles.</p>
					</div>
					<div className="cook-check-grid">
						{meal.coreIngredients.map(ci => (
							<label key={ci.name} className={`cook-check ${missing.has(ci.name) ? 'checked' : ''}`}>
								<input type="checkbox" checked={missing.has(ci.name)} onChange={() => toggleMissing(ci.name)} />
								<span className="role-tag" style={{ background: roleColors[ci.role] + '22', color: roleColors[ci.role] }}>{ci.role}</span>
								<strong>{ci.name}</strong>
								<small>{ci.note}</small>
							</label>
						))}
					</div>
					<div className="cook-actions">
						<button className="button" disabled={missing.size === 0} onClick={() => setStep(3)}>
							{missing.size === 0 ? 'Select what you’re missing' : `Continue with ${missing.size} missing`} <ArrowRight size={16} />
						</button>
					</div>
				</section>
			)}

			{step === 3 && meal && (
				<section className="cook-step">
					<div className="cook-question">
						<ShoppingBasket size={20} />
						<h3>What do you have with you?</h3>
						<p>Add anything you have on hand. We’ll prioritise swaps that use what you already own and exclude alternatives that need an ingredient you’re missing.</p>
					</div>
					<PantrySelector value={pantry} onChange={setPantry} />
					<div className="cook-missing-summary">
						<strong>Missing:</strong>
						{[...missing].map(n => <span key={n} className="cook-chip">{n}</span>)}
					</div>
					<div className="cook-actions">
						<button className="text-link" onClick={() => setStep(2)}><ArrowLeft size={15} /> Back</button>
						<button className="button" onClick={() => setStep(4)}><Sparkles size={16} /> Generate my swaps</button>
					</div>
				</section>
			)}

			{step === 4 && meal && (
				<section className="cook-step">
					<div className="cook-results-head">
						<div>
							<span className="eyebrow">YOUR RECIPE-AWARE SWAPS</span>
							<h2>{meal.name}</h2>
							<p>Tailored to what you’re missing and what’s in your pantry.</p>
					<p className="quiet-note">{measureNote(region)}</p>
						</div>
						<button className="save-btn" onClick={restart}><RefreshCw size={15} /> Start over</button>
					</div>

					{recommendations.length === 0 && (
						<div className="empty-state">
							<CheckCircle2 size={36} />
							<h3>You have everything you need</h3>
							<p>No missing ingredients were selected. Start over to pick a different dish or adjust your list.</p>
							<button className="button" onClick={restart}>Start over</button>
						</div>
					)}

					{recommendations.map(rec => (
						<div className="cook-rec-block" key={rec.ingredient.name}>
							<div className="cook-rec-head">
								<span className="role-tag" style={{ background: roleColors[rec.ingredient.role] + '22', color: roleColors[rec.ingredient.role] }}>{rec.ingredient.role}</span>
								<h3>Missing: {rec.ingredient.name}</h3>
								{rec.ingredient.slug && <Link className="text-link" to={`/ingredients/${rec.ingredient.slug}`}>Full guide <ArrowRight size={14} /></Link>}
							</div>
							{rec.swaps.length === 0 ? (
								rec.allSwaps.length === 0 ? (
									<p className="quiet-note">No role-tailored swap is listed for this ingredient in {meal.name}. {rec.ingredient.slug ? <>See the <Link to={`/ingredients/${rec.ingredient.slug}`}>full substitution guide</Link>.</> : 'Use a tested recipe designed without it.'}</p>
								) : (
									<p className="quiet-note">Every listed alternative for {rec.ingredient.name.toLowerCase()} needs an ingredient you marked as missing, so none is suitable right now. {rec.ingredient.slug ? <>See the <Link to={`/ingredients/${rec.ingredient.slug}`}>full substitution guide</Link> for more options.</> : 'Try a tested recipe designed without it.'}</p>
								)
							) : (
								<>
									{rec.excludedCount > 0 && (
										<p className="quiet-note">{rec.excludedCount} alternative{rec.excludedCount > 1 ? 's' : ''} hidden — {rec.excludedCount > 1 ? 'they use' : 'it uses'} an ingredient you marked as missing.</p>
									)}
									<div className="cook-swap-grid">
										{rec.swaps.map((s, i) => <CookSwapCard swap={s} index={i} key={s.ingredient + i} pantry={pantry} />)}
									</div>
								</>
							)}
						</div>
					))}

					{recommendations.length > 0 && mealSteps[meal.slug] && (
						<div className="cook-steps-box">
							<h3><ChefHat size={18} /> How to make {meal.name}</h3>
							<ol className="steps-list">
								{mealSteps[meal.slug].map((s, i) => (
									<li key={i}><span className="step-num">{i + 1}</span><p>{s}</p></li>
								))}
							</ol>
						</div>
					)}

					<p className="allergy-note">Dietary tags and substitutions describe the base ingredient, not a safety guarantee. Check every product label and cross-contact statement.</p>

					<div className="cook-actions">
						<button className="text-link" onClick={() => setStep(3)}><ArrowLeft size={15} /> Adjust pantry</button>
						<Link className="button" to={`/meals/${meal.slug}`}>View full dish guide <ArrowRight size={16} /></Link>
					</div>
				</section>
			)}
		</main>
	);
}

function CookSwapCard({ swap, index, pantry }: { swap: MealSwap; index: number; pantry: PantryItem[] }) {
	const { region } = useRegion();
	const usesPantry = swapUsesPantry(swap.substitute, pantry) || swapUsesPantry(swap.ratio, pantry);
	return (
		<article className="meal-swap-card">
			<div className="swap-top">
				<span className={`status ${swap.status === 'VERIFIED' ? 'verified' : 'conditional'}`}>
					{swap.status === 'VERIFIED' ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
					{swap.status === 'VERIFIED' ? 'VERIFIED' : 'CONDITIONAL'}
				</span>
				{usesPantry && <span className="pantry-badge"><ShoppingBasket size={12} /> In your pantry</span>}
				<span className="swap-index">OPTION {String(index + 1).padStart(2, '0')}</span>
			</div>
			<h3>{localText(swap.ingredient, region)} → {localText(swap.substitute, region)}</h3>
			<div className="ratio-box">
				<span>CONVERSION RATIO</span>
				<strong>{localText(swap.ratio, region)}</strong>
			</div>
			<div className="swap-facts">
				<div><h4>When it works</h4><p>{swap.works}</p></div>
				<div><h4>When it fails</h4><p>{swap.fails}</p></div>
			</div>
		</article>
	);
}
