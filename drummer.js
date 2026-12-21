// The hands and the drum heads use the very same targets. Solve the arm and
// stick as two fixed-length links so the tip, hand and beat stay together.
import * as T from 'three'
import {group,ball,rod,batch} from './island.js'
import {strikes} from './kit.js'
const up=new T.Vector3(0,1,0)
const clamp=v=>Math.min(1,Math.max(0,v))
const ease=v=>{const k=clamp(v);return k*k*(3-2*k)}
const targets={...strikes,rim:[.42,.70,.46]}
const hitName=k=>k==='rim'?'snare':k

export function stick(parent){
 const p=group(parent)
 rod(p,'#dd8740',0,.161,0,.023,.028,.648,10)
 rod(p,'#ffce7c',0,.495,0,.013,.023,.074,10)
 for(let i of [-1,1])rod(p,'#873637',0,-.105+i*.014,0,.029,.029,.014,10)
 ball(p,'#ffd891',0,.54,0,.043,.055,.043,10)
 ball(p,'#e3a159',0,-.162,0,.056,.036,.056,8)
 return batch(p)
}

function animateHand(model,side){
 const sign=side==='L'?1:-1,arm=model.getObjectByName('arm'+side)
 const baton=stick(model)
 const rest=new T.Vector3(.17*sign,-.313,.069),length=rest.length()
 const axis=new T.Vector3(),perp=new T.Vector3(),grip=new T.Vector3(),tip=new T.Vector3(),off=new T.Vector3()
 rest.normalize()
 const poses=Object.entries(targets).map(([k,p])=>[k,new T.Vector3(...p)])
 const drums=Object.fromEntries(poses)
 const hold=new T.Vector3(sign*.67,1.24,.61)
 return function(t,score){
  baton.visible=!!score
  if(!score)return
  let before,after
  for(const e of score){
   if(e[3]!==side)continue
   if(e[0]<=t)before=e
   else{after=e;break}
  }
  const a=before?t-before[0]:1,b=after?after[0]-t:1
  // Rebound, change drums near the apex, and accelerate into the next hit.
  const rebound=ease(a/.161),lower=ease(b/.125)
  if(before&&after&&a+b<.52){
   tip.lerpVectors(drums[before[1]],drums[after[1]],ease(a/(a+b)))
   tip.y+=.363*Math.sin(Math.PI*a/(a+b))
  }else if(a<b)tip.lerpVectors(drums[before[1]],hold,rebound)
  else if(after)tip.lerpVectors(drums[after[1]],hold,lower)
  else tip.copy(hold)
  tip.y+=.022
  axis.subVectors(tip,arm.position)
  const d=Math.min(axis.length(),length+.54-.0001)
  axis.normalize()
  const along=(length*length+d*d-.54*.54)/(2*d)
  perp.set(.78*sign,.86,-.24)
  perp.addScaledVector(axis,-perp.dot(axis)).normalize()
  grip.copy(axis).multiplyScalar(along).addScaledVector(perp,Math.sqrt(Math.max(0,length*length-along*along)))
  arm.quaternion.setFromUnitVectors(rest,off.copy(grip).normalize())
  baton.position.copy(grip).add(arm.position)
  baton.quaternion.setFromUnitVectors(up,off.subVectors(tip,baton.position).normalize())
 }
}

export function drumMotion(model,kit){
 const left=animateHand(model,'L'),right=animateHand(model,'R')
 const foot=model.getObjectByName('legR')
 const head=model.getObjectByName('head')
 return (t,score,reduce)=>{
  const hits={kick:0,tom:0,snare:0,hat:0,crash:0}
  if(score){
   for(const [at,key,volume] of score){
    const dt=t-at,voice=hitName(key)
    if(dt<0||dt>.3)continue
    hits[voice]=Math.max(hits[voice],volume*Math.exp(-dt*(key==='crash'?7:18)))
   }
   const pulse=reduce?0:Math.sin((t-.124)*4*Math.PI)
   head.rotation.set(.069+.096*pulse,.13*Math.sin(t*2),.045*Math.sin(6.28*t))
   foot.rotation.x=-.38+hits.kick*.3
  }
  left(t,score);right(t,score)
  kit(t,hits)
 }
}
