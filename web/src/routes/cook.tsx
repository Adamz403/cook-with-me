import type { Route } from './+types/cook';
import { seo } from '@/lib/seo';
import { mealImages } from '@/data/meals';
import { GuidedCook } from '@/components/cook/guided-cook';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Guided Cooking: Find Swaps for Any Dish | Cook With Me',
		description: 'Tell us what you want to cook, what you’re missing, and what’s in your pantry. Get recipe-aware ingredient substitutions tailored to your exact situation.',
		image: mealImages.poutine,
		jsonLd: { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Cook With Me Guided Cooking', applicationCategory: 'FoodApplication', operatingSystem: 'Web' },
	});
}

export default function Cook() {
	return <GuidedCook />;
}
