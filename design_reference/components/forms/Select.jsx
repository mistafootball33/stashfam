import React from 'react';
export function Select({label,options=[],value,onChange,style,...rest}){
  const [f,setF]=React.useState(false);
  return <label style={{display:'block',font:'500 13px var(--font-body)',color:'var(--ink-700)',...style}}>
    {label&&<span style={{display:'block',marginBottom:6}}>{label}</span>}
    <span style={{position:'relative',display:'block'}}>
      <select value={value} onChange={onChange} onFocus={()=>setF(true)} onBlur={()=>setF(false)}
        style={{width:'100%',appearance:'none',WebkitAppearance:'none',background:'var(--white)',border:`1.5px solid ${f?'var(--green-600)':'var(--border-strong)'}`,borderRadius:'var(--radius-md)',padding:'11px 36px 11px 14px',font:'400 15px var(--font-body)',color:'var(--ink-900)',outline:'none',boxShadow:f?'var(--focus-ring)':'none',cursor:'pointer'}} {...rest}>
        {options.map(o=><option key={o} value={o}>{o}</option>)}
      </select>
      <span style={{position:'absolute',right:14,top:'50%',transform:'translateY(-50%)',pointerEvents:'none',color:'var(--ink-500)',fontSize:11}}>▾</span>
    </span>
  </label>;
}