'use client';
import { useState } from 'react';
import { Clipboard, Check } from 'lucide-react';
export function CodeView({code}:{code:string}) {
 const [copied,setCopied]=useState(false);
 const [feedback,setFeedback]=useState('');
 async function copy(){
   try{await navigator.clipboard.writeText(code);setCopied(true);setFeedback('Copied');}
   catch{setFeedback('Copy unavailable. Select the text to copy.');}
 }
 return <details className="code-view"><summary>View Lean statement</summary><div className="code-actions"><span>Lean 4</span><button type="button" className="text-link" onClick={copy}>{copied?<Check size={15}/>:<Clipboard size={15}/>}Copy</button></div><pre tabIndex={0}><code>{code}</code></pre><p className="sr-only" role="status">{feedback}</p></details>;
}
