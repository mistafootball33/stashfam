import React from 'react';
export function GoalMeter({label,current=0,target=100,tone='goal',owner,onDark,style}){
  const pct=Math.min(100,Math.round(current/target*100));
  const fills={goal:'var(--amber-500)',kid:'var(--coral-500)',accent:'var(--lime-500)',brand:'var(--green-600)'};
  const fmt=n=>'$'+n.toLocaleString();
  return <div style={{...style}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',gap:12}}>
      <span style={{font:'600 15px var(--font-body)',color:onDark?'var(--text-on-brand)':'var(--ink-900)'}}>{label}{owner&&<span style={{font:'500 12px var(--font-body)',color:onDark?'rgba(244,249,241,.7)':'var(--text-muted)',marginLeft:8}}>{owner}</span>}</span>
      <span style={{font:'500 13px var(--font-mono)',color:onDark?'var(--lime-400)':'var(--text-secondary)'}}>{fmt(current)} / {fmt(target)}</span>
    </div>
    <div style={{marginTop:8,height:10,borderRadius:'var(--radius-pill)',background:onDark?'rgba(255,255,255,.15)':'var(--surface-sunken)',overflow:'hidden'}}>
      <div style={{width:pct+'%',height:'100%',borderRadius:'var(--radius-pill)',background:fills[tone],transition:'width var(--dur-slow) var(--ease-spring)'}}></div>
    </div>
    <div style={{marginTop:6,font:'500 12px var(--font-mono)',color:onDark?'rgba(244,249,241,.7)':'var(--text-muted)'}}>{pct}% there</div>
  </div>;
}