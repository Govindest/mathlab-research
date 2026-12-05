import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { z } from 'zod';

const path = (name) => new URL('../content/' + name, import.meta.url);
const read = async (name) => JSON.parse(await readFile(path(name), 'utf8'));
const sha = z.string().regex(/^[0-9a-f]{40}$/);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const isoDay = z.iso.date();
const text = z.string().min(1).max(16000);
const url = z.string().url().refine((input) => {
  const u = new URL(input);
  return u.protocol === 'https:' && !u.username && !u.password && !u.port &&
    !/token|secret|signature|signed|credential|api_key/i.test([...u.searchParams.keys()].join(' ')) &&
    !['submit.palomar-registry.org', 'localhost'].includes(u.hostname);
}, 'Expected a public HTTPS URL');
const source = z.strictObject({ label: text, url });
const asset = source.extend({ kind: z.enum(['source','release','pdf','certificate','doi','external']) });
const version = source.extend({ date: isoDay });
const history = z.strictObject({
  kind:z.enum(['Correction','Scope update','Priority assessment','External review']),
  date:isoDay,note:text,url
});
const assessment = z.strictObject({
  significance:text,
  priority:z.enum(['provisional','known','reproduction','unassessed']),
  independentAI:z.boolean(),independentHuman:z.boolean(),humanReviewEvidence:source.optional()
}).refine(v=>!v.independentHuman||v.humanReviewEvidence, 'Human review requires public evidence');
const preflight = z.strictObject({label:text,commit:sha,config:text,run:z.string().regex(/^\d+$/),names:z.array(text).min(1)});
const scope = z.enum(['Complete','Partial','Conditional','Candidate','Reproduction','Known result']);
const project = z.strictObject({
  slug,title:text,track:z.enum(['Mathematics','Science']),discipline:text,
  scope,relatedScopes:z.array(scope).optional(),
  formal:z.enum(['Complete','Conditional','Partial','Pending','None']),
  publication:z.enum(['Published','Submitted','Public research note']),
  verification:z.enum(['Kernel checked','Written proof','Exact computation']),
  question:text,statement:text,math:text.nullable(),summary:text,antecedents:text,priority:text,
  review:text,humanReview:text,open:text,contributor:text,ai:text,date:isoDay,
  sources:z.array(source).min(1),artifacts:z.array(asset).min(1),versions:z.array(version),
  repo:slug,registry:z.array(text).optional(),
  preflight:z.array(preflight).optional(),publicationDetail:text.optional(),
  assessment,history:z.array(history).optional(),pending:z.array(source).optional()
});
const config = z.strictObject({
  schema:z.literal(1), projects:z.array(project).min(1),
  selectedDiscoveries:z.array(z.strictObject({
    slug,proofLabel:text,statement:text,limit:text,related:slug.optional()
  })).min(1),
  open:z.array(z.strictObject({slug,title:text,track:z.enum(['Mathematics','Science']),
    discipline:text,question:text,url,related:slug}))
});
const approval = z.strictObject({
  slug,id:z.string().regex(/^PALOMAR-\d{4}-\d{2}-\d{2}-\d{6}$/),
  version:z.number().int().positive(),commit:sha
});
const formalRecord = z.strictObject({
  ...approval.shape, registryUrl:url, registeredAt:text, lean:text, mathlib:text,
  axioms:z.array(text), kernels:z.array(text), dependencies:z.array(z.strictObject({name:text,revision:text})),
  names:z.array(text).min(1), challenge:url, solution:url, evidence:url,
  code:text, scope:text
});
const {projects,open,selectedDiscoveries} = config.parse(await read('catalogue.json'));
const {entries} = z.strictObject({entries:z.array(approval)}).parse(await read('registrations.json'));
const bySlug = new Map(projects.map((p) => [p.slug,p]));
const keys = new Set();
if (bySlug.size !== projects.length || new Set(open.map(q=>q.slug)).size !== open.length) {
  throw new Error('Duplicate project or open record');
}
const selections = new Set();
for (const selection of selectedDiscoveries) {
  const p = bySlug.get(selection.slug);
  if (!p || selections.has(selection.slug)) throw new Error('Unknown or duplicate selection: '+selection.slug);
  selections.add(selection.slug);
  if (selection.related && (!bySlug.has(selection.related) || selection.related === selection.slug))
    throw new Error('Invalid related selection: '+selection.related);
  if (p.artifacts.filter(a=>a.label===selection.proofLabel && ['source','pdf','certificate'].includes(a.kind)).length !== 1)
    throw new Error('Selection requires a unique proof artifact: '+selection.slug);
}
for (const q of open) if (!bySlug.has(q.related)) throw new Error('Unknown related project: ' + q.related);
for (const p of projects) for (const a of p.registry ?? []) {
  if (!entries.some((e) => e.id === a && e.slug === p.slug)) throw new Error('Unapproved registry identity: ' + a);
}

