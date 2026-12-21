import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {batch,group,shade,pickup,ball,breakfast} from './island'
import {furniture,room,book,award} from './room'
const PI=Math.PI, sin=Math.sin, cos=Math.cos, v=new T.Vector3(),clamp=T.MathUtils.clamp, smooth=T.MathUtils.damp
const directions=['sarah','porter','capy','rob','bunny','mom','taryn','sammy','bumi','donnie']
import {neighbors as layout,regions,extraSupplies,waypoints,caches,path,ground,passable} from './atlas'
import {buildWorld,posts} from './world'
import {concert,soundcheck} from './concert'
const fx=layout.sammy[0]-5.97,fz=layout.sammy[1]-2.19,fy=regions.peak.h
export const supplies=[
 ['orange',-4.17,-.2],['flower',3.58,.72],['wood',-2.28,4.53],['leaf',4.66,3.69],['shell',2.85,5.63],
 ['leaf',-6.37,3.28],['wood',-7.24,-1.69],['flower',-9.88,2.75],['orange',-11.67,-1.4],['shell',-5.25,5.46],
 ['shell',-11.54,4.6],['orange',7.05,-1.72],['leaf',-14.39,1.33],['wood',10.49,1.8],['flower',12.36,-1.21],
 ['wood',14.56,1.27],['shell',12.65,4.49],['flower',-8.16,2.36],['orange',14.47,-1.02],['leaf',8.94,3.12]]
