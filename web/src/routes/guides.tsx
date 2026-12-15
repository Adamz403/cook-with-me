import type { Route } from './+types/guides';
import { seo } from '@/lib/seo';
import { images } from '@/data/ingredients';
import { GuideContent } from '@/components/guides/guide-content';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Cooking Guides | Cook With Me',description:'Learn how ingredient functions, flour types, plant-based milks, and regional measurements shape better cooking substitutions in your everyday kitchen.',image:images.guide,jsonLd:{'@context':'https://schema.org','@type':'CollectionPage',name:'Cooking guides'}});}
export default function Guides(){return <GuideContent/>;}
