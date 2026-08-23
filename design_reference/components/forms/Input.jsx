import React from 'react';
export function Input({label,hint,error,prefix,style,inputStyle,...rest}){
  const [f,setF]=React.useState(false);
  return <label style={{display:'block',font:'500 13px var(--font-body)',color:'var(--ink-700)',...style}}>
    {label&&<span style={{display:'block',marginBottom:6}}>{label}</span>}
    <span style={{display:'flex',alignItems:'center',gap:8,background:'var(--white)',border:`1.5px solid ${error?'var(--red-500)':f?'var(--green-600)':'var(--border-strong)'}`,borderRadius:'var(--radius-md)',padding:'0 14px',boxShadow:f?'var(--focus-ring)':'none',transition:'box-shadow var(--dur-fast) var(--ease-out)'}}>
      {prefix&&<span style={{color:'var(--text-muted)',font:'500 15px var(--font-mono)'}}>{prefix}</span>}
      <input onFocus={()=>setF(true)} onBlur={()=>setF(false)} style={{flex:1,border:'none',outline:'none',background:'transparent',font:'400 15px var(--font-body)',color:'var(--ink-900)',padding:'11px 0',...inputStyle}} {...rest}/>
    </span>
    {error?<span style={{display:'block',marginTop:6,color:'var(--red-500)',fontWeight:400}}>{error}</span>:hint?<span style={{display:'block',marginTop:6,color:'var(--text-muted)',fontWeight:400}}>{hint}</span>:null}
  </label>;
}