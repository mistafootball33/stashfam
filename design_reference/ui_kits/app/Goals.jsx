function Goals({goals,onAdd}){
  const DS=window.StashfamDesignSystem_c08b43;
  const {Card,Button,Badge,GoalMeter,Dialog,Input,Select}=DS;
  const [open,setOpen]=React.useState(false);
  const [name,setName]=React.useState('');
  const [amt,setAmt]=React.useState('');
  const [who,setWho]=React.useState('The fam');
  const submit=()=>{
    if(!name||!amt)return;
    onAdd({label:name,current:0,target:parseInt(amt,10)||100,tone:who==='The fam'?'goal':'kid',owner:who==='The fam'?undefined:who});
    setOpen(false);setName('');setAmt('');
  };
  return <div>
    <div style={{display:'flex',alignItems:'center',gap:16}}>
      <div style={{flex:1}}>
        <div style={{font:'700 32px var(--font-display)',letterSpacing:'-0.02em'}}>Goals</div>
        <div style={{font:'400 15px var(--font-body)',color:'var(--text-secondary)',marginTop:4}}>Every goal is a team effort. Kids see theirs too.</div>
      </div>
      <Button icon={<Icon name="plus" size={18}/>} onClick={()=>setOpen(true)}>New goal</Button>
    </div>
    <div style={{display:'grid',grid:'auto/1fr 1fr',gap:16,marginTop:24}}>
      {goals.map(g=><Card key={g.label}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
          <Badge tone={g.tone==='kid'?'kid':'goal'}>{g.owner||'Family'}</Badge>
          <span style={{font:'400 12px var(--font-body)',color:'var(--text-muted)'}}>{g.eta||''}</span>
        </div>
        <GoalMeter {...g}/>
      </Card>)}
    </div>
    <Dialog open={open} title="New goal" onClose={()=>setOpen(false)} actions={<><Button variant="secondary" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={submit}>Create goal</Button></>}>
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        <Input label="Goal name" placeholder="Summer vacation" value={name} onChange={e=>setName(e.target.value)}/>
        <Input label="Goal amount" prefix="$" placeholder="500" value={amt} onChange={e=>setAmt(e.target.value)}/>
        <Select label="Who’s this goal for?" options={['The fam','Maya','Leo']} value={who} onChange={e=>setWho(e.target.value)}/>
      </div>
    </Dialog>
  </div>;
}
Object.assign(window,{Goals});