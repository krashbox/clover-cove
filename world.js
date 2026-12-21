import * as T from 'three'
import {group,box,ball,rod,batch,leaf,shade,bloom,buildCove} from './island'
import {all,regions,links,caches,clamp} from './atlas'
import forest from './zones/forest'
import marsh from './zones/marsh'
import peak from './zones/peak'
import garden from './zones/garden'
import beach from './zones/beach'
import springs from './zones/springs'
const makers={forest,marsh,peak,garden,beach,springs}
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const mx=15.6,mz=9.34
function grass(r){
 const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=768
 const ctx=canvas.getContext('2d');ctx.translate(640,384);ctx.scale(40,40)
 const random=rng(83+r.x*100+r.z),snow=r.id==='peak',sand=r.id==='beach',night=r.id==='marsh'
 ctx.fillStyle=r.land;ctx.fillRect(-16,-9.6,32,19.2)
 function dot(x,z,w,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,z,w,h,0,0,TAU);ctx.fill()}
 for(let i=0;i<420;i++)dot(random()*32-16,random()*20-10,random()*1.5+.34,random()*.67+.29,['#fdffef1e','#ffffea19','#3776500c'][i%3])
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
 ctx.lineCap='round';ctx.lineJoin='round'
 for(let [width,col] of [[2.88,'#72543c16'],[2.78,r.trim],[2.59,r.path]]){
  ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke(shape)
 }
 for(let i=0;i<2250;i++){
  const x=random()*32-16,z=random()*19-9.5
  dot(x,z,.025+random()*.07,.02+random()*.046,i%4?'#ffffe665':'#745a3b19')
 }
 for(let side of [-1,1]){
  let x=side*8.75
  if(!links.some(e=>e.v&&e.x===r.x+x&&e.from===r)){
   // Curving trails of flat stepping stones lead into the quiet bits of grass.
   for(let i=0;i<11;i++)dot(x-i*.33,2.16+.245*i+sin(i*.5)*.33,.096+random()*.085,.1,'#fffbdd78')
  }
 }
 // Sunlit band along the water's edge.
 ctx.lineWidth=.46;ctx.strokeStyle=r.trim;ctx.beginPath();ctx.roundRect(-15.58,-9.31,31.16,18.62,3.28);ctx.stroke()
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 return map
}
function island(r,p){
 // Smooth rolled lip, two bands of sandstone and a frothy white edge.
 const points=[]
 for(let i=0;i<4;i++){
  const dx=i===0||i===3?1:-1,dz=i<2?1:-1
  for(let j=0;j<=16;j++){
   const a=(i+j/16)*PI/2
   points.push([dx*(mx-3.3)+3.3*cos(a),dz*(mz-3.3)+3.3*sin(a),cos(a),sin(a)])
  }
 }
 let vertices=[0,0,0],uv=[.5,.5],index=[]
 for(let [x,z] of points){vertices.push(x,0,z);uv.push((x+16)/32,1-(z+9.6)/19.2)}
 for(let i=0;i<points.length;i++)index.push(0,(i+1)%points.length+1,i+1)
 const plane=new T.BufferGeometry()
 plane.setAttribute('position',new T.Float32BufferAttribute(vertices,3));plane.setAttribute('uv',new T.Float32BufferAttribute(uv,2));plane.setIndex(index);plane.computeVertexNormals()
 let top=new T.Mesh(plane,new T.MeshStandardMaterial({map:grass(r),roughness:1}));top.receiveShadow=true;p.add(top)
 const h=-r.h-.74,snow=r.id==='peak',night=r.id==='marsh'
 let layers=[[0,0,r.trim],[.14,-.08,r.trim],[.19,-.28,r.trim],[.18,-.3,snow?'#b5d3e2':night?'#736991':'#dfa06e'],[.14,h*.5-.12,snow?'#a5bfdf':night?'#726592':'#cf8558'],[.15,h+.14,snow?'#85a5d5':night?'#554e7b':'#c8856c'],[.3,h+.025,'#b1ecde'],[.67,h+.018,'#e9ffed'],[.8,h-.06,'#72d8d1']]
 let cols=[];vertices=[];index=[]
 const n=points.length
 for(let [i,[d,y,color]] of layers.entries()){
  let tint=new T.Color(color)
  for(let j=0;j<n;j++){
   let [x,z,nx,nz]=points[j];vertices.push(x+d*nx,y,z+d*nz);cols.push(...tint.toArray())
   if(i){let a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;index.push(a,b,a+n,b,b+n,a+n)}
  }
 }
 let walls=new T.BufferGeometry();walls.setIndex(index)
 for(let [name,v] of [['position',vertices],['color',cols]])walls.setAttribute(name,new T.Float32BufferAttribute(v,3))
 walls.computeVertexNormals()
 const lip=new T.Mesh(walls,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));lip.receiveShadow=true;p.add(lip)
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
function water(world){
 const nightSea=new T.Color('#444d89'),surf=new T.Mesh(new T.PlaneGeometry(220,220),new T.MeshStandardMaterial({color:'#56c9ce',roughness:.64}));surf.position.y=-.74;surf.rotation.x=-PI/2
 surf.receiveShadow=true;world.add(surf)
 const p=group(world),rnd=rng(572)
 for(let i=0;i<912;i++){
  let x=rnd()*130-65,z=rnd()*102-51
  ball(p,i%4?'#91e5df':'#d8ffeb',x,-.731,z,.25+rnd()*.96,.018,.073+rnd()*.12,6)
 }
 batch(p);p.children[0].castShadow=p.children[0].receiveShadow=false
 return (t,dark)=>{surf.material.color.set('#56c9ce').lerp(nightSea,dark);p.position.x=sin(t*.72)*.17;p.position.z=cos(t*.85)*.17}
}
export function buildWorld(scene,house){
 const world=scene.cove,sea=water(world),areas={},collectibles=[]
 for(const r of all){
  const parent=group(world,r.x,r.h,r.z)
  island(r,parent)
  const env=group(parent)
  areas[r.id]={parent,env,r,act:null}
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
  planks.visible=!scene.nook
  const d=Math.max(Math.abs(x-regions.marsh.x)-12,Math.abs(z-regions.marsh.z)-6.6)
  let dark=clamp(1-d/6,0,1)
  scene.sun.color.copy(sun).lerp(moon,dark);scene.sun.intensity=1.94-dark*.55
  scene.ambient.color.set(0xfff9f2).lerp(dusk,dark*.72)
  scene.world.background.copy(sky).lerp(dusk,dark);scene.world.fog.color.copy(scene.world.background)
  for(let a of Object.values(areas)){
   let rx=x-a.r.x,rz=z-a.r.z
   let near=Math.abs(rx)<(scene.w/scene.h>1.9?33:28)&&rz<24&&rz> -15.6
   // Keep distant shorelines behind bridges. The taller scenery fades into the fog.
   a.parent.visible=Math.abs(rx)<47&&rz>-16&&rz<39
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
  sea(t,dark)
 }
}
