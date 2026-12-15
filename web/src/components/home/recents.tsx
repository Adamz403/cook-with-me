import { Link } from 'react-router';
import { Bookmark, Clock } from 'lucide-react';
import { useSavedItems } from '@/hooks/use-saved-items';

/**
 * "Pick up where you left off" — shows the visitor's saved items first, then
 * recently viewed ingredients/meals. Renders nothing on the server or for a
 * first-time visitor with no history, so it never shifts the homepage layout
 * for new traffic.
 */
export function Recents() {
	const { ready, recents, saved } = useSavedItems();

	if (!ready || (recents.length === 0 && saved.length === 0)) return null;

	const seen = new Set<string>();
	const merged = [...saved, ...recents].filter((i) => {
		const k = `${i.type}|${i.slug}`;
		if (seen.has(k)) return false;
		seen.add(k);
		return true;
	}).slice(0, 8);

	return (
		<section className="section recents-section">
			<div className="section-heading">
				<div>
					<span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span>
					<h2>Your saved &amp; recent</h2>
					<p>Quick access to the swaps, meals and sweets you’ve been exploring — kept in this browser for next time.</p>
				</div>
			</div>
			<div className="recents-grid">
				{merged.map((i) => {
					const href = i.type === 'meal' ? `/meals/${i.slug}` : `/ingredients/${i.slug}`;
					const isSavedItem = saved.some((s) => s.type === i.type && s.slug === i.slug);
					return (
						<Link to={href} key={`${i.type}-${i.slug}`} className="recent-card">
							{i.image ? (
								<img src={`${i.image}?width=300`} width={300} height={200} alt={i.name} loading="lazy" />
							) : (
								<div className="recent-icon"><Bookmark size={22} /></div>
							)}
							<div className="recent-copy">
								<span className="eyebrow">
									{isSavedItem ? <Bookmark size={11} /> : <Clock size={11} />}
									{' '}{isSavedItem ? 'Saved' : 'Recent'} · {i.type === 'meal' ? 'Meal' : 'Ingredient'}
								</span>
								<h3>{i.name}</h3>
							</div>
						</Link>
					);
				})}
			</div>
		</section>
	);
}
