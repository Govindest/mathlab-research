import {citation,findProject,projects} from '@/lib/research';
export const dynamic='force-static';
export function generateStaticParams(){return projects.map(({slug})=>({slug:slug+'.bib'}));}
export async function GET(_:Request,{params}:{params:Promise<{slug:string}>}){
 const p=findProject((await params).slug.replace(/\.bib$/,''));
 if(!p)return new Response(null,{status:404});
 return new Response(citation(p),{headers:{'Content-type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="'+p.slug+'.bib"'}});
}
