import type { Route } from './+types/guide';
import { seo } from '@/lib/seo';
import { guides } from '@/data/guides';
import { images } from '@/data/ingredients';
import { GuideContent } from '@/components/guides/guide-content';
export function loader({params}:Route.LoaderArgs){const guide=guides.find(g=>g.slug===params.slug);if(!guide)throw new Response('Guide not found',{status:404});return {guide};}
export function meta({matches,location,loaderData}:Route.MetaArgs){const g=loaderData?.guide;return seo({matches,location},{title:g?`${g.title} | Cook With Me`:'Guide not found',description:g?.intro||'This cooking guide is not available.',image:images.guide,type:'article',jsonLd:g?{'@context':'https://schema.org','@type':'Article',headline:g.title,author:{'@type':'Organization',name:'Cook With Me'}}:undefined});}
export default function Guide({loaderData}:Route.ComponentProps){return <GuideContent slug={loaderData.guide.slug}/>;}
