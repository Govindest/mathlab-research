import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { doiMetadataUrl } from './doi-metadata.mjs';

const { projects } = JSON.parse(await readFile(new URL('../content/manifest.json', import.meta.url)));
const catalog = new Map(projects.map(project => [project.slug, project]));
const kinds = ['Release','Formal verification','Registration','Preprint','Archive','External review','Correction','Priority assessment'];
const publicEvidence = z.url().refine(value => {
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
    /^(?:github\.com|arxiv\.org|doi\.org|zenodo\.org|palomar-registry\.org|data\.palomar-registry\.org|lefttosolve\.com|hexagonmath\.org)$/.test(url.hostname) &&
    ![...url.searchParams.keys()].some(key => !['id','version'].includes(key)) &&
    (url.hostname !== 'lefttosolve.com' || /^\/p\//.test(url.pathname));
});
const event = z.strictObject({
  project:z.string().refine(slug => catalog.has(slug),'Unknown public project'),
  kind:z.enum(kinds),
  date:z.iso.date(),
  evidence:publicEvidence
});
async function get(url, headers = {}) {
  const r = await fetch(url,{headers,redirect:'follow',signal:AbortSignal.timeout(20000)});
  if (!r.ok) {
    await r.body?.cancel();
    const lookup = doiMetadataUrl(url);
    if (lookup && r.status === 403) return get(lookup);
    throw new Error('Evidence request failed with HTTP '+r.status);
  }
  return r;
}
async function discoverReleases() {
  const headers = { 'X-GitHub-Api-Version':'2022-11-28', Accept:'application/vnd.github+json' };
  if (process.env.GH_TOKEN) headers.Authorization = 'Bearer '+process.env.GH_TOKEN;
  const groups = await Promise.all(projects.map(async p => {
    const response = await get('https://api.github.com/repos/Govindest/'+p.repo+'/releases?per_page=30',headers);
    const releases = await response.json();
    const recorded = new Set(p.versions.map(v=>v.url));
    return releases.filter(r=>!r.draft&&!r.prerelease&&r.published_at&&!recorded.has(r.html_url))
      .map(r=>event.parse({project:p.slug,kind:'Release',date:r.published_at.slice(0,10),evidence:r.html_url}));
  }));
  return groups.flat();
}
const input = process.argv[2];
const updates = input
  ? z.array(event).parse(JSON.parse(await readFile(input,'utf8')))
  : await discoverReleases();
const unique = new Map(updates.map(u=>[u.project+'|'+u.kind+'|'+u.evidence,u]));
for (const u of unique.values()) {
  // Resolve every candidate without authentication. Failing URLs need manual reconciliation.
  const response = await get(u.evidence);
  await response.body?.cancel();
}
console.log(JSON.stringify({
  status:'review-required',
  updates:[...unique.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.evidence.localeCompare(b.evidence))
},null,2));
