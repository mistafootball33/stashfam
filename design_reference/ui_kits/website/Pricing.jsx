function Pricing(){
  const {Button,Badge,Tabs}=window.StashfamDesignSystem_c08b43;
  const [period,setPeriod]=React.useState('Monthly');
  const yr=period==='Yearly';
  const tiers=[
    {name:'Sprout',m:5,y:4,blurb:'Get the fam started',feats:['Shared family view','2 family goals','1 kid stash','Monthly move'],cta:'Start with Sprout'},
    {name:'Grove',m:12,y:9,pop:true,blurb:'The full family system',feats:['Everything in Sprout','Unlimited goals','Kid views for everyone','Auto-moves & spare change','Money lessons'],cta:'Grow with Grove'},
    {name:'Orchard',m:24,y:19,blurb:'For bigger plans',feats:['Everything in Grove','Investing guidance','Multi-household (co-parents, grandparents)','Priority support'],cta:'Go Orchard'},
  ];
  return <section style={{background:'var(--surface-sunken)'}}>
    <div style={{maxWidth:1120,margin:'0 auto',padding:'80px 24px'}}>
      <h2 style={{font:'700 36px var(--font-display)',letterSpacing:'-0.02em',margin:0,textAlign:'center'}}>Pick your plan</h2>
      <p style={{font:'400 16px var(--font-body)',color:'var(--text-secondary)',textAlign:'center',margin:'10px 0 0'}}>Three tiers. Every one comes with your move of the month.</p>
      <div style={{display:'flex',justifyContent:'center',marginTop:24}}><Tabs tabs={['Monthly','Yearly']} active={period} onChange={setPeriod}/></div>
      <div style={{display:'grid',grid:'auto/1fr 1fr 1fr',gap:20,marginTop:36,alignItems:'stretch'}}>
        {tiers.map(t=><div key={t.name} style={{background:t.pop?'var(--surface-brand)':'var(--white)',color:t.pop?'var(--text-on-brand)':'var(--ink-900)',border:t.pop?'1px solid var(--green-900)':'1px solid var(--border-subtle)',borderRadius:'var(--radius-xl)',boxShadow:t.pop?'var(--shadow-raised)':'var(--shadow-card)',padding:28,display:'flex',flexDirection:'column'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <span style={{font:'700 22px var(--font-display)',letterSpacing:'-0.02em'}}>{t.name}</span>
            {t.pop&&<span style={{font:'600 10.5px var(--font-body)',letterSpacing:'.06em',textTransform:'uppercase',background:'var(--lime-500)',color:'var(--ink-900)',borderRadius:999,padding:'4px 10px'}}>Most popular</span>}
          </div>
          <div style={{font:'400 14px var(--font-body)',color:t.pop?'rgba(244,249,241,.7)':'var(--text-secondary)',marginTop:4}}>{t.blurb}</div>
          <div style={{marginTop:18,display:'flex',alignItems:'baseline',gap:6}}>
            <span style={{font:'600 40px var(--font-mono)'}}>${yr?t.y:t.m}</span>
            <span style={{font:'400 14px var(--font-body)',color:t.pop?'rgba(244,249,241,.7)':'var(--text-muted)'}}>/ month{yr?', billed yearly':''}</span>
          </div>
          <ul style={{listStyle:'none',padding:0,margin:'20px 0 0',display:'flex',flexDirection:'column',gap:10,flex:1}}>
            {t.feats.map(f=><li key={f} style={{display:'flex',gap:10,alignItems:'flex-start',font:'400 14.5px/1.4 var(--font-body)'}}><span style={{color:t.pop?'var(--lime-400)':'var(--positive)',marginTop:1}}><Icon name="check" size={16} strokeWidth={2.25}/></span>{f}</li>)}
          </ul>
          <div style={{marginTop:24}}><Button variant={t.pop?'accent':'secondary'} style={{width:'100%',justifyContent:'center'}}>{t.cta}</Button></div>
        </div>)}
      </div>
    </div>
  </section>;
}
function SiteFooter(){
  const cols=[['Product',['How it works','Pricing','For kids','Security']],['Company',['About','Careers','Press']],['Help',['Support','Community','Contact']]];
  return <footer style={{background:'var(--green-900)',color:'rgba(244,249,241,.75)'}}>
    <div style={{maxWidth:1120,margin:'0 auto',padding:'56px 24px',display:'grid',grid:'auto/2fr 1fr 1fr 1fr',gap:32}}>
      <div>
        <div style={{font:'700 24px var(--font-display)',letterSpacing:'-0.03em',color:'#F4F9F1'}}>stashfam</div>
        <p style={{font:'400 14px/1.5 var(--font-body)',margin:'10px 0 0',maxWidth:260}}>Building wealth isn&rsquo;t something you do alone. It&rsquo;s something you do as a fam.</p>
      </div>
      {cols.map(([h,links])=><div key={h}>
        <div style={{font:'600 12px var(--font-body)',letterSpacing:'.08em',textTransform:'uppercase',color:'rgba(244,249,241,.5)'}}>{h}</div>
        <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:12}}>
          {links.map(l=><a key={l} href="#" onClick={e=>e.preventDefault()} style={{font:'400 14px var(--font-body)',color:'rgba(244,249,241,.75)'}}>{l}</a>)}
        </div>
      </div>)}
    </div>
  </footer>;
}
Object.assign(window,{Pricing,SiteFooter});