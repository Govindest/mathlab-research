import type { MetadataRoute } from 'next';
import {projects,route,sections,siteUrl} from '@/lib/research';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{
 if(!siteUrl)return [];
 return ['/',...sections.map(([,path])=>path),...projects.map(p=>route(p.slug))].map(path=>({url:siteUrl+path}));
}
