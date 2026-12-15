import type { Route } from './+types/ingredients';
import { seo } from '@/lib/seo';
import { images, searchIngredients } from '@/data/ingredients';
import { Finder } from '@/components/ingredients/finder';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Ingredient Finder | Cook With Me',description:'Search everyday ingredients and regional names. Find practical cooking alternatives, source-supported ratios, and clear guidance for your recipe.',image:images.hero,jsonLd:{'@context':'https://schema.org','@type':'CollectionPage',name:'Ingredient finder'}});}
export function loader({url}:Route.LoaderArgs){const query=url.searchParams.get('q')||'';const category=url.searchParams.get('category')||'all';return {query,category,items:searchIngredients(query,category)};}
export default function Ingredients({loaderData}:Route.ComponentProps){return <Finder {...loaderData}/>;}
