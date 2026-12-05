import { readFile } from 'node:fs/promises';

const { projects, formal, open } = JSON.parse(await readFile(new URL('../content/manifest.json', import.meta.url)));
const links = [...new Set([
  ...projects.flatMap(p => [...p.sources, ...p.artifacts, ...p.versions].map(x => x.url)),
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
