import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpen, FileCode2, ShieldCheck } from 'lucide-react';
import katex from 'katex';
import { Project, formal, route, selectedDiscoveries, titleDate } from '@/lib/research';

export function SectionHeader({kicker,title,description}:{kicker:string,title:string,description:string}) {
  return <header className="section-head"><p className="eyebrow">{kicker}</p><h1>{title}</h1><p className="lede">{description}</p></header>;
}
export function MathBlock({math}:{math:string}) {
  const html=katex.renderToString(math,{displayMode:true,throwOnError:true,trust:false,output:'htmlAndMathml'});
  return <div className="math-block" dangerouslySetInnerHTML={{__html:html}}/>;
}
export function ResearchCard({project:p}:{project:Project}) {
  const registered=formal.some(f=>f.slug===p.slug);
  return <article className="research-card">
    <div className="card-top"><span className="eyebrow">{p.discipline}</span><span className="badge">{registered?<ShieldCheck size={13}/>:null}{p.verification}</span></div>
    <h2><Link href={route(p.slug)}>{p.title}</Link></h2>
    <p>{p.summary}</p>
    <div className="card-bottom"><span>{p.track} <span aria-hidden="true">·</span> {p.scope} result{registered&&<span> · Palomar registered</span>}</span><Link className="arrow-link" href={route(p.slug)} aria-label={'Read '+p.title}><ArrowRight size={19}/></Link></div>
  </article>;
}
export function SelectedDiscovery({project,selection,related}:{
  project:Project;
  selection:(typeof selectedDiscoveries)[number];
  related?:Project;
}) {
  const proof=project.artifacts.find(artifact=>artifact.label===selection.proofLabel)!;
  const registered=formal.some(record=>record.slug===project.slug);
  return <article className="research-card selected-discovery">
    <div className="card-top"><span className="eyebrow">{project.discipline}</span><span className="badge">{project.verification}</span></div>
    <h3><Link href={route(project.slug)}>{project.title}</Link></h3>
    <p className="selected-statement">{selection.statement}</p>
    <p>{selection.limit}</p>
    <div className="selected-links">
      <Link className="text-link" href={route(project.slug)+'#statement'}>Full theorem <ArrowRight size={16}/></Link>
      <a className="text-link" href={proof.url}>{proof.label} <ArrowUpRight size={16}/></a>
      {related&&<Link className="text-link" href={route(related.slug)}>Half-range extension <ArrowRight size={16}/></Link>}
    </div>
    {registered&&<div className="card-bottom"><Link href={route(project.slug)+'#verification'}>Palomar registration and scope</Link></div>}
  </article>;
}
export function TextLink({href,children}:{href:string,children:React.ReactNode}) {
  return <Link className="text-link" href={href}>{children}<ArrowRight size={17}/></Link>;
}
export function ArtifactList({project}:{project:Project}) {
  return <ul className="artifact-list">{project.artifacts.map(a=><li key={a.url}><a href={a.url}>
    {a.kind==='source'?<FileCode2 size={18}/>:<BookOpen size={18}/>}<span>{a.label}</span><ArrowUpRight size={16}/></a></li>)}</ul>;
}
export function PublishedDate({value}:{value:string}) {
  return <time dateTime={value}>{titleDate(value)}</time>;
}
