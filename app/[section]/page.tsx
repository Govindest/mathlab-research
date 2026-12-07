import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Methodology from '@/content/methodology.mdx';
import Catalogue from '@/components/catalogue';
import { FormalRecord } from '@/components/formal-record';
import { PublishedDate, ResearchCard, SectionHeader, TextLink } from '@/components/research';
import { findProject, formal, open, projects, route, selectedDiscoveries, siteUrl, statistics } from '@/lib/research';

const pages = {
  proofs: ['Proofs and certificates','Proof Library','Search public results, then inspect the full proofs, certificates and replay instructions.'],
  conjectures: ['Original research questions','Conjecture Index','Source questions and the exact scope covered in the MathLab catalogue.'],
  statistics: ['Catalogue coverage','Research Statistics','Counts from the approved public manifest. Categories can overlap.'],
  catalogue: ['Research index','Complete research catalogue','Search public projects by programme, question, evidence or publication status.'],
  mathematics: ['Research programme','Mathematical Discovery','Proofs, counterexamples and scoped results on mathematical questions.'],
  science: ['Research programme','Scientific Discovery','Mathematical and computational results across scientific disciplines.'],
  verification: ['Proof and evidence','Formal Verification','Inspect the exact registered Lean statements, pinned dependencies and verification records.'],
  publications: ['Public evidence','Publications and External Registrations','Explore released packages, archival records and permanent formal registrations.'],
  'open-research': ['Research questions','Open Research','Unresolved questions linked to public MathLab results and their source problems.'],
  methodology: ['Research practice','Research Methodology','How MathLab develops, checks and documents mathematical and scientific results.'],
  timeline: ['Research history','Discovery Timeline','A dated record of public releases and registry entries.'],
  about: ['About the programme','About MathLab','An independent, AI-assisted mathematical and scientific research programme.'],
  contact: ['Correspondence','Contact','Questions about statements, verification, attribution or reproducibility are welcome.'],
} as const;
type Section = keyof typeof pages;
type Props = {params:Promise<{section:string}>};
const sectionFor=(path:string):Section|undefined=>Object.hasOwn(pages,path)?path as Section:undefined;
export function generateStaticParams(){return Object.keys(pages).map((section)=>({section}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const section=sectionFor((await params).section);if(!section)return {};
 return {title:pages[section][1],description:pages[section][2],alternates:siteUrl?{canonical:siteUrl+'/'+section+'/'}:undefined};
}
function Verification(){
 return <>
 <div className="note"><strong>Verification scope</strong><p>The registry records specific statements at pinned commits. Supporting Lean lemmas, explicit external premises and exact finite computations carry their own evidence status.</p></div>
 <div className="stack">{formal.map(r=><section key={r.id} className="paper"><h2><Link href={route(r.slug)}>{findProject(r.slug)?.title}</Link></h2><FormalRecord record={r}/></section>)}</div>
 <section className="content-section"><h2>Hosted verification and adoption</h2><div className="stack">{projects.flatMap(p=>(p.preflight??[]).map(v=><article key={v.commit} className="paper">
 <h3><Link href={route(p.slug)}>{v.label}</Link></h3><p>{v.names.join(' · ')}</p><p><code>{v.commit}</code></p>
 <p>Hosted Comparator passed with Lean 4.36.0 and the pinned Mathlib project. Public registration is pending in this catalogue.</p>
 <ul className="inline-links"><li><a href={'https://github.com/Govindest/'+p.repo+'/blob/'+v.commit+'/Challenge.lean'}>Exact Lean statement ↗</a></li>
 <li><a href={'https://github.com/Govindest/'+p.repo+'/tree/'+v.commit}>Pinned project and manifest ↗</a></li><li><a href={'https://github.com/Govindest/'+p.repo+'/actions/runs/'+v.run}>Hosted report ↗</a></li></ul>
 </article>))}</div></section>
 <section className="content-section"><h2>Formalization across the portfolio</h2><ul className="line-list">{projects.map(p=><li key={p.slug}><Link href={route(p.slug)+'#verification'}>{p.title}</Link><span className="badge">{p.formal}</span></li>)}</ul></section>
 </>;
}
function Publications(){
 const pending = projects.flatMap(project => {
   const submissions: ReadonlyArray<{ url: string; label: string }> = project.pending ?? [];
   return submissions.map(submission => ({ project, submission }));
 });
 return <>
   <section className="content-section first-section"><h2>Permanent registry entries</h2><ul className="line-list">{formal.map(r=><li key={r.id}><Link href={route(r.slug)}>{findProject(r.slug)?.title}</Link><a href={r.registryUrl}>{r.id} ↗</a></li>)}</ul></section>
   {pending.length > 0 && <section className="content-section"><h2>Public submissions awaiting a decision</h2><ul className="line-list">{pending.map(({ project, submission })=><li key={submission.url}><Link href={route(project.slug)}>{project.title}</Link><a href={submission.url}>{submission.label} ↗</a></li>)}</ul></section>}
   <section className="content-section"><h2>Research packages</h2><ul className="release-list">{projects.map(p=><li key={p.slug}><div><h3><Link href={route(p.slug)}>{p.title}</Link></h3><p>{p.publicationDetail??p.verification}</p></div><div className="release-links">{p.artifacts.filter(a=>['release','doi','pdf'].includes(a.kind)).slice(0,3).map(a=><a key={a.url} href={a.url}>{a.kind==='release'?'Release':a.kind==='pdf'?'PDF':'Zenodo DOI'} ↗</a>)}<a href={'/cite/'+p.slug+'.bib'} download={p.slug+'.bib'}>BibTeX ↓</a></div></li>)}</ul></section>
 </>;
}
function Timeline(){
 const events=[...projects.flatMap(p=>p.versions.length?p.versions.map(v=>({date:v.date,title:p.title,label:v.label+' release',url:v.url,slug:p.slug})):[{date:p.date,title:p.title,label:'Public project',url:p.artifacts[0].url,slug:p.slug}]),
   ...projects.flatMap(p=>(p.history??[]).map(h=>({date:h.date,title:p.title,label:h.kind,url:h.url,slug:p.slug}))),
   ...formal.map(r=>({date:r.registeredAt.slice(0,10),title:findProject(r.slug)!.title,label:'Palomar registration',url:r.registryUrl,slug:r.slug}))].sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title));
 const groups=[...new Set(events.map(e=>e.date.slice(0,7)))];
 return <div className="timeline">{groups.map(month=><section key={month}><h2>{new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01'))}</h2><ol>{events.filter(e=>e.date.startsWith(month)).map(e=><li key={e.slug+':'+e.date+':'+e.label}><PublishedDate value={e.date}/><div><Link href={route(e.slug)}>{e.title}</Link><a href={e.url}>{e.label} ↗</a></div></li>)}</ol></section>)}</div>;
}
function CataloguePage({proofs=false}:{proofs?:boolean}){
 const rows=projects.map(p=>({
  slug:p.slug,title:p.title,significance:p.assessment.significance,independentAI:p.assessment.independentAI,independentHuman:p.assessment.independentHuman,track:p.track,discipline:p.discipline,scope:p.scope,relatedScopes:p.relatedScopes,formal:p.formal,
  publication:formal.some(v=>v.slug===p.slug)?'Registered':p.publication,verification:p.verification,
  proof:proofs ? (p.artifacts.find(a=>a.kind==='certificate')??p.artifacts.find(a=>a.kind==='pdf')??p.artifacts[0]) : undefined,
  source:p.sources[0].label,date:p.date,summary:p.summary,registered:formal.some(v=>v.slug===p.slug),
  search:[p.title,p.discipline,p.track,p.scope,p.verification,p.formal,p.summary,p.statement,p.question,p.assessment.significance,...p.sources.map(s=>s.label)].join(' ')
 }));
 return <><Catalogue rows={rows} selected={selectedDiscoveries.map(p=>p.slug)}/><p><a className="text-link" href="/research-inventory.json" download>Download public inventory (JSON) ↓</a></p></>;
}
function Statistics(){
 const metrics = [
   ['Complete results with provisional originality', statistics.completeOriginalProvisional],
   ['Partial results', statistics.partial],
   ['Exact computational results', statistics.exactComputations],
   ['Projects with complete kernel verification in stated scope', statistics.kernelVerified],
   ['Conditional formalizations', statistics.conditional],
   ['Projects with supporting formal lemmas', statistics.supportingFormalization],
   ['Public Palomar registrations', statistics.palomar],
   ['Projects with documented independent human review', statistics.independentHuman],
   ['Projects with documented independent AI-agent review', statistics.independentAI],
   ['Publicly documented pending external submissions', statistics.publicPending],
 ] as const;
 return <><p>Counts group related statements within one project. Palomar entries and pending submissions are counted by public record. The originality category excludes known results, reproductions and exact computations.</p>
   <dl className="statistics list">{metrics.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
   <Link className="text-link" href="/research-inventory.json">Inspect the public manifest →</Link></>;
}
function PageContent({section}:{section:Section}){
 switch(section){
  case 'catalogue':return <CataloguePage/>;
  case 'proofs':return <CataloguePage proofs/>;
  case 'conjectures':return <div className="stack">{projects.map(p=><article className="paper" key={p.slug}>
    <p className="eyebrow">{p.discipline}</p><h2>{p.sources[0].label}</h2><p>{p.question}</p>
    <ul className="inline-links"><li><a href={p.sources[0].url}>Original source ↗</a></li><li><Link href={route(p.slug)}>{p.title} →</Link></li></ul>
  </article>)}</div>;
  case 'statistics':return <Statistics/>;
  case 'mathematics':case 'science':return <div className="research-grid">{projects.filter(p=>p.track===(section==='mathematics'?'Mathematics':'Science')).map(p=><ResearchCard key={p.slug} project={p}/>)}</div>;
  case 'verification':return <Verification/>;
  case 'publications':return <Publications/>;
  case 'timeline':return <Timeline/>;
  case 'open-research':return <div className="stack">{open.map(q=><article className="paper" key={q.slug}><p className="eyebrow">{q.track} / {q.discipline}</p><h2>{q.title}</h2><p>{q.question}</p><ul className="inline-links"><li><Link href={route(q.related)}>Related result →</Link></li><li><a href={q.url}>Public question ↗</a></li></ul></article>)}</div>;
  case 'methodology':return <div className="prose editorial"><Methodology/></div>;
  case 'about':return <div className="prose editorial"><h2>The programme</h2><p>MathLab is an independent research project directed by Govind Ramanan. It investigates how persistent research workflows, independent reconstruction and exact verification can support mathematical and scientific discovery.</p><p>The catalogue contains public research artifacts grouped by project. Mathematical Discovery includes proofs and counterexamples. Scientific Discovery covers applications in quantum information, phylogeny, astrophysics, information theory, kinetics and sensing.</p><h2>Evidence and attribution</h2><p>The programme discloses major AI contributions on each project. Publication, formal verification, priority and human review are distinct claims. The linked artifacts explain the scope of each result.</p><TextLink href="/methodology/">Read the methodology</TextLink></div>;
  case 'contact':return <div className="prose editorial"><h2>Public contact</h2><p>Govind Ramanan is the MathLab project contact. For technical questions and corrections, use the public issue tracker on the relevant research repository and include the specific statement, version and steps to reproduce.</p><ul><li><a href="https://github.com/Govindest">Govind Ramanan’s public GitHub profile ↗</a></li><li><a href="https://github.com/Govindest/mathlab-research/issues">Website corrections ↗</a></li></ul><TextLink href="/catalogue/">Find a project</TextLink></div>;
 }
}
export default async function Page({params}:Props){
 const section=sectionFor((await params).section);if(!section)notFound();
 const [kicker,title,description]=pages[section];
 return <div className="shell interior"><SectionHeader kicker={kicker} title={title} description={description}/><PageContent section={section}/></div>;
}
