function Icon({name,size=20,strokeWidth=1.75,style}){
  const ref=React.useRef(null);
  React.useEffect(()=>{
    const L=window.lucide;if(!ref.current||!L)return;
    const pas=name.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join('');
    const def=(L.icons&&(L.icons[pas]||L.icons[name]))||L[pas];
    if(!def)return;
    ref.current.innerHTML='';
    const el=L.createElement(def);
    el.setAttribute('width',size);el.setAttribute('height',size);el.setAttribute('stroke-width',strokeWidth);
    ref.current.appendChild(el);
  },[name,size,strokeWidth]);
  return <span ref={ref} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',width:size,height:size,...style}}></span>;
}
function AvatarDot({initials,color='var(--green-600)',size=30}){
  return <span style={{width:size,height:size,borderRadius:'50%',background:color,color:'#fff',display:'inline-flex',alignItems:'center',justifyContent:'center',font:`600 ${Math.round(size*.38)}px var(--font-body)`,flexShrink:0}}>{initials}</span>;
}
function Shell({nav,onNav,children}){
  const items=[['home','Home'],['target','Goals'],['users','Family'],['book-open','Learn'],['settings','Settings']];
  return <div style={{display:'flex',minHeight:'100vh',background:'var(--surface-page)'}}>
    <aside style={{width:240,flexShrink:0,background:'var(--surface-brand)',color:'var(--text-on-brand)',display:'flex',flexDirection:'column',padding:'24px 14px',boxSizing:'border-box'}}>
      <div style={{font:'700 24px var(--font-display)',letterSpacing:'-0.03em',padding:'0 12px'}}>stashfam</div>
      <nav style={{display:'flex',flexDirection:'column',gap:2,marginTop:28}}>
        {items.map(([ic,label])=><NavItem key={label} icon={ic} label={label} active={nav===label} onClick={()=>onNav(label)}/>)}
      </nav>
      <div style={{flex:1}}></div>
      <div style={{display:'flex',alignItems:'center',gap:8,padding:'12px 12px',borderTop:'1px solid rgba(255,255,255,.12)'}}>
        <AvatarDot initials="SR" color="var(--lime-500)"/><AvatarDot initials="DR" color="var(--amber-500)"/><AvatarDot initials="M" color="var(--coral-500)"/><AvatarDot initials="L" color="var(--sky-500)"/>
        <span style={{flex:1}}></span>
        <span style={{font:'600 10.5px var(--font-body)',letterSpacing:'.06em',textTransform:'uppercase',background:'rgba(255,255,255,.14)',borderRadius:999,padding:'4px 10px'}}>Grove</span>
      </div>
    </aside>
    <main style={{flex:1,padding:'32px 40px',boxSizing:'border-box',maxWidth:960}}>{children}</main>
  </div>;
}
function NavItem({icon,label,active,onClick}){
  const [h,setH]=React.useState(false);
  return <button onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
    style={{display:'flex',alignItems:'center',gap:12,border:'none',cursor:'pointer',textAlign:'left',font:'600 15px var(--font-body)',padding:'10px 12px',borderRadius:'var(--radius-md)',transition:'background var(--dur-fast) var(--ease-out)',background:active?'rgba(255,255,255,.14)':h?'rgba(255,255,255,.07)':'transparent',color:active?'#fff':'rgba(244,249,241,.75)'}}>
    <Icon name={icon} size={20}/>{label}
  </button>;
}
Object.assign(window,{Icon,AvatarDot,Shell});