import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { meals, countryLabels } from '@/data/meals';

export function TopMeals() {
	const featured = ['poutine', 'pavlova', 'chicken-parmesan', 'meat-pie', 'lasagna', 'chocolate-cake']
		.map(slug => meals.find(m => m.slug === slug)!)
		.filter(Boolean);
	return (
		<>
			<section className="section top-meals-section">
				<div className="section-heading">
					<div>
						<span className="eyebrow">TOP 95+ MEALS · US, CANADA & AUSTRALIA</span>
						<h2>Beloved dishes. Smarter swaps.</h2>
						<p>Nearly a hundred iconic meals across three countries — each with its core ingredients and role-tailored substitutions.</p>
					</div>
					<Link className="text-link" to="/meals">Browse all meals <ArrowRight size={17} /></Link>
				</div>
				<div className="top-meals-grid">
					{featured.map(m => (
						<Link to={`/meals/${m.slug}`} key={m.slug} className="meal-card">
							<div className="meal-image">
								<img src={`${m.image}?width=600`} width={600} height={400} loading="lazy" alt={m.name} />
								<span className="meal-country">{m.country}</span>
							</div>
							<div className="meal-copy">
								<span className="eyebrow">{m.category}</span>
								<h3>{m.name}</h3>
								<p>{m.description}</p>
								<span className="text-link">View substitutions <ArrowRight size={15} /></span>
							</div>
						</Link>
					))}
				</div>
				<div className="meals-country-row">
					{(['US', 'CA', 'AU'] as const).map(c => (
						<Link key={c} className="country-chip" to={`/meals?country=${c}`}>
							<span>{countryLabels[c]}</span>
							<span className="text-link">{meals.filter(m => m.country === c).length} meals <ArrowRight size={14} /></span>
						</Link>
					))}
				</div>
			</section>
		</>
	);
}
