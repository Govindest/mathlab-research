import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArtifactList, MathBlock, PublishedDate } from '@/components/research';
import { FormalRecord } from '@/components/formal-record';
import { findProject, formal, projects, route, siteUrl } from '@/lib/research';

export function generateStaticParams(){ return projects.map(({slug})=>({slug})); }
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const p=findProject((await params).slug);
 if(!p)return {};
 return {title:p.title,description:p.summary,alternates:siteUrl?{canonical:siteUrl+route(p.slug)}:undefined,
  openGraph:{type:'article',title:p.title,description:p.summary,publishedTime:p.date},
  other:{citation_title:p.title,citation_publication_date:p.date,citation_author:'MathLab',
    ...(p.artifacts.find(a=>a.kind==='pdf') ? {citation_pdf_url:p.artifacts.find(a=>a.kind==='pdf')!.url}: {})}};
}
export default async function Research({params}:Props){
 const p=findProject((await params).slug);if(!p)notFound();
 const registered=formal.filter(r=>r.slug===p.slug);
 const structured={'@context':'https://schema.org','@type':'ScholarlyArticle',headline:p.title,datePublished:p.date,
  description:p.summary,author:{'@type':'Organization',name:'MathLab'},citation:p.sources.map(s=>s.url),
  ...(siteUrl?{url:siteUrl+route(p.slug)}:{})};
 return <article className="shell interior">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>
  <Link className="text-link back" href="/catalogue/"><ArrowLeft size={16}/>Research catalogue</Link>
  <header className="detail-head"><p className="eyebrow">{p.track} / {p.discipline}</p><h1>{p.title}</h1><p className="lede">{p.summary}</p>
  <div className="chip-row"><span className="badge">{p.scope} result</span><span className="badge">{p.verification}</span><span className="badge">Lean: {p.formal.toLowerCase()}</span>{registered.length>0&&<span className="badge accent-badge">Palomar registered</span>}</div></header>
  <div className="detail-layout">
  <div className="prose detail-content">
   <section id="statement"><p className="eyebrow">Research statement</p><h2>Question and result</h2><p>{p.question}</p><p>{p.statement}</p>{p.math&&<MathBlock math={p.math}/>}</section>
   <section id="verification"><h2>Verification and review</h2><p>{p.review}</p><p>{p.humanReview}</p>{p.publicationDetail&&<p>{p.publicationDetail}</p>}
    {registered.map(r=><FormalRecord record={r} key={r.id}/>)}
    {(p.preflight??[]).map(r=><p key={r.commit}><a href={'https://github.com/Govindest/'+p.repo+'/actions/runs/'+r.run}>{r.label} hosted verification ↗</a></p>)}</section>
   <section id="priority"><h2>Antecedents and priority</h2><p>{p.antecedents}</p><p>{p.priority}</p><ul>{p.sources.map(s=><li key={s.url}><a href={s.url}>{s.label} ↗</a></li>)}</ul></section>
   <section id="open"><h2>Open scope</h2><p>{p.open}</p></section>
   <section id="credit"><h2>Contributors and AI disclosure</h2><p>{p.contributor}</p><p>{p.ai}</p></section>
  </div>
  <aside className="detail-sidebar" aria-label="Research artifacts"><h2>Research artifacts</h2><ArtifactList project={p}/>
   <div className="aside-block"><h2>Version history</h2><ul>{p.versions.length?p.versions.map(v=><li key={v.url}><a href={v.url}>{v.label} ↗</a><PublishedDate value={v.date}/></li>):<li><PublishedDate value={p.date}/><span>Public repository</span></li>}</ul></div>
   <a className="button cite-button" href={'/cite/'+p.slug+'.bib'} download={p.slug+'.bib'}>Download BibTeX</a>
  </aside>
 </div></article>;
}
