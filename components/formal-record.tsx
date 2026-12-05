import { CodeView } from './code-view';
import { Registration, titleDate } from '@/lib/research';
export function FormalRecord({record:r}:{record:Registration}){
 return <div className="formal-record">
   <p className="eyebrow">Registered {titleDate(r.registeredAt)}</p>
   <p>{r.scope}</p>
   <dl><div><dt>Toolchain</dt><dd>{r.lean}</dd></div><div><dt>Snapshot</dt><dd><code>{r.commit}</code></dd></div>
   <div><dt>Mathlib</dt><dd><code>{r.mathlib}</code></dd></div><div><dt>Permitted axioms</dt><dd>{r.axioms.join(', ')}</dd></div>
   <div><dt>Checkers</dt><dd>{r.kernels.join(', ')}</dd></div></dl>
   <CodeView code={r.code}/>
   <details className="dependencies"><summary>Pinned dependencies</summary><ul>{r.dependencies.map(d=><li key={d.name}>{d.name} <code>{d.revision}</code></li>)}</ul></details>
   <ul className="inline-links"><li><a href={r.registryUrl}>Permanent registry record ↗</a></li><li><a href={r.challenge}>Challenge source ↗</a></li><li><a href={r.solution}>Solution and replay source ↗</a></li><li><a href={r.evidence}>Verification run ↗</a></li></ul>
 </div>;
}
