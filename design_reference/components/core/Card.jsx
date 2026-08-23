import React from 'react';
export function Card({tone='default',padding=20,children,style,...rest}){
  const tones={default:{background:'var(--surface-card)',border:'1px solid var(--border-subtle)',color:'var(--text-body)'},brand:{background:'var(--surface-brand)',border:'1px solid var(--green-900)',color:'var(--text-on-brand)'},sunken:{background:'var(--surface-sunken)',border:'1px solid var(--border-subtle)',color:'var(--text-body)'}};
  return <div style={{borderRadius:'var(--radius-lg)',boxShadow:tone==='sunken'?'none':'var(--shadow-card)',padding,...tones[tone],...style}} {...rest}>{children}</div>;
}