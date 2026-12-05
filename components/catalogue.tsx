'use client';
import { CircleX, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

type Row = { significance:string;independentAI:boolean;independentHuman:boolean;proof?:{label:string;url:string};slug:string;title:string;track:string;discipline:string;scope:string;formal:string;
  relatedScopes?:string[];publication:string;verification:string;source:string;date:string;summary:string;registered:boolean;search:string };
const fields = [
  ['track','Programme'],['discipline','Discipline'],['scope','Result scope'],
  ['verification','Evidence'],['publication','Publication'],['formal','Lean status'],['source','Original source']
] as const;
type Key = (typeof fields)[number][0] | 'q' | 'after' | 'before';
type Filters = Partial<Record<Key,string>>;
const keys:Key[] = ['q',...fields.map(([k])=>k),'after','before'];
const orders = {
  significance:'Featured significance',
  date:'Publication date (newest first)',
  verification:'Verification strength',
  discipline:'Discipline (A–Z)'
};
type Sort = keyof typeof orders;
const isSort = (value:string|null):value is Sort => value !== null && Object.hasOwn(orders,value);
const evidenceOrder = ['Kernel checked','Exact computation','Written proof'];
const byTitle = (a:Row,b:Row)=>a.title.localeCompare(b.title);
const byDate = (a:Row,b:Row)=>b.date.localeCompare(a.date)||byTitle(a,b);
const norm=(s:string)=>s.normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase();
export default function Catalogue({rows,selected}:{rows:Row[];selected:string[]}) {
  const [filters,setFilters] = useState<Filters>({});
  const [sort,setSort] = useState<Sort>('significance');
  const [show,setShow] = useState(false);
  useEffect(()=>{
    function read(){
      const search=new URLSearchParams(location.search);
      const state:Filters={};
      for(const key of keys){const value=search.get(key);if(value)state[key]=value;}
      setFilters(state);
      const order=search.get('sort');
      setSort(isSort(order)?order:'significance');
      if(keys.some(k=>k!=='q'&&state[k]))setShow(true);
    }
    read();
    window.addEventListener('popstate',read);
    return ()=>window.removeEventListener('popstate',read);
  },[]);
  const values=useMemo(()=>Object.fromEntries(fields.map(([key])=>[key,Array.from(new Set(rows.flatMap(r=>key==='scope'?[r.scope,...(r.relatedScopes??[])]:[r[key]]))).sort((a,b)=>a.localeCompare(b))])),[rows]);
  function update(change:Filters,order=sort){
    const next={...filters,...change};
    setFilters(next);
    setSort(order);
    const query=new URLSearchParams();
    for(const key of keys){const value=next[key];if(value)query.set(key,value);}
    if(order!=='significance')query.set('sort',order);
    const suffix=query.toString();
    window.history.replaceState(null,'',location.pathname+(suffix?'?'+suffix:''));
  }
  function clear(){update(Object.fromEntries(keys.map(key=>[key,''])));}
  const tokens=norm(filters.q??'').trim().split(/\s+/).filter(Boolean);
  const results=rows.filter(r=>{
    if(!tokens.every(term=>norm(r.search).includes(term)))return false;
    if(!fields.every(([key])=>!filters[key]||r[key]===filters[key]||(key==='scope'&&r.relatedScopes?.includes(filters[key]??''))))return false;
    return (!filters.after||r.date>=filters.after)&&(!filters.before||r.date<=filters.before);
  }).sort((a,b)=>{
    if(sort==='date')return byDate(a,b);
    if(sort==='discipline')return a.discipline.localeCompare(b.discipline)||byTitle(a,b);
    if(sort==='verification')return evidenceOrder.indexOf(a.verification)-evidenceOrder.indexOf(b.verification)||
      Number(b.independentHuman)-Number(a.independentHuman)||Number(b.independentAI)-Number(a.independentAI)||byTitle(a,b);
    const position = (r:Row)=>selected.includes(r.slug)?selected.indexOf(r.slug):selected.length;
    return position(a)-position(b)||byTitle(a,b);
  });
  const count=keys.filter(key=>key!=='q'&&filters[key]).length;
  return <>
    <div className="catalogue-controls">
      <label className="search-field"><Search size={20}/><span className="sr-only">Search research</span><input type="search" value={filters.q??''} onChange={e=>update({q:e.target.value})} placeholder="Search projects, questions or disciplines"/></label>
      <button type="button" className="button filter-toggle" aria-expanded={show} aria-controls="catalogue-filters" onClick={()=>setShow(!show)}><SlidersHorizontal size={17}/>Filters{count>0?' ('+count+')':''}</button>
    </div>
    <div className="catalogue-sort">
      <label htmlFor="research-order">Sort by</label>
      <select id="research-order" value={sort} onChange={e=>{
        const order=e.target.value;
        if(isSort(order))update({},order);
      }}>
        {Object.entries(orders).map(([value,label])=><option key={value} value={value}>{label}</option>)}
      </select>
    </div>
    {show&&<div className="filters" id="catalogue-filters">
      {fields.map(([key,label])=><label key={key}>{label}
        <select value={filters[key]??''} onChange={e=>update({[key]:e.target.value})}>
          <option value="">All</option>{values[key].map(value=><option key={value}>{value}</option>)}
        </select></label>)}
        <label>Published from<input type="date" value={filters.after??''} onChange={e=>update({after:e.target.value})}/></label>
        <label>Published through<input type="date" value={filters.before??''} onChange={e=>update({before:e.target.value})}/></label>
    </div>}
    <div className="result-line"><p aria-live="polite">{results.length} of {rows.length} project records</p>{keys.some(key=>filters[key])&&<button className="text-link" type="button" onClick={clear}><CircleX size={15}/>Clear filters</button>}</div>
    {results.length===0?<p className="empty-state">No records match these filters.</p>:<ul className="catalogue-results">
      {results.map(r=><li key={r.slug}><div className="row-meta"><span className="eyebrow">{r.discipline}</span><time dateTime={r.date}>{r.date}</time></div>
        <h2><Link href={'/research/'+r.slug+'/'}>{r.title} <span aria-hidden="true">↗</span></Link></h2><p>{sort==='significance'?r.significance:r.summary}</p>{r.proof&&<a className="text-link" href={r.proof.url}>{r.proof.label} ↗</a>}
        <div className="chip-row"><span className="badge">{r.track}</span><span className="badge">{r.scope}</span><span className="badge">{r.verification}</span>{r.registered&&<span className="badge accent-badge">Palomar registered</span>}</div>
      </li>)}
    </ul>}
  </>;
}
