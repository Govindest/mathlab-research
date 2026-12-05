import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Binary, Microscope, ShieldCheck } from 'lucide-react';
import { SelectedDiscovery, TextLink } from '@/components/research';
import { findProject, selectedDiscoveries, siteUrl, statistics } from '@/lib/research';

export const metadata: Metadata = { alternates: { canonical: siteUrl ? siteUrl + '/' : undefined } };

export default function Home() {
  return <>
    <section className="home-hero shell">
      <div className="hero-copy"><p className="eyebrow"><span className="small-rule"/>Public research catalogue</p>
      <h1>Mathematical &amp;<br/> scientific <em>discovery.</em></h1>
      <p className="lede">Explore MathLab’s results alongside the exact statements, proofs and computational evidence that support them.</p>
      <div className="hero-actions"><Link className="button primary" href="/catalogue/">Explore the catalogue <ArrowRight size={19}/></Link>
        <Link className="button plain" href="/verification/">Formal verification <ArrowUpRight size={16}/></Link></div></div>
      <figure className="hero-figure"><Image src="/increasing-box.png" alt="A 2-increasing sequence of four points in a three-dimensional lattice box" width={1000} height={790} priority/>
        <figcaption><span>A 2-increasing sequence in a lattice box</span><Link href="/research/gowers-long/" aria-label="Read the Gowers–Long research record"><ArrowUpRight size={17}/></Link></figcaption></figure>
    </section>
    <div className="ledger-strip"><div className="shell ledger-grid">
      <div><span className="numeral">{statistics.projects}</span><span>Public project records</span></div>
      <div><span className="numeral">{statistics.palomar}</span><span>Palomar registrations</span></div>
      <div><span className="numeral">{statistics.programmes}</span><span>Research programmes</span></div>
    </div></div>
    <section className="shell content-section" aria-labelledby="selected-discoveries">
      <div className="headline-row"><h2 id="selected-discoveries">Selected Discoveries</h2><TextLink href="/catalogue/">View complete catalogue</TextLink></div>
      <div className="research-grid">{selectedDiscoveries.map(selection=><SelectedDiscovery
        key={selection.slug} selection={selection} project={findProject(selection.slug)!}
        related={selection.related ? findProject(selection.related) : undefined}
      />)}</div>
    </section>
    <section className="shell content-section programmes"><div className="headline-row"><div><p className="eyebrow">Browse by programme</p><h2>Two research programmes</h2></div></div>
      <div className="programme-grid">
        <Link href="/mathematics/"><Binary/><h3>Mathematical Discovery</h3><p>Extremal combinatorics, arithmetic, group theory and more.</p><ArrowUpRight/></Link>
        <Link href="/science/"><Microscope/><h3>Scientific Discovery</h3><p>Quantum information, sensing, phylogenies and mathematical models.</p><ArrowUpRight/></Link>
        <Link href="/verification/"><ShieldCheck/><h3>Formal Verification</h3><p>Exact Lean statements, pinned dependencies and checker evidence.</p><ArrowUpRight/></Link>
      </div>
    </section>
  </>;
}
