import React from 'react';
export function Dialog({open,title,onClose,actions,children}){
  if(!open)return null;
  return <div onClick={onClose} style={{position:'fixed',inset:0,background:'rgba(28,40,34,.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100}}>
    <div role="dialog" aria-label={title} onClick={e=>e.stopPropagation()} style={{background:'var(--white)',borderRadius:'var(--radius-xl)',boxShadow:'var(--shadow-overlay)',width:'min(440px,90vw)',padding:28}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:12}}>
        <h3 style={{margin:0,font:'700 22px var(--font-display)',letterSpacing:'-0.02em',color:'var(--ink-900)'}}>{title}</h3>
        <button onClick={onClose} aria-label="Close" style={{border:'none',background:'transparent',cursor:'pointer',fontSize:20,lineHeight:1,color:'var(--ink-500)',padding:2}}>×</button>
      </div>
      <div style={{marginTop:12,font:'400 15px/1.55 var(--font-body)',color:'var(--text-secondary)'}}>{children}</div>
      {actions&&<div style={{marginTop:24,display:'flex',gap:10,justifyContent:'flex-end'}}>{actions}</div>}
    </div>
  </div>;
}