import React from 'react';
export function Tag({selected,onRemove,children,onClick,style}){
  const [h,setH]=React.useState(false);
  return <span onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
    style={{font:'500 13px var(--font-body)',padding:'6px 12px',borderRadius:'var(--radius-pill)',display:'inline-flex',alignItems:'center',gap:6,cursor:onClick?'pointer':'default',border:'1px solid',transition:'background var(--dur-fast) var(--ease-out)',...(selected?{background:'var(--green-800)',borderColor:'var(--green-800)',color:'var(--text-on-brand)'}:{background:h?'var(--surface-sunken)':'var(--white)',borderColor:'var(--border-strong)',color:'var(--ink-700)'}),...style}}>
    {children}{onRemove&&<span onClick={e=>{e.stopPropagation();onRemove()}} style={{cursor:'pointer',opacity:.7,fontSize:14,lineHeight:1}}>×</span>}
  </span>;
}