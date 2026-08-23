import React from 'react';
import {Button} from '../core/Button.jsx';
export function MoveCard({month='This month',headline,detail,amount,onAccept,onDismiss,accepted,style}){
  return <div style={{background:'var(--surface-brand)',border:'1px solid var(--green-900)',borderRadius:'var(--radius-lg)',boxShadow:'var(--shadow-card)',padding:24,color:'var(--text-on-brand)',...style}}>
    <div style={{font:'600 11.5px var(--font-body)',letterSpacing:'.08em',textTransform:'uppercase',color:'var(--lime-400)'}}>Your move · {month}</div>
    <div style={{font:'700 24px/1.2 var(--font-display)',letterSpacing:'-0.02em',marginTop:10}}>{headline}</div>
    {detail&&<div style={{font:'400 14px/1.5 var(--font-body)',color:'rgba(244,249,241,.75)',marginTop:8}}>{detail}</div>}
    <div style={{display:'flex',alignItems:'center',gap:12,marginTop:18,flexWrap:'wrap'}}>
      {amount&&<span style={{font:'600 22px var(--font-mono)',color:'var(--lime-400)'}}>{amount}</span>}
      <span style={{flex:1}}></span>
      {accepted?<span style={{font:'600 14px var(--font-body)',color:'var(--lime-400)'}}>✓ Move made</span>:<>
        {onDismiss&&<Button variant="ghost" style={{color:'rgba(244,249,241,.8)'}} onClick={onDismiss}>Not now</Button>}
        {onAccept&&<Button variant="accent" onClick={onAccept}>Make this move</Button>}
      </>}
    </div>
  </div>;
}