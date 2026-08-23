import React from 'react';
export function Toast({tone='positive',title,children,onClose,style}){
  const bar={positive:'var(--positive)',info:'var(--info)',danger:'var(--danger)',goal:'var(--goal)'};
  return <div role="status" style={{display:'flex',gap:12,alignItems:'flex-start',background:'var(--white)',border:'1px solid var(--border-subtle)',borderRadius:'var(--radius-lg)',boxShadow:'var(--shadow-raised)',padding:'14px 16px',maxWidth:380,...style}}>
    <span style={{width:8,alignSelf:'stretch',borderRadius:4,background:bar[tone],flexShrink:0}}></span>
    <div style={{flex:1}}>
      {title&&<div style={{font:'600 15px var(--font-body)',color:'var(--ink-900)'}}>{title}</div>}
      <div style={{font:'400 14px/1.45 var(--font-body)',color:'var(--text-secondary)',marginTop:title?2:0}}>{children}</div>
    </div>
    {onClose&&<button onClick={onClose} aria-label="Dismiss" style={{border:'none',background:'transparent',cursor:'pointer',fontSize:16,color:'var(--ink-300)',padding:0}}>×</button>}
  </div>;
}