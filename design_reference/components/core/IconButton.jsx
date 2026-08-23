import React from 'react';
export function IconButton({label,children,variant='secondary',size=36,disabled,style,...rest}){
  const [h,setH]=React.useState(false);
  const looks={secondary:{background:h?'var(--surface-sunken)':'var(--white)',border:'1px solid var(--border-strong)',color:'var(--ink-700)'},primary:{background:h?'var(--green-900)':'var(--green-800)',border:'none',color:'var(--text-on-brand)'},ghost:{background:h?'var(--green-50)':'transparent',border:'none',color:'var(--ink-500)'}};
  return <button aria-label={label} title={label} disabled={disabled} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
    style={{width:size,height:size,borderRadius:'var(--radius-pill)',display:'inline-flex',alignItems:'center',justifyContent:'center',cursor:disabled?'default':'pointer',transition:'background var(--dur-fast) var(--ease-out)',...looks[variant],...(disabled?{opacity:.45}:{}),...style}} {...rest}>{children}</button>;
}