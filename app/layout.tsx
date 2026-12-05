import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import '@fontsource-variable/newsreader';
import 'katex/dist/katex.min.css';
import './globals.css';
import Navigation, { Mark } from '@/components/navigation';
import { sections, siteUrl } from '@/lib/research';

export const metadata:Metadata={
  title:{default:'MathLab · Mathematical & Scientific Discovery',template:'%s · MathLab'},
  description:'A public catalogue of MathLab research, exact mathematical statements, formal verification and reproducibility evidence.',
  metadataBase:siteUrl?new URL(siteUrl):undefined,
  openGraph:{siteName:'MathLab',type:'website',images:siteUrl?[{url:siteUrl+'/share.png',width:1200,height:630,alt:'MathLab research catalogue'}]:undefined},
  twitter:{card:'summary_large_image',images:siteUrl?[siteUrl+'/share.png']:undefined},
  alternates:{types:{'application/atom+xml':[ {url:'/atom.xml',title:'MathLab Research'} ]}},
  robots:siteUrl?{index:true,follow:true}:{index:false,follow:false},
  icons: [{url:'/mark.png',type:'image/png'}]
};
const initTheme="try{const t=localStorage.getItem('mathlab-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch{}";
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:initTheme}}/></head><body>
    <a className="skip-link" href="#main">Skip to content</a><Navigation/>
    <main id="main">{children}</main>
    <footer className="site-footer"><div className="shell footer-inner"><div><Link href="/" aria-label="MathLab home"><Mark/></Link><p>Mathematical and scientific discovery.<br/>Public results and reproducibility records.</p></div>
    <nav aria-label="Footer navigation"><Link href="/atom.xml">Atom feed</Link>{sections.map(([title,path])=><Link key={path} href={path}>{title}</Link>)}</nav></div>
    <div className="shell footer-bottom"><span>MathLab <span aria-hidden="true">·</span> AI-assisted research</span><a href="https://github.com/Govindest#mathlab-mathematical-discovery">Public GitHub portfolio ↗</a></div></footer>
  </body></html>;
}
