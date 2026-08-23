import React from 'react';
export function Tabs({tabs,active,onChange,style}){
  return <div role="tablist" style={{display:'inline-flex',gap:4,background:'var(--surface-sunken)',borderRadius:'var(--radius-pill)',padding:4,...style}}>
    {tabs.map(t=><TabBtn key={t} label={t} active={t===active} onClick={()=>onChange&&onChange(t)}/>)}
  </div>;
}
function TabBtn({label,active,onClick}){
  const [h,setH]=React.useState(false);
  return <button role="tab" aria-selected={active} onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
    style={{font:'600 14px var(--font-body)',border:'none',borderRadius:'var(--radius-pill)',padding:'8px 16px',cursor:'pointer',transition:'background var(--dur-fast) var(--ease-out)',background:active?'var(--white)':h?'rgba(255,255,255,.6)':'transparent',color:active?'var(--ink-900)':'var(--ink-500)',boxShadow:active?'var(--shadow-card)':'none'}}>{label}</button>;
}