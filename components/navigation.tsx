'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import Theme from './theme';
import { sections } from '@/lib/research';
export function Mark() {
  return <span className="wordmark"><span className="mark" aria-hidden="true"><span>∑</span></span>MathLab<span className="wordmark-dot">.</span></span>;
}
export default function Navigation() {
  const current=usePathname();
  const [expanded,setExpanded]=useState(false);
  const links=[['Catalogue','/catalogue/'],['Mathematics','/mathematics/'],['Science','/science/'],['Verification','/verification/'],['Publications','/publications/']] as const;
  const active=(path:string)=>current.replace(/\/$/,'')===path.replace(/\/$/,'');
  return <header className="site-header"><div className="shell nav-inner">
    <Link href="/" onClick={()=>setExpanded(false)} aria-label="MathLab home"><Mark/></Link>
    <nav className="desktop-nav" aria-label="Main navigation">{links.map(([title,path])=><Link key={path} href={path} aria-current={active(path)?'page':undefined}>{title}</Link>)}</nav>
    <div className="nav-actions"><Theme/><button type="button" className="icon-button menu-toggle" aria-label={expanded?'Close navigation':'Open navigation'} aria-expanded={expanded} aria-controls="site-menu" onClick={()=>setExpanded(!expanded)}>{expanded?<X size={21}/>:<Menu size={21}/>}</button></div>
  </div>{expanded&&<nav className="site-menu shell" id="site-menu" aria-label="All pages">{sections.map(([title,path])=><Link href={path} key={path} aria-current={active(path)?'page':undefined} onClick={()=>setExpanded(false)}>{title}</Link>)}</nav>}</header>;
}
