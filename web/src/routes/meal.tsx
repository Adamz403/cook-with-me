import type { Route } from './+types/meal';
import { seo } from '@/lib/seo';
import { meals, countryLabels } from '@/data/meals';
import { MealDetail } from '@/components/meals/meal-detail';

export function loader({ params }: Route.LoaderArgs) {
	const meal = meals.find(m => m.slug === params.slug);
	if (!meal) throw new Response('Meal not found', { status: 404 });
	return { meal };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	const m = loaderData?.meal;
	return seo({ matches, location }, {
		title: m ? `${m.name} Ingredient Substitutions | Cook With Me` : 'Meal not found',
		description: m ? `Core ingredients and role-tailored substitutions for ${m.name} (${countryLabels[m.country]}), with conversion ratios and clear guidance on when each swap works or fails.` : 'This meal is not in our collection.',
		image: m?.image,
		type: 'article',
		jsonLd: m ? {
			'@context': 'https://schema.org',
			'@type': 'Recipe',
			name: m.name,
			description: m.description,
			recipeYield: m.serves,
			totalTime: m.time,
			recipeIngredient: m.coreIngredients.map(c => c.name),
		} : undefined,
	});
}

export default function Meal({ loaderData }: Route.ComponentProps) {
	return <MealDetail key={loaderData.meal.slug} meal={loaderData.meal} />;
}
