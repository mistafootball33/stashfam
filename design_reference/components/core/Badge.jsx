import React from 'react';
const tones={neutral:{background:'var(--surface-sunken)',color:'var(--ink-700)'},positive:{background:'var(--positive-soft)',color:'var(--green-700)'},goal:{background:'var(--goal-soft)',color:'#8A5F13'},kid:{background:'var(--kid-soft)',color:'#A8401F'},info:{background:'var(--info-soft)',color:'#20618F'},danger:{background:'var(--danger-soft)',color:'#A32F2F'},brand:{background:'var(--green-800)',color:'var(--text-on-brand)'}};
export function Badge({tone='neutral',children,style}){
  return <span style={{font:'600 11.5px var(--font-body)',letterSpacing:'.04em',textTransform:'uppercase',padding:'4px 10px',borderRadius:'var(--radius-pill)',display:'inline-flex',alignItems:'center',gap:6,...tones[tone],...style}}>{children}</span>;
}