import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Bookmark, CheckCircle2, AlertTriangle, Clock, Users, UtensilsCrossed, ChefHat, ExternalLink, Info } from 'lucide-react';
import { meals, countryLabels, type Meal, type MealSwap, type Role, type RecipeIngredient, type RecipeNotes } from '@/data/meals';
import { mealSteps } from '@/data/meal-steps';
import { useSavedItems } from '@/hooks/use-saved-items';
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

function SwapRow({ swap, index }: { swap: MealSwap; index: number }) {
	const { region } = useRegion();
	return (
		<article className="meal-swap-card">
			<div className="swap-top">
				<span className="role-tag" style={{ background: roleColors[swap.role] + '22', color: roleColors[swap.role] }}>{swap.role}</span>
				<span className={`status ${swap.status === 'VERIFIED' ? 'verified' : 'conditional'}`}>
					{swap.status === 'VERIFIED' ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
					{swap.status === 'VERIFIED' ? 'VERIFIED' : 'CONDITIONAL'}
				</span>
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

function IngredientRow({ item }: { item: RecipeIngredient }) {
	const { region } = useRegion();
	const qty = [item.quantity, item.unit].filter(Boolean).join(' ');
	return (
		<li className="recipe-ingredient">
			<span className="ri-qty">{qty}</span>
			<span className="ri-name">{localText(item.name, region)}{item.prep ? <small>{item.prep}</small> : null}</span>
		</li>
	);
}

function RecipeNotesBlock({ notes }: { notes: RecipeNotes }) {
	const entries: { label: string; value: string }[] = [];
	if (notes.storage) entries.push({ label: 'Storage', value: notes.storage });
	if (notes.mistakes) entries.push({ label: 'Common mistakes', value: notes.mistakes });
	if (notes.substitutions) entries.push({ label: 'Substitutions', value: notes.substitutions });
	if (notes.allergens) entries.push({ label: 'Allergens', value: notes.allergens });
	if (notes.serving) entries.push({ label: 'Serving', value: notes.serving });
	if (entries.length === 0) return null;
	return (
		<section className="recipe-notes">
			<h2>Recipe notes</h2>
			<dl className="notes-list">
				{entries.map(e => (
					<div className="note-row" key={e.label}>
						<dt>{e.label}</dt>
						<dd>{e.value}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}

export function MealDetail({ meal }: { meal: Meal }) {
	const { isSaved, toggleSaved, addRecent } = useSavedItems();
	const { region } = useRegion();
	const [saved, setSaved] = useState(false);
	useEffect(() => {
		addRecent({ type: 'meal', slug: meal.slug, name: meal.name, image: meal.image });
		setSaved(isSaved('meal', meal.slug));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [meal.slug]);
	const onToggle = () => {
		const next = toggleSaved({ type: 'meal', slug: meal.slug, name: meal.name, image: meal.image });
		setSaved(next);
	};
	const steps = mealSteps[meal.slug];
	const related = meals.filter(m => m.country === meal.country && m.slug !== meal.slug && m.category === meal.category).slice(0, 3);
	const linkedIngredients = meal.coreIngredients.filter(i => i.slug);
	const hasRecipe = Boolean(meal.recipeIngredients && meal.recipeIngredients.length > 0);
	return (
		<main className="section detail-page meal-detail">
			<div className="breadcrumbs">
				<Link to="/meals">Meals &amp; recipes</Link><span>/</span><span>{meal.name}</span>
			</div>

			<div className="detail-intro meal-intro">
				<div>
					<span className="eyebrow">{meal.category} · {countryLabels[meal.country]}</span>
					<h1>{meal.name}</h1>
					<p>{meal.description}</p>
					<div className="meal-meta meal-meta-lg">
						{meal.prepTime && <span><Clock size={15} /> Prep {meal.prepTime}</span>}
						{meal.cookTime && <span><UtensilsCrossed size={15} /> Cook {meal.cookTime}</span>}
						{!meal.prepTime && !meal.cookTime && <span><Clock size={15} /> {meal.time}</span>}
						<span><Users size={15} /> Serves {meal.serves}</span>
						{meal.difficulty && <span><ChefHat size={15} /> {meal.difficulty}</span>}
						<span><ArrowRight size={15} /> {meal.swaps.length} substitutions</span>
					</div>
					<button className={`save-btn ${saved ? 'saved' : ''}`} onClick={onToggle} aria-pressed={saved}>
						<Bookmark size={15} /> {saved ? 'Saved' : 'Save for later'}
					</button>
				</div>
				<img src={`${meal.image}?width=768`} width={608} height={456} alt={meal.name} />
			</div>

			{hasRecipe && (
				<section className="recipe-ingredients-section">
					<div className="results-title"><h2>Ingredients</h2><span>{meal.recipeIngredients!.length} items</span></div>
					<p className="quiet-note">{measureNote(region)}</p>
					<ul className="recipe-ingredient-list">
						{meal.recipeIngredients!.map((item, i) => <IngredientRow item={item} key={i} />)}
					</ul>
				</section>
			)}

			{steps && steps.length > 0 && (
				<section className="meal-steps">
					<h2>How to make it</h2>
					<p>Follow the steps in order; each one matches the ingredient quantities above.</p>
					<ol className="steps-list">
						{steps.map((s, i) => (
							<li key={i}>
								<span className="step-num">{i + 1}</span>
								<p>{s}</p>
							</li>
						))}
					</ol>
				</section>
			)}

			<section className="meal-core">
				<h2>Core ingredients &amp; their roles</h2>
				<p>Each ingredient plays a culinary role in this dish. Match the role before you swap.</p>
				<div className="core-grid">
					{meal.coreIngredients.map(ci => (
						<div className="core-item" key={ci.name}>
							<span className="role-tag" style={{ background: roleColors[ci.role] + '22', color: roleColors[ci.role] }}>{ci.role}</span>
							<h3>{ci.slug ? <Link to={`/ingredients/${ci.slug}`}>{localText(ci.name, region)}</Link> : localText(ci.name, region)}</h3>
							<p>{ci.note}</p>
						</div>
					))}
				</div>
				{linkedIngredients.length > 0 && (
					<p className="quiet-note">Explore full substitution guides for linked ingredients — each opens a dedicated ingredient page with verified ratios and limitations.</p>
				)}
			</section>

			<section className="meal-swaps">
				<div className="results-title"><h2>Role-tailored substitutions</h2><span>{meal.swaps.length} options</span></div>
				<p className="quiet-note">Swaps are matched to the ingredient’s job in this meal — binding, moisture, acidity, fat, leavening or savory umami. Read when each works and where it can fail.</p>
				<p className="quiet-note">{measureNote(region)}</p>
				<div className="meal-swap-grid">
					{meal.swaps.map((s, i) => <SwapRow swap={s} index={i} key={s.ingredient + i} />)}
				</div>
				<p className="allergy-note">Dietary tags and substitutions describe the base ingredient, not a safety guarantee. Check every product label and cross-contact statement.</p>
			</section>

			{meal.recipeNotes && <RecipeNotesBlock notes={meal.recipeNotes} />}

			{meal.recipeSources && meal.recipeSources.length > 0 && (
				<section className="recipe-sources">
					<h2><Info size={18} /> Supporting sources</h2>
					<p className="quiet-note">Quantities and methods are checked against these references. Descriptions and instructions are original to Cook With Me.</p>
					<ul className="source-list">
						{meal.recipeSources.map((src, i) => (
							<li key={i}><a href={src} target="_blank" rel="noopener noreferrer">{src} <ExternalLink size={13} /></a></li>
						))}
					</ul>
				</section>
			)}

			{related.length > 0 && (
				<section className="related">
					<h2>More from {countryLabels[meal.country]}</h2>
					<div>{related.map(r => <Link className="text-link" key={r.slug} to={`/meals/${r.slug}`}>{r.name} <ArrowRight size={16} /></Link>)}</div>
				</section>
			)}

			<div className="final-cta" style={{ marginTop: 50 }}>
				<span className="eyebrow">EXPLORE THE FULL COLLECTION</span>
				<h2>Find swaps for any ingredient.</h2>
				<p>Search 50+ everyday ingredients with source-backed ratios.</p>
				<Link className="button" to="/ingredients">Open the ingredient finder <ArrowRight size={16} /></Link>
			</div>
		</main>
	);
}
