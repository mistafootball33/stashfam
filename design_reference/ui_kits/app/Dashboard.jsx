function Dashboard({goals,onGoTo}){
  const DS=window.StashfamDesignSystem_c08b43;
  const {Card,Tabs,Badge,GoalMeter,MoveCard,Button}=DS;
  const [view,setView]=React.useState('Family');
  const [accepted,setAccepted]=React.useState(false);
  const activity=[
    ['arrow-down-left','Paycheck deposited','Checking','+$2,150.00','var(--positive)'],
    ['shopping-cart','Trader Joe’s','Groceries','-$86.40','var(--ink-900)'],
    ['piggy-bank','Auto-move to vacation fund','Goal','-$50.00','var(--ink-900)'],
    ['coins','Maya — allowance','Kids','-$10.00','var(--ink-900)'],
  ];
  return <div>
    <div style={{display:'flex',alignItems:'center',gap:16}}>
      <div style={{flex:1}}>
        <div style={{font:'700 32px var(--font-display)',letterSpacing:'-0.02em'}}>Good morning, Riveras</div>
        <div style={{font:'400 15px var(--font-body)',color:'var(--text-secondary)',marginTop:4}}>Here’s where the fam stands in August.</div>
      </div>
      <Tabs tabs={['Family','Just me']} active={view} onChange={setView}/>
    </div>
    <div style={{marginTop:24}}>
      <MoveCard month="August" headline="Shift $120 to the vacation fund" detail="You’re ahead on groceries — this keeps the trip on schedule for June." amount="$120" accepted={accepted} onAccept={()=>setAccepted(true)} onDismiss={()=>{}}/>
    </div>
    <div style={{display:'grid',grid:'auto/1fr 1fr 1fr',gap:16,marginTop:16}}>
      <Card><div style={{font:'500 13px var(--font-body)',color:'var(--text-secondary)'}}>Family stash</div><div style={{font:'600 28px var(--font-mono)',marginTop:6}}>$12,480.50</div><div style={{font:'500 13px var(--font-mono)',color:'var(--positive)',marginTop:4}}>+$340 this month</div></Card>
      <Card><div style={{font:'500 13px var(--font-body)',color:'var(--text-secondary)'}}>Spent in August</div><div style={{font:'600 28px var(--font-mono)',marginTop:6}}>$2,914</div><div style={{font:'500 13px var(--font-body)',color:'var(--text-muted)',marginTop:4}}>of $3,600 budget</div></Card>
      <Card><div style={{font:'500 13px var(--font-body)',color:'var(--text-secondary)'}}>Kids’ stashes</div><div style={{font:'600 28px var(--font-mono)',marginTop:6}}>$214.00</div><div style={{font:'500 13px var(--font-body)',color:'var(--text-muted)',marginTop:4}}>Maya $142 · Leo $72</div></Card>
    </div>
    <div style={{display:'grid',grid:'auto/3fr 2fr',gap:16,marginTop:16,alignItems:'start'}}>
      <Card>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}><div style={{font:'600 17px var(--font-body)'}}>Family goals</div><Button variant="ghost" size="sm" onClick={()=>onGoTo('Goals')}>See all</Button></div>
        <div style={{display:'flex',flexDirection:'column',gap:18,marginTop:14}}>
          {goals.slice(0,3).map(g=><GoalMeter key={g.label} {...g}/>)}
        </div>
      </Card>
      <Card padding={0}>
        <div style={{font:'600 17px var(--font-body)',padding:'18px 20px 10px'}}>Recent activity</div>
        <div>
          {activity.map(([ic,name,cat,amt,col],i)=><div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'11px 20px',borderTop:'1px solid var(--border-subtle)'}}>
            <span style={{width:34,height:34,borderRadius:'50%',background:'var(--surface-sunken)',display:'inline-flex',alignItems:'center',justifyContent:'center',color:'var(--ink-500)'}}><Icon name={ic} size={17}/></span>
            <span style={{flex:1,minWidth:0}}><span style={{display:'block',font:'500 14px var(--font-body)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{name}</span><span style={{font:'400 12px var(--font-body)',color:'var(--text-muted)'}}>{cat}</span></span>
            <span style={{font:'500 13.5px var(--font-mono)',color:col}}>{amt}</span>
          </div>)}
        </div>
      </Card>
    </div>
  </div>;
}
Object.assign(window,{Dashboard});