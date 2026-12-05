'use client';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
export default function Theme() {
  const [dark,setDark] = useState(false);
  useEffect(() => {
    const prefers = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      const stored = document.documentElement.dataset.theme;
      setDark(stored ? stored === 'dark' : prefers.matches);
    };
    sync();
    prefers.addEventListener('change',sync);
    return () => prefers.removeEventListener('change',sync);
  },[]);
  function toggle() {
    const next = !dark;
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try { localStorage.setItem('mathlab-theme',next ? 'dark' : 'light'); } catch {}
    setDark(next);
  }
  return <button type="button" className="icon-button" aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={toggle} title={dark ? 'Use light mode' : 'Use dark mode'}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>;
}
