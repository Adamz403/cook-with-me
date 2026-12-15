import { Link } from 'react-router';
import { Fragment } from 'react';
import { ArrowRight, SearchX, UtensilsCrossed, Clock, Users } from 'lucide-react';
import { searchMeals, countryLabels, mealCategories, type Meal } from '@/data/meals';

export function MealsIndex({ items, query, country, category, variant = 'meals' }: { items: Meal[]; query: string; country: string; category: string; variant?: 'meals' | 'sweets' }) {
	const isSweets = variant === 'sweets';
	return (
		<main className="section finder-page">
			<span className="eyebrow">{isSweets ? 'SWEETS & DESSERTS · US, CANADA & AUSTRALIA' : 'TOP 95+ MEALS · US, CANADA & AUSTRALIA'}</span>
			<h1>{isSweets ? 'Sweets & desserts. Smarter swaps.' : 'Iconic meals. Smarter swaps.'}</h1>
			<p>{isSweets ? 'Cakes, cookies, pies, puddings and pastries across three countries — each with core ingredients and role-tailored substitutions.' : 'Browse 95+ beloved dishes across three countries. Each meal lists its core ingredients and role-tailored substitutions — binding, moisture, acidity, fat, leavening and savory umami.'}</p>

			<form className="meals-filters" method="get" action={isSweets ? '/sweets' : '/meals'}>
				<input type="search" name="q" defaultValue={query} placeholder={isSweets ? 'Search sweets or ingredients…' : 'Search meals or ingredients…'} aria-label="Search meals" />
				<select name="country" defaultValue={country} aria-label="Filter by country">
					<option value="all">All countries</option>
					{(['US', 'CA', 'AU'] as const).map(c => <option key={c} value={c}>{countryLabels[c]}</option>)}
				</select>
				{!isSweets && (
					<select name="category" defaultValue={category} aria-label="Filter by category">
						<option value="all">All categories</option>
						{mealCategories.map(c => <option key={c} value={c}>{c}</option>)}
					</select>
				)}
				<button className="button small" type="submit">Filter</button>
			</form>

			<div className="results-title">
				<h2>{query ? `Results for “${query}”` : isSweets ? (country === 'all' ? 'Every sweet' : countryLabels[country as 'US' | 'CA' | 'AU']) : country === 'all' ? 'Every meal' : countryLabels[country as 'US' | 'CA' | 'AU']}</h2>
				<span>{items.length} {isSweets ? 'sweets' : 'meals'}</span>
			</div>

			{items.length === 0 ? (
				<div className="empty-state">
					<SearchX size={40} />
					<h3>No meal matches yet</h3>
					<p>Try a simpler name, a different country, or browse all categories. We won’t invent a meal we don’t cover.</p>
					<Link className="button" to="/meals">Browse all meals</Link>
				</div>
			) : (
				<div className="meals-grid">
					{items.map((m) => (
						<Link to={`/meals/${m.slug}`} key={m.slug} className="meal-card">
								<div className="meal-image">
									<img src={`${m.image}?width=600`} width={600} height={400} loading="lazy" alt={m.name} />
									<span className="meal-country">{m.country}</span>
								</div>
								<div className="meal-copy">
									<span className="eyebrow">{m.category}</span>
									<h3>{m.name}</h3>
									<p>{m.description}</p>
									<div className="meal-meta">
										<span><Clock size={13} /> {m.time}</span>
										<span><Users size={13} /> Serves {m.serves}</span>
										<span><UtensilsCrossed size={13} /> {m.swaps.length} swaps</span>
									</div>
									<span className="text-link">View substitutions <ArrowRight size={15} /></span>
								</div>
							</Link>
					))}
				</div>
			)}
		</main>
	);
}
