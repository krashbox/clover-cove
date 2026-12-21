// Donnie's beach gig is a separate set. The live island and the pose of its
// player are never relocated, even if the game was saved inside the cottage.
import * as T from 'three'
import {group,ball,box,rod,batch,shade,bloom,leaf} from './island'
import {palm} from './zones/beach'
import {seaOats} from './dunes'
import drums from './kit'
import sunset from './soundcheck-sky'
import {stick,drumMotion} from './drummer'
import {makeCats,placeCat} from './roadies'
const {sin,cos,PI}=Math
const limit=x=>Math.max(0,Math.min(1,x))
const ease=x=>{x=limit(x);return x*x*(3-2*x)}
const milk='#fff3be',ink='#343146',brass='#e8a348'

function amp(parent,x,z,r){
 const p=group(parent,x,0,z,r)
 box(p,ink,0,.442,0,.96,.868,.55,.064)
 box(p,'#da8a59',0,.436,.258,.877,.77,.05,.046)
 box(p,'#423b4b',0,.395,.272,.809,.592,.056,.034)
 for(let i=-6;i<=6;i++)box(p,'#75616a',i*.058,.398,.302,.017,.533,.01,0)
 for(let i=-4;i<=4;i++)box(p,'#5d5364',0,.393+i*.059,.308,.78,.014,.012,0)
 box(p,'#413141',0,.77,.284,.77,.099,.046,.016)
 for(let i=0;i<5;i++)rod(p,i===0?'#ff6752':milk,-.29+i*.138,.766,.318,.032,.031,.049,9).rotation.x=PI/2
 box(p,ink,0,.894,0,.424,.087,.084,.04)
 for(let i of [-1,1])box(p,brass,i*.441,.83,.236,.085,.094,.086,.015)
}
function festoon(set){
 const poles=group(set),lamps=group(set)
 for(const sign of [-1,1]){
  rod(poles,'#875340',sign*3,1.8,-1.75,.061,.072,3.6,10)
  ball(poles,brass,sign*3,3.61,-1.75,.175)
 }
 const y=x=>2.81+.081*x*x
 const cable=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>{
  const x=(i-8)*.375
  return new T.Vector3(x,y(x),-1.75)
 }))
 poles.add(new T.Mesh(new T.TubeGeometry(cable,32,.014,5,false),new T.MeshBasicMaterial({color:'#572f45'})))
 for(let i=0;i<16;i++){
  const x=(i-7.5)*.372,h=y(x)
  rod(poles,ink,x,h-.039,-1.75,.028,.034,.093,7)
  ball(lamps,[milk,'#ff9387','#fff7cc','#7ef2db'][i%4],x,h-.139,-1.75,.128,.153,.128,10)
 }
 batch(poles);batch(lamps)
 lamps.children[0].material=new T.MeshBasicMaterial({vertexColors:true})
}
function setDressing(world){
 const floor=new T.Mesh(new T.PlaneGeometry(60,22),new T.MeshStandardMaterial({color:'#ffe5cb'}))
 floor.rotation.x=-PI/2;floor.position.z=7;floor.receiveShadow=true;world.add(floor)
 const p=group(world)
 for(let k of [-1,1]){
  palm(p,k*3.63,-2.83,1.22,-k*.43,k*.24)
  amp(p,k*2.33,-.94,-k*.28)
  shade(world,k*2.33,-.94,2,.99)
  for(let i=0;i<4;i++){
   const x=k*(1.57+i*.55)
   seaOats(p,x,0,-2.09,.52+.12*(i%3),42+i*k)
   for(let j=0;j<3;j++)leaf(p,x+k*j*.13,.19,-1.91,.47+.15*j,.4-j*.6,'#63a875')
   bloom(p,x,.25,-1.77,.97,i%2?'#ff8584':'#fff0be')
  }
 }
 for(let j=0;j<176;j++){
  const x=4.89*sin(j*5.113),z=.47+3.97*sin(j*.24)
  ball(p,j%3?'#fff2d9':'#e4c2aa',x,.001,z,.067+.061*cos(j),.004,.027,6)
 }
 batch(p)
 festoon(world)
 const horizon=sunset(world)
 const key=new T.DirectionalLight(0xffebdc,1.81),back=new T.DirectionalLight(0xffce87,2.21)
 key.position.set(-4,6,5);back.position.set(1,4,-6)
 world.add(key,back,new T.HemisphereLight(0xfff9ff,0xf8d8d8,1.61))
 return horizon
}

function actor(scene,model){
 const pivot=group(scene),body=model.clone()
 const shadow=shade(pivot,0,0,1.67,1.18,.38)
 pivot.add(body)
 const joints={}
 for(const k of ['armL','armR','legL','legR','head'])joints[k]=body.getObjectByName(k)
 return {body,pivot,...joints,pose(x,z,yaw,step,h,tilt,nod,arms){
  pivot.position.set(x,0,z);pivot.rotation.y=yaw
  body.position.y=h
  shadow.material.opacity=.4-h*.6
  joints.head.rotation.set(nod,.03,tilt)
  joints.armL.rotation.set(-step*.41,-.03,arms)
  joints.armR.rotation.set(step*.41,.03,-arms)
  joints.legL.rotation.x=step*.54
  joints.legR.rotation.x=-step*.54
 }}
}

