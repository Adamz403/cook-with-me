import type { Route } from './+types/ingredient';
import { seo } from '@/lib/seo';
import { ingredients, images } from '@/data/ingredients';
import { IngredientDetail } from '@/components/ingredients/ingredient-detail';
export function loader({params}:Route.LoaderArgs){const ingredient=ingredients.find(i=>i.slug===params.slug);if(!ingredient)throw new Response('Ingredient not found',{status:404});return {ingredient};}
export function meta({matches,location,loaderData}:Route.MetaArgs){const i=loaderData?.ingredient;return seo({matches,location},{title:i?`${i.name} Substitutes | Cook With Me`:'Ingredient not found',description:i?`Explore alternatives for ${i.name.toLowerCase()}, with culinary functions, recipe-specific limitations, measurement guidance, and clear verification labels.`:'This ingredient is not in our collection.',image:i?.image||images.hero,jsonLd:i?{'@context':'https://schema.org','@type':'Article',headline:`${i.name} substitutes`,description:i.description,author:{'@type':'Organization',name:'Cook With Me'}}:undefined});}
export default function Ingredient({loaderData}:Route.ComponentProps){return <IngredientDetail key={loaderData.ingredient.slug} ingredient={loaderData.ingredient}/>;}
