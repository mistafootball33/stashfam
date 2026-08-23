import React from 'react';
export function Radio({label,checked,onChange,disabled,style}){
  return <label style={{display:'inline-flex',alignItems:'center',gap:10,cursor:disabled?'default':'pointer',font:'400 15px var(--font-body)',color:'var(--ink-900)',opacity:disabled?.45:1,...style}}>
    <span onClick={()=>!disabled&&onChange&&onChange(true)} style={{width:20,height:20,borderRadius:'50%',flexShrink:0,display:'inline-flex',alignItems:'center',justifyContent:'center',background:'var(--white)',border:checked?'1.5px solid var(--green-700)':'1.5px solid var(--border-strong)',transition:'border-color var(--dur-fast) var(--ease-out)'}}>
      {checked&&<span style={{width:10,height:10,borderRadius:'50%',background:'var(--green-700)'}}></span>}
    </span>{label}
  </label>;
}