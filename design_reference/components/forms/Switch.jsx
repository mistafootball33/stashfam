import React from 'react';
export function Switch({label,checked,onChange,disabled,style}){
  return <label style={{display:'inline-flex',alignItems:'center',gap:10,cursor:disabled?'default':'pointer',font:'400 15px var(--font-body)',color:'var(--ink-900)',opacity:disabled?.45:1,...style}}>
    <span onClick={()=>!disabled&&onChange&&onChange(!checked)} role="switch" aria-checked={checked} style={{width:40,height:24,borderRadius:'var(--radius-pill)',padding:3,boxSizing:'border-box',background:checked?'var(--green-600)':'var(--ink-150)',transition:'background var(--dur-med) var(--ease-out)',display:'inline-block'}}>
      <span style={{display:'block',width:18,height:18,borderRadius:'50%',background:'#fff',boxShadow:'0 1px 2px rgba(28,40,34,.2)',transform:checked?'translateX(16px)':'none',transition:'transform var(--dur-med) var(--ease-spring)'}}></span>
    </span>{label}
  </label>;
}