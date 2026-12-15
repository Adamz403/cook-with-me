import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { images } from '@/data/ingredients';
import { Hero } from '@/components/home/hero';
import { PopularSwaps } from '@/components/home/popular-swaps';
import { Categories } from '@/components/home/categories';
import { HowItWorks } from '@/components/home/how-it-works';
import { CookingTips } from '@/components/home/cooking-tips';
import { TopMeals } from '@/components/home/top-meals';
import { Recents } from '@/components/home/recents';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Cook With Me | Smart Ingredient Substitutions',description:'Missing an ingredient? Discover practical alternatives, source-supported amounts, recipe-aware advice, and regional measurements for confident cooking.',image:images.hero,jsonLd:[{'@context':'https://schema.org','@type':'WebSite',name:'Cook With Me'},{'@context':'https://schema.org','@type':'Organization',name:'Cook With Me',description:'Practical ingredient substitution guidance for everyday kitchens.'}]});}
export default function Home(){return <main><Hero/><Recents/><PopularSwaps/><TopMeals/><Categories/><HowItWorks/><CookingTips/></main>;}