// A permanent place to find Dad on the east side of the cottage.
export function soundcheck(cove,model){
 const p=group(cove,4.34,0,-3.38,.08),kit=group(p)
 drums(kit);batch(kit)
 shade(p,0,.9,3.75,1.8,.46)
 const side=group(p)
 amp(side,2.16,.25,-.38)
 batch(side)
 shade(p,2.16,.25,1.68,1.19,.44)
 // A matched pair tucked in the hand nearest the kit.
 const hand=group(model.getObjectByName('armR'),-.161,-.308,.081)
 for(const i of [-1,1]){
  const b=stick(hand)
  b.rotation.z=.61+.14*i
  b.rotation.x=.34
 }
 return p
}

export function concert(models){
 const world=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.12,100)
 const sky=setDressing(world),dad=actor(world,models.donnie),sarah=actor(world,models.sarah)
 // The island copy has sticks tucked in one hand. The player on stage needs both.
 dad.armR.clear()
 const podium=group(world),kit=drums(podium)
 const rug=rod(podium,'#d75c53',0,.011,.62,1.8,1.8,.018,48);rug.scale.z=.62
 const border=rod(podium,'#ffde87',0,.015,.62,1.72,1.72,.019,48);border.scale.z=.616
 const center=rod(podium,'#934156',0,.018,.62,1.68,1.68,.021,48);center.scale.z=.614
 shade(podium,0,.77,3,1.34,.48,.031)
 const play=drumMotion(dad.body,kit)
 const cats=makeCats(models.porter).map((m,i)=>placeCat(world,m,i?.67:.625))
 const notes=Array.from({length:8},(_,i)=>{
  const p=group(world),c=['#f75d7d','#4ac9bc','#ffb735','#bd66af'][i%4]
  ball(p,c,0,0,0,.196,.119,.084,10).rotation.z=.4
  rod(p,c,.078,.138,0,.02,.02,.31,8)
  box(p,c,.136,.259,0,.147,.076,.041,.017).rotation.z=-.27
  return batch(p)
 })
 return (game,shot,age,take)=>{
  const reduce=game.s.reduce,t=reduce?0:game.time
  const atKit=!!shot.score,arrival=shot.kind==='entrance',crew=shot.cats
  const hero=shot.who==='sarah',elapsed=reduce?3:age
  const stepIn=arrival?ease(elapsed/1.31):1
  const phase=stepIn<1?sin(elapsed*14):0
  const playing=atKit&&take<shot.score.duration
  const beat=playing&&!reduce?Math.sin((take-.125)*4*PI):0
  const beatHop=atKit&&!reduce?Math.max(0,beat)*.085:0
  const wave=arrival?Math.sin(limit((elapsed-.98)/1.16)*PI):0
  sky(t)
  podium.visible=atKit
  const framing=game.w/game.h,landscape=game.h<=560&&framing>1,wide=framing>1.02
  if(atKit){
   dad.pose(0,-.02,0,0,.03,0,0,0)
   sarah.pose(1.75,.25,-.72,0,beatHop,-.09+.05*beat,.04+.07*beat,.18+beatHop*5)
   play(take,shot.score,reduce)
  }else{
   play(0,null,reduce)
   const react=reduce?0:hero?Math.sin(limit(age*2.15)*PI):0
   dad.pose(-.735-2.24*(1-stepIn),-.09,.49+(1-stepIn)*.87,phase,.049*Math.abs(phase),-.05+.047*sin(t*2),.032*sin(t*2.29),.043)
   dad.armR.rotation.z-=wave*(1.47+.24*sin(elapsed*15))
   sarah.pose(.762,.047,-.48-stepIn*.06,0,.158*react,hero?-.113:.088+.035*sin(t*2),hero?.07*sin(t*4):.03,.025+.28*react)
  }
  for(let i=0;i<cats.length;i++){
   const k=i?1:-1
   const f=shot.kind==='reveal'?ease((elapsed-i*.24)/.9):1
   const walk=crew?f:1
   const pos=atKit?i?.92:-.82:walk*(k*.362)
   cats[i](t,crew||atKit?pos+(1-walk)*k*3.1:k*5.8,atKit?1.56:.91,atKit?-k*.52:-k*.26,beatHop*(1+i*.4)+Math.abs(sin(t*11))*(walk<1?.091:0),beat)
  }
  notes.forEach((n,i)=>{
   n.visible=playing&&!reduce
   if(!n.visible)return
   const f=(take*.68+i*.282)%1,k=i%2?1:-1
   n.position.set(k*(1.2+.156*cos(t*3+i)),1.34+.99*f,-.12)
   n.rotation.z=k*.28*sin(i+t*2)
   n.scale.setScalar(Math.sin(PI*f)*.87)
  })
  const progress=reduce?1:ease(age/2)
  const width=atKit?4.35:crew?3.54:3.34
  const distance=Math.max(landscape?6.22:wide?8.25:8.78,width/framing/.516)+(arrival?(1-progress)*1.05:0)
  const focus=landscape?.255*framing*distance*.515:0
  const center=atKit?(wide?.19:.37):hero?.122:arrival?-.13*(1-progress):-.07
  const portrait=limit((.83-framing)*2.1)*limit((game.h-520)/170)
  const lift=landscape?.99:atKit&&shot.kind==='solo'?1.03:.63+portrait*.15
  const rake=atKit?.165:.139
  const swing=atKit&&!reduce?.47*sin(take*.88):0
  cam.aspect=framing;cam.updateProjectionMatrix()
  cam.position.set(center+focus+swing,lift+distance*rake,distance)
  cam.lookAt(center+focus,lift,.07)
  game.r.render(world,cam)
 }
}
