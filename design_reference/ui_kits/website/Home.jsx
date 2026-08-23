function SiteNav(){
  const {Button}=window.StashfamDesignSystem_c08b43;
  const links=['How it works','Pricing','For kids','Learn'];
  return <header style={{display:'flex',alignItems:'center',gap:28,maxWidth:1120,margin:'0 auto',padding:'20px 24px'}}>
    <span style={{font:'700 26px var(--font-display)',letterSpacing:'-0.03em',color:'var(--green-800)'}}>stashfam</span>
    <nav style={{display:'flex',gap:22,flex:1}}>
      {links.map(l=><a key={l} href="#" onClick={e=>e.preventDefault()} style={{font:'500 15px var(--font-body)'}}>{l}</a>)}
    </nav>
    <a href="#" onClick={e=>e.preventDefault()} style={{font:'600 15px var(--font-body)'}}>Log in</a>
    <Button>Start your fam</Button>
  </header>;
}
function Hero(){
  const {Button,GoalMeter,Card}=window.StashfamDesignSystem_c08b43;
  return <section style={{background:'var(--surface-brand)',color:'var(--text-on-brand)'}}>
    <div style={{maxWidth:1120,margin:'0 auto',padding:'80px 24px 88px',display:'grid',grid:'auto/7fr 5fr',gap:48,alignItems:'center'}}>
      <div>
        <div style={{font:'600 11.5px var(--font-body)',letterSpacing:'.08em',textTransform:'uppercase',color:'var(--lime-400)'}}>Family money, together</div>
        <h1 style={{font:'800 clamp(40px,5vw,60px)/1.08 var(--font-display)',letterSpacing:'-0.025em',margin:'14px 0 0'}}>Money&rsquo;s better as a team sport.</h1>
        <p style={{font:'400 18px/1.55 var(--font-body)',color:'rgba(244,249,241,.78)',margin:'18px 0 0',maxWidth:480}}>One shared picture of your family&rsquo;s money, one smart move a month, and kids who grow up knowing what to do with a dollar.</p>
        <div style={{display:'flex',gap:12,marginTop:28}}>
          <Button variant="accent" size="lg">Start your fam</Button>
          <Button variant="ghost" size="lg" style={{color:'rgba(244,249,241,.85)'}}>See how it works</Button>
        </div>
      </div>
      <Card style={{boxShadow:'var(--shadow-overlay)'}}>
        <div style={{font:'600 11.5px var(--font-body)',letterSpacing:'.08em',textTransform:'uppercase',color:'var(--text-muted)'}}>Your move &middot; August</div>
        <div style={{font:'700 21px/1.25 var(--font-display)',letterSpacing:'-0.02em',color:'var(--ink-900)',marginTop:8}}>Shift $120 to the vacation fund</div>
        <div style={{marginTop:20,display:'flex',flexDirection:'column',gap:16}}>
          <GoalMeter label="Summer vacation" current={1240} target={2000}/>
          <GoalMeter label="New bike" owner="Maya" tone="kid" current={90} target={150}/>
        </div>
      </Card>
    </div>
  </section>;
}
function Features(){
  const items=[
    ['compass','Your move, every month','The automation engine watches the whole picture and hands you one concrete next step. Not a dashboard to decode — a move to make.'],
    ['users','One family, one picture','Shared accounts with parent-level clarity. Everyone rows in the same direction, from allowance to emergency fund.'],
    ['sprout','Kids get their own view','Age-appropriate stashes, goals, and lessons. Their first real money habits, built inside the family — not on their own.'],
  ];
  return <section style={{maxWidth:1120,margin:'0 auto',padding:'80px 24px'}}>
    <h2 style={{font:'700 36px var(--font-display)',letterSpacing:'-0.02em',margin:0,textAlign:'center'}}>Built for the whole fam</h2>
    <div style={{display:'grid',grid:'auto/1fr 1fr 1fr',gap:20,marginTop:40}}>
      {items.map(([ic,t,d])=><div key={t} style={{background:'var(--white)',border:'1px solid var(--border-subtle)',borderRadius:'var(--radius-lg)',boxShadow:'var(--shadow-card)',padding:28}}>
        <span style={{width:44,height:44,borderRadius:'50%',background:'var(--green-50)',color:'var(--green-700)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}><Icon name={ic} size={22}/></span>
        <div style={{font:'700 19px var(--font-display)',letterSpacing:'-0.015em',marginTop:16}}>{t}</div>
        <p style={{font:'400 15px/1.55 var(--font-body)',color:'var(--text-secondary)',margin:'8px 0 0'}}>{d}</p>
      </div>)}
    </div>
  </section>;
}
Object.assign(window,{SiteNav,Hero,Features});