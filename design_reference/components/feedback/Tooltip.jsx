import React from 'react';
export function Tooltip({label,children,style}){
  const [show,setShow]=React.useState(false);
  return <span style={{position:'relative',display:'inline-flex',...style}} onMouseEnter={()=>setShow(true)} onMouseLeave={()=>setShow(false)}>
    {children}
    {show&&<span role="tooltip" style={{position:'absolute',bottom:'calc(100% + 8px)',left:'50%',transform:'translateX(-50%)',background:'var(--ink-900)',color:'#fff',font:'500 12.5px var(--font-body)',padding:'6px 10px',borderRadius:'var(--radius-sm)',whiteSpace:'nowrap',boxShadow:'var(--shadow-raised)',zIndex:50}}>{label}</span>}
  </span>;
}