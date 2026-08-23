import React from 'react';
const pal={primary:{background:'var(--green-800)',color:'var(--text-on-brand)'},accent:{background:'var(--lime-500)',color:'var(--ink-900)'},secondary:{background:'var(--white)',color:'var(--ink-900)',border:'1px solid var(--border-strong)'},ghost:{background:'transparent',color:'var(--text-brand)'},danger:{background:'var(--red-500)',color:'#fff'}};
const hov={primary:'var(--green-900)',accent:'var(--lime-400)',secondary:'var(--surface-sunken)',ghost:'var(--green-50)',danger:'#B93838'};
const sizes={sm:{fontSize:13,padding:'7px 14px'},md:{fontSize:15,padding:'10px 20px'},lg:{fontSize:17,padding:'13px 26px'}};
export function Button({variant='primary',size='md',icon,disabled,children,style,...rest}){
  const [h,setH]=React.useState(false),[p,setP]=React.useState(false);
  const base=pal[variant]||pal.primary;
  return <button disabled={disabled} onMouseEnter={()=>setH(true)} onMouseLeave={()=>{setH(false);setP(false)}} onMouseDown={()=>setP(true)} onMouseUp={()=>setP(false)}
    style={{fontFamily:'var(--font-body)',fontWeight:600,border:'none',borderRadius:'var(--radius-pill)',cursor:disabled?'default':'pointer',display:'inline-flex',alignItems:'center',gap:8,lineHeight:1.2,transition:'background var(--dur-fast) var(--ease-out),transform var(--dur-fast) var(--ease-out)',...base,...sizes[size],...(h&&!disabled?{background:hov[variant]}:{}),...(p&&!disabled?{transform:'translateY(1px)'}:{}),...(disabled?{opacity:.45}:{}),...style}} {...rest}>
    {icon}{children}
  </button>;
}