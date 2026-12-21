import * as T from 'three'
import {group,box,ball,rod,batch,leaf,shade,bloom,buildCove} from './island'
import {all,regions,links,caches,clamp} from './atlas'
import forest from './zones/forest'
import marsh from './zones/marsh'
import peak from './zones/peak'
import garden from './zones/garden'
import beach,{palm} from './zones/beach'
import {paintSand,sandCanvas,shoreMesh,gulfWater,footprints} from './coast'
import {beachProps} from './atlas'
import {dunes,seaOats} from './dunes'
import {parasol,lifeguard} from './beachgear'
import buildPier from './pier'
import horizon from './horizon'
import springs from './zones/springs'
const makers={forest,marsh,peak,garden,beach,springs}
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function grass(r){
 const [canvas,ctx]=sandCanvas(r)
 const random=rng(83+r.x*100+r.z),snow=r.id==='peak',sand=r.id==='beach',night=r.id==='marsh'
 ctx.fillStyle=r.land;ctx.fillRect(-16,-9.6,32,23.2)
 function dot(x,z,w,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,z,w,h,0,0,TAU);ctx.fill()}
 if(!sand)for(let i=0;i<420;i++)dot(random()*32-16,random()*20-10,random()*1.5+.34,random()*.67+.29,['#fdffef1e','#ffffea19','#3776500c'][i%3])
 paintSand(ctx,r,random)
 const shape=new Path2D()
 for(let side of [-1,1]){
  const x=side*8.75
  let a=links.find(e=>e.v&&e.to===r&&e.x===r.x+x),b=links.find(e=>e.v&&e.from===r&&e.x===r.x+x)
  if(a||b){shape.moveTo(x,a?-11:0);shape.bezierCurveTo(x+(a?-.19:1.44),-1.1,x+(b?.65:0),1,x,b?11:0)}
  else{shape.moveTo(x,0);shape.lineTo(x,-2.55)}
  shape.moveTo(x,0);shape.quadraticCurveTo(side*11.9,.21,side*12,-3.4)
 }
 shape.moveTo(-16.5,0);shape.bezierCurveTo(-10.4,-.16,-8.5,-.53,-4.1,.66);shape.bezierCurveTo(4.7,2.66,6.65,-1.12,11.72,-.04);shape.lineTo(16.5,0)
 if(r.id==='village'){shape.moveTo(-.92,-4);shape.quadraticCurveTo(-1,-1,-.03,1.3)}
 else {shape.moveTo(0,-3.7);shape.quadraticCurveTo(-.53,-1.41,0,1.3)}
 if(sand){shape.moveTo(0,1.3);shape.bezierCurveTo(-.24,4.1,.38,6.7,0,10.6)}
 ctx.lineCap='round';ctx.lineJoin='round'
 const strokes=sand?[[2.78,'#f8f3ec'],[2.62,'#f7f4ef']]:[[2.88,'#72543c16'],[2.78,snow||night?r.trim:'#efe3be'],[2.59,snow||night?r.path:'#fff6e4']]
 for(let [width,col] of strokes){
  ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke(shape)
 }
 for(let i=0;i<2250;i++){
  const x=random()*32-16,z=random()*(sand?22.9:19)-9.5
  dot(x,z,.025+random()*.07,.02+random()*.046,i%4?'#ffffe665':'#745a3b19')
 }
 for(let side of [-1,1]){
  let x=side*8.75
  if(!links.some(e=>e.v&&e.x===r.x+x&&e.from===r)){
   // Curving trails of flat stepping stones lead into the quiet bits of grass.
   for(let i=0;i<11;i++)dot(x-i*.33,2.16+.245*i+sin(i*.5)*.33,.096+random()*.085,.1,'#fffbdd78')
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 return map
}
// Local details are built the first time the player comes within sight of them.
function waterfront(r,apron){
 const flora=group(apron),gear=[]
 let pier,view,trace
 if(r.id==='village'){
  palm(flora,-5.72,-3.54,1.26,-.63,-.11)
  palm(flora,4.85,-3.96,1.34,.44,.25)
  for(let [x,z,n] of [[-4.17,4.24,17],[3.96,5.18,3],[-1.37,4.8,90],[5.91,5.46,2],[-6.41,5.14,30]])seaOats(flora,x,0,z,.8,n)
  for(let i of [-1,1])dunes(flora,i*12.42,6.99,4.66,1.91,15+i,true)
 }else if(r.id==='beach'){
  pier=buildPier(apron)
  view=horizon(apron)
  trace=footprints(apron)
  for(const [kind,x,z] of beachProps){
   if(kind==='dune')dunes(flora,x,z,x<0?4.04:3.56,2.09,x<0?42:12,x<0)
   else{
    const obj=kind==='parasol'?parasol(apron,x,z,x<0?.27:-.27,x<0?'#12abae':'#fe675e'):lifeguard(apron,x,z,-.25)
    const mesh=obj.children[0].children[0]
    mesh.material.transparent=true
    gear.push({x,z,mesh})
   }
  }
  for(let k of [-1,1]){
   dunes(flora,5.79*k,-4.15,3.6,2.27,56+k,true)
   dunes(flora,k*14.42,10.67,3.63,2.33,27+k)
   for(let i=0;i<3;i++)seaOats(flora,k*(1.93+.18*i),0,9.3+.52*i,.81,33+i+k*3)
  }
 }else if(!['peak','marsh'].includes(r.id)){
  for(const x of [-3,4.85,-11.67,11.85])seaOats(flora,x,0,6.55+.21*sin(x),.89,43+Math.floor(x))
  dunes(flora,r.id==='forest'?-5.32:3.09,-6.9,5.67,2.23,32)
 }
 if(flora.children.length)batch(flora)
 return (t,x,z,scene)=>{
  if(!pier)return
  pier(t)
  trace(scene.time,x,z,scene.pos.y-r.h,scene.player.angle,scene.mode==='play'&&scene.player.walk>.26)
  for(let {x:px,z:pz,mesh} of gear){
   const diff=pz-z
   mesh.material.opacity=diff>0&&diff<8?clamp(.19+Math.max(0,Math.abs(x-px)-1.27, (diff-5)*.4),.19,1):1
  }
  view(scene.mode==='vista',scene.s.reduce?0:t-scene.vistaAt)
 }
}
export const posts=[]
function crossing(p,e){
 const {v,span,x,z,from,to}=e
 const b=group(p,x,0,z,v?0:PI/2),n=Math.ceil(span/.38)
 const y=a=>from.h+(to.h-from.h)*a+.21*sin(PI*a)+.054
 for(let i=0;i<n;i++){
  const f=(i+.5)/n,d=(f-.5)*span,slope=Math.atan((to.h-from.h+.21*PI*cos(PI*f))/span)
  box(b,i%2?'#d99357':'#e7ab6d',0,y(f)-.104,d,2.96,.21,span/n/cos(slope)-.003,.025).rotation.x=-slope
  for(let k of [-1,1])ball(b,'#b37143',k*1.08,y(f),d,.078,.02,.078,6)
 }
 let m=v?5:3
 for(let k of [-1,1]){
  for(let j=0;j<=m;j++){
   let f=j/m,d=(f-.5)*span,h=y(f)
   rod(b,'#a15c3a',k*1.34,h+.19,d,.13,.14,1.15,9)
   rod(b,'#f1c693',k*1.34,h+.77,d,.14,.14,.066,9)
   if(j<m){
    const rise=y((j+1)/m)-h
    box(b,'#b66e45',k*1.34,h+.55+rise/2,d+span/(2*m),.17,.15,Math.hypot(span/m,rise)+.04,.04).rotation.x=-Math.atan2(rise,span/m)
   }
  }
 }
 for(let j of [-1,1]){
  let r=j<0?from:to,next=j<0?to:from
  let px=x+(v?(j>0?-1.87*Math.sign(x-r.x):1.87*Math.sign(x-r.x)):j*(span/2+1.39)),pz=z+(v?j*(span/2+2.3):-1.52)
  const sign=group(p,px,r.h,pz,v?-.26:-j*.24)
  box(sign,'#a26239',0,.51,0,.14,1.06,.15,.038)
  box(sign,'#ffe5ac',0,1,0,1.15,.63,.15,.086)
  box(sign,next.accent,0,1,.072,1.03,.52,.09,.063)
  let arrow=group(sign,0,1,.126);arrow.rotation.z=v?j*PI/2:(j===1?PI:0)
  box(arrow,'#fff7d5',0,0,0,.49,.083,.044,.018)
  for(let k of [-1,1])box(arrow,'#fff7d5',.156,.075*k,0,.257,.087,.048,.021).rotation.z=-k*.75
  posts.push({id:'sign:'+r.id+':'+next.id,area:r.id,dest:next.id,x:px,y:r.h+1,z:pz,size:1.36})
 }
 batch(b)
}
// A butterfly traces a short loop from the path to each unread journal.
function butterfly(parent,r,c){
 const body=group(parent),wings=[],shade=r.id==='marsh'?'#f9ee9a':r.id==='springs'||r.id==='garden'?'#a876fa':'#ff9941'
 const trunk=ball(body,'#664044',0,0,0,.082,.084,.32,8)
 trunk.castShadow=false
 for(const k of [-1,1]){
  let g=group(body)
  ball(g,'#5f4262',k*.16,0,.072,.324,.04,.309,9)
  ball(g,shade,k*.157,0,.072,.28,.055,.27,9)
  ball(g,shade,k*.123,0,-.095,.195,.051,.201,9)
  ball(g,'#fff3ae',k*.209,.029,.12,.08,.03,.09,7)
  batch(g);g.children[0].castShadow=false;wings.push(g)
 }
 return t=>{
  const f=.5-.5*cos(t*.96+c.x)
  body.position.set(.39*sin(t*1.8)+.54*f,.94+.24*sin(t*2.43),-f*(c.z-r.z-2.74))
  body.rotation.y=Math.atan2(.67*cos(t*1.8),-sin(t*.96+c.x)*2)
  body.rotation.x=.16*sin(t*3.2)
  wings[1].rotation.z=.53+.54*sin(t*14);wings[0].rotation.z=-wings[1].rotation.z
 }
}
function trinket(parent,r,i){
 const a=group(parent);a.rotation.y=-.36
 if(!i){
  // Clothbound field journal half-hidden in the grass
  box(a,'#b85b38',0,.085,0,.57,.148,.46,.052)
  box(a,'#ffefbd',0,.135,0,.551,.063,.45,.029)
  box(a,r.accent,0,.173,0,.6,.068,.48,.03)
  box(a,'#fff1bf',0,.209,0,.37,.012,.25,.014)
  box(a,'#d46452',.16,.129,.253,.079,.028,.159,.01)
  leaf(a,-.24,.13,.22,.37,.78,'#6ebd70')
  leaf(a,-.14,.09,.26,.32,-1,'#9fc758')
 }else{
  // A corked bottle with a note and a little ribbon
  rod(a,'#74cbbf',0,.24,0,.17,.2,.4,10)
  ball(a,'#96ddcf',0,.443,0,.344,.22,.35)
  rod(a,'#77cab5',0,.53,0,.089,.084,.19,10)
  rod(a,'#b97a43',0,.65,0,.076,.067,.102,9)
  box(a,'#fff8ce',0,.25,.17,.23,.185,.036,.024)
  rod(a,'#fb8769',0,.55,0,.108,.115,.06,10)
  ball(a,'#fbd676',0,.244,.19,.106,.105,.043)
 }
 return batch(a)
}
export function buildWorld(scene,house){
 const world=scene.cove,sea=gulfWater(world),areas={},collectibles=[]
 for(const r of all){
  const parent=group(world,r.x,r.h,r.z)
  shoreMesh(r,parent,grass(r))
  const env=group(parent)
  areas[r.id]={parent,env,r,apron:group(parent),act:null}
  if(!r.x){buildCove(env,house);continue}
  for(let [i,c] of caches.filter(c=>c.area===r.id).entries()){
   let p=group(parent,c.x-r.x,0,c.z-r.z)
   const a=trinket(p,r,i);shade(p,0,0,1,.83,.24);collectibles.push({p,a,c,flutter:!i&&butterfly(p,r,c)})
  }
 }
 const planks=group(world)
 for(let e of links)crossing(planks,e)
 for(let c of [...planks.children])if(c.children.length>1)batch(c)
 const cloud=new T.Object3D(),snow=new T.InstancedMesh(new T.SphereGeometry(.048,5,4),new T.MeshBasicMaterial({color:'#ffffff'}),174)
 snow.frustumCulled=false;areas.peak.parent.add(snow)
 function prepare(a){
  if(!a.act&&a.r.id!=='village'){
   a.act=makers[a.r.id](a.env)||(()=>{});scene.r.shadowMap.needsUpdate=true
  }
 }
 const sky=new T.Color(0xbce9f5),dusk=new T.Color(0x5f5792),sun=new T.Color(0xfff1d6),moon=new T.Color(0xb1cbff)
 return function paint(t){
  const {x,z}=scene.pos
  // Keep the view back to shore open, especially in portrait mode.
  const pier=clamp((z-regions.beach.z-6)/16,0,1)*clamp((17-Math.abs(x-regions.beach.x))/2,0,1)
  const fog=scene.world.fog
  fog.near=Math.max(23.5,Math.min(26,12/scene.cam.aspect)+3)+12*pier
  fog.far=44+21*pier
  planks.visible=!scene.nook
  const d=Math.max(Math.abs(x-regions.marsh.x)-12,Math.abs(z-regions.marsh.z)-6.6)
  let dark=clamp(1-d/6,0,1)
  scene.sun.color.copy(sun).lerp(moon,dark);scene.sun.intensity=1.94-dark*.55
  scene.ambient.color.set(0xfff9f2).lerp(dusk,dark*.72)
  scene.world.background.copy(sky).lerp(dusk,dark);scene.world.fog.color.copy(scene.world.background)
  for(let a of Object.values(areas)){
   let rx=x-a.r.x,rz=z-a.r.z
   let near=Math.abs(rx)<(scene.w/scene.h>1.9?33:28)&&rz<(a.r.id==='beach'?30:24)&&rz> -15.6
   // Keep distant shorelines behind bridges. The taller scenery fades into the fog.
   a.parent.visible=Math.abs(rx)<47&&rz>-16&&rz<39
   a.apron.visible=near&&rz> -9.12
   if(a.apron.visible){
    if(!a.coast)a.coast=waterfront(a.r,a.apron)
    a.coast(t,rx,rz,scene)
   }
   if(!near){a.env.visible=false;continue}
   const sights=scene.s.places[a.r.id]||{}
   const show=rz> -9.12
   if(show!==a.env.visible){a.env.visible=show;scene.r.shadowMap.needsUpdate=true}
   if(show){
    prepare(a)
    if(a.act)a.act(t,sights.solved?3:(+!!sights.left)+(+!!sights.right),scene.nook)
   }
  }
  for(let {p,a,c,flutter} of collectibles){
   p.visible=!scene.s.secrets.includes(c.id)&&Math.abs(x-c.x)<20&&Math.abs(z-c.z)<14
   if(p.visible&&flutter)flutter(t)
   if(p.visible)a.rotation.y=-.41+.133*sin(t*1.42+c.x)
  }
  if(areas.peak.parent.visible){
   for(let i=0;i<snow.count;i++){
    cloud.position.set((i*7.7)%31-15+.49*sin(t+i),7-((t*.98+i*1.614)%7),i*5.54%19-9)
    cloud.scale.setScalar(.45+(i%5)*.15);cloud.updateMatrix();snow.setMatrixAt(i,cloud.matrix)
   }
   snow.instanceMatrix.needsUpdate=true
  }
  sea(t,dark,scene.mode==='vista',fog)
 }
}
