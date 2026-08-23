function KidView(){
  const DS=window.StashfamDesignSystem_c08b43;
  const {Card,Badge,GoalMeter,Button}=DS;
  const [done,setDone]=React.useState([true,false,false]);
  const chores=[['Water the garden','$2'],['Fold the laundry','$3'],['Read for 20 minutes','$1']];
  return <div style={{maxWidth:560}}>
    <div style={{display:'flex',alignItems:'center',gap:14}}>
      <AvatarDot initials="M" color="var(--coral-500)" size={48}/>
      <div style={{flex:1}}>
        <div style={{font:'700 30px var(--font-display)',letterSpacing:'-0.02em'}}>Hey Maya!</div>
        <div style={{font:'400 15px var(--font-body)',color:'var(--text-secondary)'}}>Your stash grew $4 this week.</div>
      </div>
      <Badge tone="kid">Kid view</Badge>
    </div>
    <Card tone="brand" style={{marginTop:20}}>
      <div style={{font:'600 11.5px var(--font-body)',letterSpacing:'.08em',textTransform:'uppercase',color:'var(--lime-400)'}}>My stash</div>
      <div style={{font:'600 40px var(--font-mono)',marginTop:8}}>$142.00</div>
      <div style={{marginTop:18}}><GoalMeter onDark label="New bike" tone="accent" current={90} target={150}/></div>
    </Card>
    <Card style={{marginTop:16}}>
      <div style={{font:'600 17px var(--font-body)'}}>Ways to earn</div>
      <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:12}}>
        {chores.map(([label,amt],i)=><button key={label} onClick={()=>setDone(d=>d.map((v,j)=>j===i?!v:v))}
          style={{display:'flex',alignItems:'center',gap:12,minHeight:48,padding:'0 14px',border:'1px solid var(--border-subtle)',borderRadius:'var(--radius-md)',background:done[i]?'var(--positive-soft)':'var(--white)',cursor:'pointer',font:'500 15px var(--font-body)',color:'var(--ink-900)',transition:'background var(--dur-fast) var(--ease-out)'}}>
          <span style={{width:22,height:22,borderRadius:'50%',border:done[i]?'none':'1.5px solid var(--border-strong)',background:done[i]?'var(--green-600)':'transparent',color:'#fff',display:'inline-flex',alignItems:'center',justifyContent:'center'}}>{done[i]&&<Icon name="check" size={13} strokeWidth={2.5}/>}</span>
          <span style={{flex:1,textAlign:'left',textDecoration:done[i]?'line-through':'none',opacity:done[i]?.6:1}}>{label}</span>
          <span style={{font:'600 14px var(--font-mono)',color:'var(--positive)'}}>{amt}</span>
        </button>)}
      </div>
    </Card>
    <Card style={{marginTop:16,background:'var(--goal-soft)',border:'1px solid var(--amber-500)'}}>
      <div style={{display:'flex',gap:12,alignItems:'flex-start'}}>
        <span style={{color:'#8A5F13'}}><Icon name="lightbulb" size={22}/></span>
        <div>
          <div style={{font:'600 15px var(--font-body)',color:'#8A5F13'}}>Money lesson</div>
          <div style={{font:'400 14px/1.5 var(--font-body)',color:'var(--ink-700)',marginTop:4}}>If you save $5 a week, your bike is 12 weeks away. Skipping one treat gets you there 2 weeks sooner.</div>
        </div>
      </div>
    </Card>
  </div>;
}
Object.assign(window,{KidView});