async function fetchText(input) {
  // All network inputs below are constructed from validated IDs and known hosts.
  const response = await fetch(input, { redirect:'error', signal:AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error(response.status + ' ' + input);
  return response.text();
}
async function fetchRecord(e) {
  const owner = bySlug.get(e.slug);
  if (!owner) throw new Error('Unapproved project: ' + e.slug);
  const url = 'https://data.palomar-registry.org/entries/'+e.id+'-v'+e.version+'.json';
  const registry = JSON.parse(await fetchText(url));
  if (registry.id!==e.id || registry.version!==e.version || registry.status!=='registered' ||
      registry.source.commit!==e.commit || registry.source.repository!=='Govindest/'+owner.repo) {
    throw new Error('Public registry does not match approval: ' + e.id);
  }
  const f = registry.formalization;
  const file = (p) => {
    const projectPath = registry.source.project_path;
    const name = projectPath && !p.startsWith(projectPath+'/') ? projectPath+'/'+p : p;
    if (!/^(?:[\w.-]+\/)*[\w.-]+\.lean$/.test(name) || name.split('/').includes('..'))
      throw new Error('Unexpected Lean path: '+name);
    return name;
  };
  const challengePath = file(f.challenge_path);
  const solutionPath = file(f.solution_path);
  const prefix = 'https://github.com/Govindest/'+owner.repo+'/blob/'+e.commit+'/';
  const source = await fetchText('https://raw.githubusercontent.com/Govindest/'+owner.repo+'/'+e.commit+'/'+challengePath);
  const proofHash = registry.verification.challenge_sha256;
  if (proofHash && createHash('sha256').update(source).digest('hex') !== proofHash)
    throw new Error('Challenge checksum mismatch: '+e.id);
  // Display verbatim scope-bearing declarations from the public Challenge.
  const blocks = source.split(/\n(?=(?:theorem|lemma) )/).slice(1);
  const code = blocks.filter((block) => {
    const name = block.match(/^(?:theorem|lemma)\s+(\S+)/)?.[1];
    return f.theorem_names.some((target) => target===name || target.endsWith('.'+name));
  }).map((b) => b.split(/:=\s*(?:by|sorry)/)[0].trim()).join('\n\n');
  if (!code) throw new Error('Could not find exact declaration: '+e.id);
  const deps = (f.project_dependencies ?? []).filter((v) => v.name && v.revision)
    .map(({name,revision}) => ({name,revision}));
  return formalRecord.parse({...e,
    registryUrl:'https://palomar-registry.org/entry.html?id='+e.id+'&version='+e.version,
    registeredAt:registry.registered_at ?? registry.first_registered_on,
    lean:f.lean_toolchain, mathlib:deps.find(d=>d.name==='mathlib')?.revision ?? 'See the pinned project',
    axioms:f.permitted_axioms, kernels:['Lean',...registry.verification.kernels.map(k=>k.name)],
    dependencies:deps, names:f.theorem_names, challenge:prefix+challengePath,solution:prefix+solutionPath,
    evidence:'https://github.com/'+registry.verification.repository+'/actions/runs/'+registry.verification.run_id,
    code, scope:registry.abstract
  });
}

const network = process.argv.includes('--refresh');
const check = process.argv.includes('--check');
const formal = network ? await Promise.all(entries.map(fetchRecord)) : z.array(formalRecord).parse(await read('registry.snapshot.json'));
for (const r of formal) {
  const e = entries.find((x)=>x.slug===r.slug && x.id===r.id && x.version===r.version && x.commit===r.commit);
  if (!e || keys.has(r.id+':'+r.version)) throw new Error('Unapproved or duplicate registry record');
  keys.add(r.id+':'+r.version);
}
if (formal.length !== entries.length) throw new Error('Approved registry record missing');
if (network) await writeFile(path('registry.snapshot.json'),JSON.stringify(formal,null,2)+'\n');
const count = (test) => projects.filter(test).length;
const statistics = {
  projects: projects.length,
  programmes: new Set(projects.map(p=>p.track)).size,
  completeOriginalProvisional: count(p=>p.scope==='Complete' && p.assessment.priority==='provisional' && p.verification!=='Exact computation'),
  partial: count(p=>p.scope==='Partial'),
  exactComputations: count(p=>p.verification==='Exact computation'),
  kernelVerified: count(p=>p.formal==='Complete' && p.verification==='Kernel checked'),
  conditional: count(p=>p.formal==='Conditional'),
  supportingFormalization: count(p=>p.formal==='Partial'),
  palomar: formal.length,
  independentHuman: count(p=>p.assessment.independentHuman),
  independentAI: count(p=>p.assessment.independentAI),
  publicPending: projects.reduce((total,p)=>total+(p.pending?.length??0),0),
};
const manifest = JSON.stringify({schema:1,projects,open,formal,statistics,selectedDiscoveries},null,2)+'\n';
if (check) {
  if (await readFile(path('manifest.json'),'utf8')!==manifest) throw new Error('Run npm run sync and commit the result');
} else await writeFile(path('manifest.json'),manifest);
console.log('Validated '+projects.length+' public project records and '+formal.length+' registry records.');
