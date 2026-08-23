import React from 'react';
export function Checkbox({label,checked,onChange,disabled,style}){
  return <label style={{display:'inline-flex',alignItems:'center',gap:10,cursor:disabled?'default':'pointer',font:'400 15px var(--font-body)',color:'var(--ink-900)',opacity:disabled?.45:1,...style}}>
    <span onClick={()=>!disabled&&onChange&&onChange(!checked)} style={{width:20,height:20,borderRadius:6,flexShrink:0,display:'inline-flex',alignItems:'center',justifyContent:'center',transition:'background var(--dur-fast) var(--ease-out)',background:checked?'var(--green-700)':'var(--white)',border:checked?'1.5px solid var(--green-700)':'1.5px solid var(--border-strong)'}}>
      {checked&&<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6.5L4.7 9 10 3.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </span>{label}
  </label>;
}