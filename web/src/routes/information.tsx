import type { Route } from './+types/information';
import { seo } from '@/lib/seo';
import { information } from '@/data/information';
import { images } from '@/data/ingredients';
import { InformationPage } from '@/components/information-page';
export function loader({params}:Route.LoaderArgs){const page=params.page||'';if(!information[page])throw new Response('Page not found',{status:404});return {page};}
export function meta({matches,location,loaderData}:Route.MetaArgs){const item=information[loaderData?.page||''];return seo({matches,location},{title:item?`${item.title} | Cook With Me`:'Page not found',description:item?.intro||'The requested page is not available.',image:images.hero});}
export default function Information({loaderData}:Route.ComponentProps){return <InformationPage page={loaderData.page}/>;}
