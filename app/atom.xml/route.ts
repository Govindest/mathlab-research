import { formal, projects, route, siteUrl } from '@/lib/research';

export const dynamic = 'force-static';

const escape = (value: string) => value.replace(/[&<>"']/g, c =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;' })[c]!);

export function GET() {
  const events = [
    ...projects.map(p => ({ slug:p.slug, title:p.title, date:p.date, text:p.summary, id:p.slug })),
    ...projects.flatMap(p => p.versions.map(v => ({
      slug:p.slug,title:p.title+' — '+v.label,date:v.date,text:p.summary,id:p.slug+'-release-'+v.label
    }))),
    ...projects.flatMap(p => (p.history??[]).map((h,i) => ({
      slug:p.slug,title:p.title+' — '+h.kind,date:h.date,text:h.note,id:p.slug+'-history-'+i
    }))),
    ...formal.map(r => ({
      slug:r.slug,title:'Palomar registration '+r.id,date:r.registeredAt.slice(0,10),text:r.scope,id:r.id+'-v'+r.version
    }))
  ].sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
  const updated = (events[0]?.date??'2026-12-05')+'T00:00:00Z';
  const origin = siteUrl??'https://github.com/Govindest/mathlab-research';
  const items = events.map(e => {
    const url = siteUrl ? origin+route(e.slug) : origin;
    return `<entry><id>tag:github.com,2026:Govindest/mathlab-research/${escape(e.id)}</id><title>${escape(e.title)}</title><link href="${escape(url)}"/><updated>${e.date}T00:00:00Z</updated><summary>${escape(e.text)}</summary></entry>`;
  }).join('\n');
  return new Response(`<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom"><title>MathLab Research</title><id>tag:github.com,2026:Govindest/mathlab-research</id><updated>${updated}</updated><link href="${escape(origin)}/"/>${siteUrl?`<link rel="self" href="${escape(origin)}/atom.xml"/>`:''}<author><name>MathLab</name></author>\n${items}\n</feed>\n`, {
    headers:{'Content-Type':'application/atom+xml; charset=utf-8'},
  });
}
