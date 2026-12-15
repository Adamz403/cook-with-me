import type { Route } from './+types/sweets';
import { seo } from '@/lib/seo';
import { mealImages, searchMeals } from '@/data/meals';
import { MealsIndex } from '@/components/meals/meals-index';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Sweets & Desserts Substitutions | Cook With Me',
		description: 'Cakes, cookies, pies, puddings and pastries across the US, Canada and Australia — each with core ingredients and role-tailored substitutions, ratios and clear guidance.',
		image: mealImages.pavlova,
		jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Sweets & desserts substitutions' },
	});
}

export function loader({ url }: Route.LoaderArgs) {
	const query = url.searchParams.get('q') || '';
	const country = url.searchParams.get('country') || 'all';
	return { query, country, category: 'Desserts & sweets', items: searchMeals(query, country, 'Desserts & sweets'), variant: 'sweets' as const };
}

export default function Sweets({ loaderData }: Route.ComponentProps) {
	return <MealsIndex {...loaderData} />;
}