supplies.push(...extraSupplies)
export const items=['pillow','lamp','books','flowers','bear','chair']
export const names={sarah:'Sarah',porter:'Porter',capy:'Clementine',bunny:'Mabel',rob:'Rob',mom:'Lisa',taryn:'Taryn',sammy:'Mochi',bumi:'Bumi',donnie:'Donnie'}
const lights=(s,shadow=false)=>{
 const a=new T.HemisphereLight(0xfff9f2,0xffdfd3,1.78),key=new T.DirectionalLight(0xfff1d6,1.94),rim=new T.DirectionalLight(0xfff9e3,1.02)
 key.position.set(-8,15,8);rim.position.set(4,6,-10)
 if(shadow){
  key.castShadow=true
  const d=key.shadow;d.mapSize.set(1280,1280);d.normalBias=.022;d.bias=-.0004;d.radius=3
  Object.assign(d.camera,{left:-12.5,right:12.5,top:12.5,bottom:-12.5,near:.1,far:44});d.camera.updateProjectionMatrix()
 }
 s.add(a,key,key.target,rim);return key
}
const floor=new T.Plane(new T.Vector3(0,1,0),0),caster=new T.Raycaster()
export class Scene{
 async init(canvas,state,onTap,update){
  this.s=state;this.tap=onTap;this.update=update;this.time=0;this.slow=0;this.mode='play';this.focus=null;this.stick=[0,0];this.keys={};this.drift=0
  const r=this.r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  this.world=new T.Scene();this.world.background=new T.Color('#bce9f5');this.world.fog=new T.Fog(0xbce9ef,23.5,38)
  this.sun=lights(this.world,true);this.ambient=this.world.children.find(o=>o.isHemisphereLight)
  this.cam=new T.PerspectiveCamera(29,1,.45,74);this.center=new T.Vector3(0,1.07,.15);this.distance=18.6;this.pitch=.45
  const m=this.models={},loader=new GLTFLoader()
  await Promise.all([...directions,'cottage'].map(async name=>{
   const a=(await loader.loadAsync(name+'.glb')).scene
   a.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.roughness=.8}})
   m[name]=a
  }))
  for(let id of items)m[id]=batch(furniture(id))
  this.previews()
  this.cove=group(this.world);this.home=group(this.world)
  this.water=buildWorld(this,m.cottage)
  const indoors=batch(room());indoors.children[0].castShadow=false;this.home.add(indoors)
  shade(this.home,-4,-3.65,5,1.7,.38,.05);shade(this.home,3.8,-3.63,4.2,1.63,.38,.05)
  this.award=award();this.award.position.set(-2.28,3.5,-4.14);this.home.add(this.award)
  this.furn={}
  for(let id of items){
   const a=this.furn[id]=group(this.home);a.add(m[id]);shade(a,0,.06,id==='chair'?3.43:2.27,id==='chair'?2.76:1.61,.29,.02)
  }
  this.cast={}
  for(let [i,id] of directions.entries()){
   const [x,z,angle]=layout[id],p=group(id==='sarah'||id==='porter'?this.world:this.cove,x,ground(x,z),z),q=group(p,0,0,0,angle),obj=m[id]
   const shadow=shade(p,0,0,1.63,1.05,.36,.016);q.add(obj)
   const limbs={}
   for(let limb of ['head','armL','armR','legL','legR','tail'])limbs[limb]=obj.getObjectByName(limb)
   this.cast[id]={id,i,p,q,shadow,obj,...limbs,angle,x,z,walk:0,jump:0,flop:0}
  }
  this.band=soundcheck(this.cove,m.donnie)
  this.player=this.cast.sarah;this.pos=this.player.p.position;this.cat=this.cast.porter
  this.held=batch(book(true));this.held.scale.setScalar(.77);this.held.position.set(0,.742,.535);this.held.rotation.x=-.81;this.player.q.add(this.held)
  this.props={breakfast:breakfast(),book:batch(book()),orange:pickup('orange')}
  for(let a of Object.values(this.props)){a.visible=false;this.world.add(a)}
  const pickups={}
  this.nodes=supplies.map(([type,x,z],i)=>{
   const p=group(this.cove,x,ground(x,z),z);shade(p,0,0,1,.66,.28)
   const a=(pickups[type]??=pickup(type)).clone();p.add(a)
   return {p,a,type,id:'s'+i,x,z,i}
  })
  this.toy=group(this.cove)
  ball(this.toy,'#ed4c55',0,0,0,.43,.43,.43,18)
  ball(this.toy,'#fff5c9',0,0,0,.441,.152,.441,18)
  ball(this.toy,'#ffe071',0,.1,.169,.092)
  this.toy.visible=false;this.toyShade=shade(this.cove,0,0,.69,.52,.25);this.toyShade.visible=false
  this.destination=group(this.world);this.destination.visible=false
  const marker=new T.Mesh(new T.RingGeometry(.23,.28,28),new T.MeshBasicMaterial({color:'#fffbe3',transparent:true,opacity:.86}))
  marker.rotation.x=-PI/2;this.destination.add(marker)
  this.smoke=Array.from({length:4},(_,i)=>{const a=ball(this.cove,'#ffffff',0,0,0,1);a.material=new T.MeshBasicMaterial({color:0xfffbec,transparent:true,opacity:.4,depthWrite:false});a.castShadow=false;return a})
  this.petals=new T.InstancedMesh(new T.SphereGeometry(.05,6,4),new T.MeshBasicMaterial({color:'#ffe4dc'}),46)
  this.petals.frustumCulled=false;this.cove.add(this.petals);this.dummy=new T.Object3D()
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
  this.enter(this.s.home,true);this.resize()
  addEventListener('resize',()=>this.resize())
  this.step=0;this.time0=performance.now();this.frame(this.time0);this.frame=this.frame.bind(this)
 }
 previews(){
  const scene=new T.Scene();lights(scene)
  const r=this.r;this.pics={};r.setSize(176,176,false)
  const cam=new T.OrthographicCamera(-1,1,1,-1,.05,24)
  for(let id of [...directions,...items]){
   const model=this.models[id];scene.add(model)
   const h=new T.Box3().setFromObject(model),ctr=h.getCenter(new T.Vector3()),dim=h.getSize(new T.Vector3()),face=directions.includes(id)
   const person=face&&!['porter','capy','bunny','sammy','bumi'].includes(id)
   let size=face?person?1.62:Math.max(dim.x,dim.y)*1.035:Math.max(dim.x,dim.y,dim.z)*1.29
   if(face){ctr.y=dim.y*(person?.686:.55);ctr.x=0}
   cam.position.copy(ctr).add(new T.Vector3(face?1.12:3,face?1.36:3.7,8));cam.lookAt(ctr);cam.zoom=2/size;cam.updateProjectionMatrix()
   r.render(scene,cam);this.pics[id]=r.domElement.toDataURL();scene.remove(model)
  }
 }
 resize(){
  this.w=innerWidth;this.h=innerHeight;this.cam.aspect=this.w/this.h;this.cam.updateProjectionMatrix();this.world.fog.near=this.s.home?48:Math.max(23.5,Math.min(26,12/this.cam.aspect)+3)
  this.quality=Math.min(2,devicePixelRatio,Math.sqrt(2060000/(this.w*this.h)))
  this.quality=Math.min(this.quality,this.s.reduce?1.25:this.lean?1.36:1.8);this.r.setPixelRatio(this.quality);this.r.setSize(this.w,this.h,false);this.setCamera(9)
 }
 enter(home,init=false){
  this.stop();this.r.shadowMap.needsUpdate=true
  const s=this.s;s.home=home;this.home.visible=home;this.cove.visible=!home
  this.world.background.set(home?'#ebc4a1':'#bce9f5');this.world.fog.near=home?48:Math.max(23.5,Math.min(26,12/this.cam.aspect)+3);this.world.fog.far=home?145:44
  this.pos.set(0,home?.041:0,home?1.32:1.66)
  if(home){
   this.sun.color.set(0xfff1d6);this.sun.intensity=1.94;this.ambient.color.set(0xfff9f2)
  }else if(init&&regions[s.lastArea]&&s.lastArea!=='village'){
   const r=regions[s.lastArea];this.pos.set(r.x,r.h,r.z+1.32)
  }else s.lastArea='village'
  this.cat.p.position.set(...(home?[1.68,.041,1.22]:[1.73,0,1.5]))
  for(let a of [this.cat,this.player]){a.q.rotation.y=a.angle=home?a===this.cat?-.3:.08:layout[a.id][2];a.walk=0;a.flop=0}
  this.build();if(!init)this.setCamera(10)
 }
 build(){
  this.r.shadowMap.needsUpdate=true
  const s=this.s
  this.award.visible=s.found.length>=6
  for(const id of items){
   let a=this.furn[id],pos=s.room[id];a.visible=!!pos
   if(pos){a.position.set(pos[0],.041,pos[1]);a.rotation.y=pos[2]||0}
  }
  for(let n of this.nodes)n.p.visible=!s.picked[n.i]
 }
 project(x,y,z){
  v.set(x,y,z).project(this.cam);return [(v.x+1)*.5*this.w,(1-v.y)*.5*this.h]
 }
 unproject(x,y){
  caster.setFromCamera({x:x*2/this.w-1,y:1-y*2/this.h},this.cam)
  floor.constant=this.s.home?0:-this.pos.y
  let e=caster.ray.intersectPlane(floor,v)
  if(!this.s.home&&e&&passable(e.x,e.z)){
   floor.constant=-ground(e.x,e.z);e=caster.ray.intersectPlane(floor,v)
  }
  return e?[e.x,e.z]:[this.pos.x,this.pos.z]
 }
 targets(){
  const a=[]
  if(!this.s.home){
   for(let n of this.nodes)if(!this.s.picked[n.i])a.push([n.id,n.x,n.p.position.y+.39,n.z,.93])
   for(const p of [...waypoints,...posts,...caches])if(!this.s.secrets.includes(p.id))a.push([p.id,p.x,p.y,p.z,p.size])
   a.push(['kit',4.34,.66,-2.57,2.26])
   a.push(['gulf',regions.beach.x+1.62,2.23,regions.beach.z+27.34,1.69])
   a.push(['door',-.92,1.14,-3.21,2.85],['mail',2.06,.97,-2.24,1.65],['library',11.87,1.55,-3.54,3.4],['stall',-12.18,1.35,-3.5,3.5])
  }else{
   a.push(['library',-3.93,1.84,-3.44,3.5])
   for(let id in this.s.room){let p=this.s.room[id];if(p)a.push([id,p[0],id==='pillow'?.14:.73,p[1],id==='chair'?2:1.54])}
  }
  for(let [id,b] of Object.entries(this.cast)){
   if(id==='sarah'||this.s.home&&id!=='porter')continue
   const h=id==='porter'?1.35:['capy','bunny','sammy','bumi'].includes(id)?1.61:2.05
   a.push([id,b.p.position.x,b.p.position.y+h*.52,b.p.position.z,h])
  }
  return a
 }
 hit(x,y){
  let best=1.05,found=null
  for(let [id,tx,ty,tz,h] of this.targets()){
   if(Math.abs(tz-this.pos.z)>14||Math.abs(tx-this.pos.x)>27)continue
   const [px,py]=this.project(tx,ty,tz),[,top]=this.project(tx,ty+h*.5,tz),hh=Math.max(24,py-top+7)
   const dist=Math.hypot((x-px)/Math.max(25,hh*(h>2.1?1.1:.85)),(y-py)/hh)
   if(dist<best){found=id;best=dist}
  }
  return found
 }
 stop(){this.goal=null;this.stick=[0,0];this.keys={};this.destination.visible=false}
 warp(id){
  const r=regions[id];this.stop();this.pos.set(r.x,r.h,r.z+1.32);this.player.angle=.08;this.player.walk=0
  this.s.lastArea=id;this.setCamera(10);this.r.shadowMap.needsUpdate=true
 }
 moveTo(x,z,cb,margin=0){
  this.stop()
  const steps=this.s.home?[this.bound(x,z)]:path(this.pos.x,this.pos.z,x,z)
  if(!steps.length)return
  const [endX,endZ]=steps.at(-1)
  this.goal={steps,cb,margin,long:Math.hypot(endX-this.pos.x,endZ-this.pos.z)>12}
  this.destination.position.set(endX,this.s.home?.058:ground(endX,endZ)+.027,endZ);this.destination.visible=!cb
 }
 approach(id,fn){
  const target=this.targets().find(a=>a[0]===id);if(!target)return
  const [,x,,z]=target
  if(this.cast[id]){
   const side=this.pos.x>x?1:-1
   this.moveTo(x+1.46*side,z+.24,()=>{this.player.angle=-side*.84;this.cast[id].angle=side*.59;fn()},.17)
  }else if(id.startsWith('look:'))this.moveTo(x,z+1.99,fn,.15)
  else if(id.startsWith('hide:'))this.moveTo(x,z,fn,.8)
  else if(/^s[0-9]/.test(id))this.moveTo(x,z,fn,.58)
  else this.moveTo(x,Math.max(z,this.s.home?-2.33:-1.45),fn,.34)
 }
 bound(x,z){
  if(this.s.home)return [clamp(x,-5.09,5.09),clamp(z,-2.44,3.74)]
  const p=this.pos
  for(const [name,[ax,az]] of Object.entries(layout)){
   if(name==='sarah')continue
   let d=Math.hypot(x-ax,z-az)
   if(d<.96&&d>.001){x=ax+(x-ax)*.96/d;z=az+(z-az)*.96/d}
  }
  if(passable(x,z))return [x,z]
  // Slide along a railing when walking diagonally at the edge.
  if(Math.abs(z-p.z)>Math.abs(x-p.x)&&passable(p.x,z))return [p.x,z]
  if(passable(x,p.z))return [x,p.z]
  if(passable(p.x,z))return [p.x,z]
  return [p.x,p.z]
 }
 setCamera(dt){
  if(this.mode==='vista'){
   const {x,z}=regions.beach
   const extra=clamp((.5-this.cam.aspect)*19,0,3.6)
   this.cam.position.set(x,7.1,z+11-extra)
   this.cam.lookAt(x,4.29,z+25.75)
   this.cam.updateMatrixWorld()
   return
  }
  const a=this.cam.aspect,wide=this.h<=560&&a>1,home=this.s.home,close=this.mode==='dialog',decor=this.mode==='decor',read=this.mode==='read',p=this.pos,small=a<.84
  let dist=Math.max(20.1,Math.min(28.4,12.65/a)),pitch=home?.49:.39
  let x=p.x,z=p.z*.74-.98,y=1.1
  if(!home){z=p.z-1.42;y+=p.y}
  else{dist=Math.max(15,Math.min(21,10/a));x*=.75;z=z*.56+.37;y=1.17}
  if(!home&&Math.abs(p.x-regions.beach.x)<16&&p.z>regions.beach.z-6){
   const south=p.z-regions.beach.z
   const sand=clamp((south-2)/7,0,1)*clamp((20-south)/6,0,1)
   const atBeach=clamp((south+6)/7,0,1)
   z+=sand*1.81
   pitch+=sand*.094
   dist+=atBeach*(small?.62:1.34)
  }
  if(close||read){
   let other=this.cast[this.focus]?.p.position??this.cat.p.position
   x=(p.x+other.x)*.5;z=(p.z+other.z)*.5
   dist=Math.max(read?10:9.2,(read?8.6:7.45)/a);pitch=read?.21:.228
   y=read?.22:.32
   if(wide){x+=dist*a*.118;y=1}
   if(read&&!wide&&small)y=-.32
  }
  if(close&&!home)y+=p.y
  if(read&&this.nook){
   x=p.x;z=p.z;y=p.y+(wide?.86:small?-.15:.25)
   pitch=.18;dist=Math.max(8.1,4.95/a)
   if(wide)x+=dist*a*.117
  }
  if(this.mode==='fetch'){x=fx+6.23;y=fy+.58;z=fz+2.32;pitch=.65;dist=Math.max(11.2,Math.min(28.7,13.25/a))}
  if(decor){dist=Math.max(16,25.3/a);pitch=1.07;x=0;z=.33;y=.26}
  const rate=this.s.reduce?70:6.2
  this.distance=smooth(this.distance,dist,rate,dt);this.pitch=smooth(this.pitch,pitch,rate,dt)
  this.center.lerp(v.set(x,y,z),1-Math.exp(-rate*dt));this.cam.position.copy(this.center)
  this.cam.position.y+=sin(this.pitch)*this.distance;this.cam.position.z+=cos(this.pitch)*this.distance
  this.cam.lookAt(this.center);this.cam.updateMatrixWorld()
  const sx=Math.round(x/3)*3,sz=Math.round(z/3)*3
  if(this.sun.target.position.x!==sx||this.sun.target.position.z!==sz){
   this.r.shadowMap.needsUpdate=true;this.sun.target.position.set(sx,0,sz);this.sun.position.set(sx-8,15,sz+8)
  }
 }
 locomotion(t,dt){
  const p=this.pos,b=this.player,k=this.keys
  let x=this.stick[0]+(k.d||0)-(k.a||0),z=this.stick[1]+(k.s||0)-(k.w||0),l=Math.hypot(x,z),g=this.goal,pace=dt*5.2
  if(l>.05){this.goal=g=null;this.destination.visible=false}
  else if(g){
   if(g.long)pace=dt*7.65
   while(g.steps.length){
    const [tx,tz]=g.steps[0];x=tx-p.x;z=tz-p.z;l=Math.hypot(x,z)
    if(l>Math.max(.005,g.steps.length===1?g.margin:0))break
    g.steps.shift();l=0
   }
   if(!g.steps.length){this.goal=null;this.destination.visible=false;g.cb?.()}
  }
  if(l>(g ? .005 : .05)&&this.mode==='play'){
   b.walk=Math.min(1,b.walk+dt*7)
   const step=g?Math.min(l,pace):pace
   let xx=p.x+x/l*step,zz=p.z+z/l*step
   if(!g)[xx,zz]=this.bound(xx,zz)
   p.set(xx,this.s.home?.041:ground(xx,zz),zz);b.angle=Math.atan2(x,z)
   this.step+=dt*12.8
   if(Math.floor(this.step/PI)!==Math.floor((this.step-dt*12.8)/PI))CoveSound.play('step')
   this.drift=.48
  }else{b.walk=Math.max(0,b.walk-dt*5.6);this.drift-=dt;if(this.drift<=0&&this.mode==='play')b.angle=.08}
 }
 animate(b,t,dt){
  const beat=t*1.96+b.i*1.8,phase=sin(this.step)*b.walk,reading=this.mode==='read',sitting=reading&&b===this.player
  let delta=b.angle-b.q.rotation.y
  b.q.rotation.y+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-12*dt))
  if(b!==this.player&&this.mode==='play')b.angle=layout[b.id][2]+sin(beat*.4)*.093
  const fallen=b===this.cat&&(reading||this.time<this.flopUntil||this.s.stage>2&&Math.floor(this.time/12)%3===2&&this.mode==='play')
  b.flop=smooth(b.flop,fallen?1:0,9,dt)
  b.obj.rotation.z=b.flop*1.28;b.obj.position.x=b.flop*.42
  b.shadow.visible=!sitting;b.shadow.scale.x=1.62+.65*b.flop
  b.obj.position.y=b.flop*.219+Math.sin(b.jump*PI)*.41+Math.abs(sin(this.step))*.111*b.walk
  b.jump=Math.max(0,b.jump-dt*2.34)
  b.obj.scale.y=1+.009*sin(beat*1.53)
  if(b.head){b.head.rotation.y=.094*sin(beat*.69);b.head.rotation.x=sitting?.24+.034*sin(beat):-.045+sin(beat)*.036;b.head.rotation.z=.037*sin(beat*.71)+phase*.045}
  if(b.tail)b.tail.rotation.y=b.id==='sammy'?.57*sin(t*10):.35*sin(beat*1.3)
  if(b.id==='bumi'&&this.trick!=null){
   const roll=clamp((this.time-this.trick)/1.14,0,1)
   b.obj.rotation.y=this.s.reduce?0:PI*2*roll
   b.obj.position.y+=sin(PI*roll)*.315
  }
  for(let i of [-1,1]){
   let leg=i===1?b.legL:b.legR,arm=i===1?b.armL:b.armR
   if(leg)leg.rotation.x=sitting?-1.38:phase*.56*i
   if(arm)arm.rotation.set(sitting?-1.29:-phase*.53*i-.038*sin(beat),0,sitting?-.42*i:(b.jump*.72+.032*sin(beat))*i)
  }
 }
 handoff(id,reverse=false){
  const partner=this.cast[this.focus].p.position,hero=this.pos
  this.exchange={id,from:reverse?partner:hero,to:reverse?hero:partner,start:this.time}
 }
 gesture(){
  for(let a of Object.values(this.props))a.visible=false
  if(this.mode!=='dialog'||!this.exchange){this.exchange=null;return}
  const {id,from,to,start}=this.exchange,prop=this.props[id],t=clamp((this.time-start)/.85,0,1)
  const f=.24+t*.43
  prop.visible=true;prop.position.lerpVectors(from,to,f);prop.position.z+=.59
  prop.position.y+=.74+.47*sin(t*PI)-(id==='breakfast'?.74:.03)*t
  prop.rotation.y=t*.66;prop.rotation.x=id==='book'?.78:0
 }
 beginFetch(fn){
  this.finishFetch=fn;this.player.walk=0;this.pos.set(fx+4.7,fy,fz+2.4);this.player.angle=.75;this.cast.sammy.angle=-.65
  this.toy.visible=this.toyShade.visible=true;this.toy.position.set(fx+5.22,fy+.75,fz+2.7)
  this.toyShade.position.set(fx+5.22,fy+.012,fz+2.7);this.sprint=null
 }
 endFetch(){
  this.toy.visible=this.toyShade.visible=false
  const dog=this.cast.sammy;dog.walk=0;dog.p.position.set(dog.x,fy,dog.z);dog.angle=-.36;this.sprint=null
 }
 toss(x,z){
  if(this.sprint)return false
  x-=fx;z-=fz
  x=clamp(x,3.5,8.66);z=clamp(z,-.77,4.82)
  if(Math.hypot(x-5.22,z-2.7)<1.44){z=z>2.7?4.8:.01}
  this.sprint={x,z,time:0,caught:false}
  this.player.jump=.82;CoveSound.play('jump');return true
 }
 fetchStep(dt){
  const shot=this.sprint
  if(!shot)return
  const dog=this.cast.sammy,p=dog.p.position,ball=this.toy.position
  shot.time+=dt
  let t=Math.min(1,shot.time/.88)
  if(!shot.caught){
   ball.x=fx+5.22+(shot.x-5.22)*t;ball.z=fz+2.7+(shot.z-2.7)*t;ball.y=fy+.22+.53*(1-t)+6.7*t*(1-t)
   this.toy.rotation.x=10*t
  }
  const x=shot.caught?dog.x:fx+shot.x,z=shot.caught?dog.z:fz+shot.z,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
  if(shot.time>.19&&d>.05){
   const f=Math.min(1,dt*4.7/d)
   p.x+=f*dx;p.z+=f*dz;dog.angle=Math.atan2(dx,dz);dog.walk=1;this.step+=dt*16
  }else dog.walk=0
  if(d<.24&&t>=1){
   if(!shot.caught){shot.caught=true;dog.jump=.8;CoveSound.play('collect')}
   else{
    this.sprint=null;dog.angle=-.65;dog.walk=0;p.set(dog.x,fy,dog.z);ball.set(fx+5.22,fy+.75,fz+2.7)
    this.finishFetch()
   }
  }
  if(shot.caught&&this.sprint)ball.set(p.x+.39*sin(dog.q.rotation.y),fy+.69+dog.obj.position.y,p.z+.39*cos(dog.q.rotation.y))
  this.toyShade.position.set(ball.x,fy+.014,ball.z)
 }
 frame(now){
  let delta=(now-this.time0)*.001
  if(delta<.015&&now!==this.time0){requestAnimationFrame(this.frame);return}
  if(delta>.001)this.time0=now
  if(document.hidden||this.mode==='modal'&&this.oldMode==='modal'&&delta<.4){requestAnimationFrame(this.frame);return}
  if(delta>.055&&delta<2.2&&this.mode!=='modal')this.slow++
  if(this.slow===5&&!this.lean){
    this.lean=true
    if(this.quality>1.36)this.r.setPixelRatio(this.quality=1.36)
    this.r.shadowMap.autoUpdate=false
    for(let id of directions)this.models[id].traverse(o=>{if(o.isMesh)o.castShadow=false})
    this.r.shadowMap.needsUpdate=true
  }
  if(this.slow===19&&this.lean&&!this.throttled){
   this.throttled=true
   this.r.setPixelRatio(this.quality=Math.min(.9,this.quality,Math.sqrt(840000/(this.w*this.h))))
  }
  if(this.oldMode!==this.mode){this.r.shadowMap.needsUpdate=true;this.oldMode=this.mode}
  let dt=clamp(delta,.001,delta>1.95?.1:this.goal?.37:.15)
  if(this.mode==='decor')this.r.shadowMap.needsUpdate=true
  this.time+=dt;const t=this.s.reduce?0:this.time
  if(this.mode==='play'){
   let left=dt
   while(left>0&&this.mode==='play'){let sub=Math.min(.05,left);this.locomotion(t,sub);left-=sub}
  }
  if(this.mode==='gig'){
   this.perform??=concert(this.models)
   this.update(this)
   if(this.mode==='gig'){
    this.perform(this,this.shot,this.time-this.cut,CoveSound.elapsed()??0)
    requestAnimationFrame(this.frame)
    return
   }
  }
  this.band.visible=Math.abs(this.pos.x-4.3)<22&&Math.abs(this.pos.z+2)<15
  if(this.mode==='fetch')this.fetchStep(dt)
  this.held.visible=this.mode==='read'
  this.nodes.forEach(n=>n.p.visible=this.mode!=='read'&&this.mode!=='dialog'&&this.mode!=='fetch'&&!this.s.picked[n.i])
  for(let b of Object.values(this.cast))this.animate(b,t,dt)
  if(!this.s.home){
   this.water(t)
   this.petals.visible=Math.abs(this.pos.x)<27&&Math.abs(this.pos.z)<16
   for(const n of this.nodes)n.a.visible=Math.abs(this.pos.x-n.x)<25&&Math.abs(this.pos.z-n.z)<17
   for(let n of this.nodes)if(n.p.visible){
    n.a.position.y=.066+.041*sin(2.18*t+n.i);n.a.rotation.y=.22*sin(t+n.i*1.3)+n.i*.52
   }
   this.smoke.forEach((p,i)=>{
    const f=(t*.217+i*.25)%1;p.position.set(.41+f*.82,4.35+f*1.92,-6.22);p.scale.setScalar(.18+f*.54);p.material.opacity=.58*(1-f)
   })
   for(let i=0;i<this.petals.count;i++){
    let a=this.dummy,q=(t*.13+i*.376)%1;a.position.set((i*9.34)%32-16+sin(3*q+i),5.8*(1-q),i*7.41%12-6+cos(t+i));a.rotation.set(i+t,.9*t,i);a.scale.set(1.2,.37,.72);a.updateMatrix();this.petals.setMatrixAt(i,a.matrix)
   }
   this.petals.instanceMatrix.needsUpdate=true
  }
  this.gesture();this.setCamera(dt);this.update(this)
  this.r.render(this.world,this.cam)
  if(!this.first){this.first=true;requestAnimationFrame(t=>this.frame(t))}else requestAnimationFrame(this.frame)
 }
}
