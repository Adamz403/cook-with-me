import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
	index('routes/home.tsx'),
 route('cook', 'routes/cook.tsx'),
 route('ingredients', 'routes/ingredients.tsx'),
 route('ingredients/:slug', 'routes/ingredient.tsx'),
 route('meals', 'routes/meals.tsx'),
 route('meals/:slug', 'routes/meal.tsx'),
 route('sweets', 'routes/sweets.tsx'),
 route('guides', 'routes/guides.tsx'),
 route('guides/:slug', 'routes/guide.tsx'),
 route(':page', 'routes/information.tsx'),
	route('sitemap.xml', 'routes/sitemap.xml.ts'),
 route('llms.txt', 'routes/llms.txt.ts'),
	route('robots.txt', 'routes/robots.txt.ts'),
	route('api/health', 'routes/api.health.ts'),
	route('api/*', 'routes/api.$.ts'),
] satisfies RouteConfig;
