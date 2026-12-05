import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';

const types = new Set(['.html','.js','.json','.xml','.txt','.bib','.css']);
const rules = [
  ['local path', /\/Users\/govindramanan\b|\bresearch-state\//i],
  ['private intake URL', /https?:\/\/submit\.palomar-registry\.org\//i],
  ['secret or private submission field', /["'](?:access_token|api_key|review_token|intake_id|client_secret|deployment_token)["']\s*:/i],
  ['credential pattern', /\b(?:gh[pours]_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{40,}|sk-(?:proj|ant|live)-[A-Za-z0-9_-]{20,}|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----)/]
];
let files = 0;
const matches = [];
async function scan(dir) {
  for (const item of await readdir(dir,{withFileTypes:true})) {
    const path = join(dir,item.name);
    if (item.isDirectory()) await scan(path);
    else if (item.isFile() && types.has(extname(path))) {
      files++;
      const content = await readFile(path,'utf8');
      for (const [kind,pattern] of rules) if (pattern.test(content)) matches.push(kind+' in '+relative('out',path));
    }
  }
}
await scan('out');
for (const match of matches) console.error(match);
console.log('Scanned '+files+' exported text files for private data patterns.');
if (matches.length) process.exitCode = 1;
