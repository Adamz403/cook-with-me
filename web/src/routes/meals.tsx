import type { Route } from './+types/meals';
import { seo } from '@/lib/seo';
import { mealImages, searchMeals } from '@/data/meals';
import { MealsIndex } from '@/components/meals/meals-index';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Top 95+ Meals (US, Canada & Australia) | Cook With Me',
		description: 'Browse 95+ iconic dishes across the United States, Canada and Australia — each with core ingredients and role-tailored ingredient substitutions, ratios and swap guidance.',
		image: mealImages.poutine,
		jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Top 95+ Meals across US, Canada and Australia' },
	});
}

export function loader({ url }: Route.LoaderArgs) {
	const query = url.searchParams.get('q') || '';
	const country = url.searchParams.get('country') || 'all';
	const category = url.searchParams.get('category') || 'all';
	return { query, country, category, items: searchMeals(query, country, category) };
}

export default function Meals({ loaderData }: Route.ComponentProps) {
	return <MealsIndex {...loaderData} />;
}
