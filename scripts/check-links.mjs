import { readFile } from 'node:fs/promises';

const { projects, formal, open } = JSON.parse(await readFile(new URL('../content/manifest.json', import.meta.url)));
const links = [...new Set([
  ...projects.flatMap(p => [
    ...[...p.sources,...p.artifacts,...p.versions,...(p.pending??[]),...(p.history??[])].map(x=>x.url),
    ...(p.preflight??[]).flatMap(v=>[
      'https://github.com/Govindest/'+p.repo+'/actions/runs/'+v.run,
      'https://github.com/Govindest/'+p.repo+'/blob/'+v.commit+'/Challenge.lean'
    ]),
  ]),
  ...open.map(q => q.url),
  ...formal.flatMap(r => [r.registryUrl, r.challenge, r.solution, r.evidence])
])].sort();

async function request(url, method) {
  const response = await fetch(url, { method, signal: AbortSignal.timeout(12000) });
  await response.body?.cancel();
  return response.status;
}

const results = [];
let cursor = 0;
const workers = Array.from({ length: 8 }, async () => {
  while (cursor < links.length) {
    const url = links[cursor++];
    try {
      const head = await request(url, 'HEAD');
      const status = head >= 400 ? await request(url, 'GET') : head;
      if (status >= 400 && url.startsWith('https://doi.org/')) {
        const doi = url.slice('https://doi.org/'.length);
        const lookup = doi.startsWith('10.5281/') ? 'https://api.datacite.org/dois/' : 'https://api.crossref.org/works/';
        const metadata = await request(lookup+doi,'GET');
        if (metadata === 200) {
          console.log('Confirmed DOI metadata:',url);
          results.push({url,status:metadata});
          continue;
        }
      }
      results.push({ url, status });
    } catch (error) {
      results.push({ url, status: error.cause?.code ?? error.name });
    }
  }
});
await Promise.all(workers);
const failed = results.filter(r => typeof r.status !== 'number' || r.status >= 400);
for (const { url, status } of failed.sort((a, b) => a.url.localeCompare(b.url))) console.log(status, url);
console.log(`${results.length - failed.length}/${results.length} links responded successfully`);
if (failed.some(r => r.status === 404 || r.status === 410)) process.exitCode = 1;
