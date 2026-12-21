// White quartz drifts and beach vegetation. Local +Z is the front of each dune.
import * as T from 'three'
import {group,ball} from './island.js'

const {sin,cos,PI}=Math
const random=seed=>{
 let state=Math.imul(seed,0x6d2b79f5)>>>0
 return ()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
}
const V=(...p)=>new T.Vector3(...p)
const white=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.9})
const palette=new Map()
function paint(c){
 if(c.isColor)return c
 if(!palette.has(c))palette.set(c,new T.Color(c))
 return palette.get(c)
}

// Sweep an oval cross-section along the stem. The width axis is kept fixed
// on bent grass blades so the ribbon folds over instead of twisting.
function clay(parent){
 const p=[],c=[],ix=[]
 function point(v,color){
  const t=paint(color)
  p.push(v.x,v.y,v.z);c.push(t.r,t.g,t.b)
  return p.length/3-1
 }
 function join(a,b,n){
  for(let j=0;j<n;j++){
   const k=(j+1)%n
   ix.push(a+j,b+j,a+k,a+k,b+j,b+k)
  }
 }
 function sweep(rows,axis,n=4){
  let previous
  for(let i=0;i<rows.length;i++){
   const [o,w,d,col]=rows[i]
   const t=rows[Math.min(i+1,rows.length-1)][0].clone().sub(rows[Math.max(i-1,0)][0]).normalize()
   const b=axis.clone().cross(t).normalize(),a=t.clone().cross(b)
   const start=p.length/3
   for(let j=0;j<n;j++){
    const f=2*PI*j/n
    point(o.clone().addScaledVector(a,w*cos(f)).addScaledVector(b,d*sin(f)),col)
   }
   if(i)join(previous,start,n)
   previous=start
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setIndex(ix);g.computeVertexNormals()
  const m=new T.Mesh(g,white)
  m.castShadow=m.receiveShadow=true;parent.add(m)
 }
 return {point,ix,join,sweep,finish}
}

export function seaOats(parent,x,y,z,scale=1,seed=1){
 const rnd=random(seed),root=group(parent,x,y,z,(rnd()-.5)*.62)
 const {sweep,finish}=clay(root)
 root.scale.setScalar(scale)
 const wind=rnd()>.5?1:-1
 for(let i=0;i<9;i++){
  const a=i*2.4+.21*rnd(),dx=cos(a),dz=sin(a)
  const reach=.25+.16*rnd(),h=.39+.3*rnd(),width=.055+.027*rnd()
  const rows=[]
  for(let j=0;j<=4;j++){
   const t=j/4,r=.04+t*(.11+reach*t)
   const center=V(dx*r+t*t*wind*.06,h*t*(1.6-t)-.029,dz*r*.72)
   rows.push([center,width*[.52,1,.91,.51,.018][j],.019*(1.01-t),
    j===0?'#55834b':j>2?'#c7d96b':['#81bc63','#9cbe4b','#67a964'][i%3]])
  }
  sweep(rows,V(dz,0,-dx))
 }
 for(let i=-1;i<=1;i++){
  const h=(i?.78:1.07)+.072*rnd(),toward=i||wind,reach=i?.38+.127*rnd():.18
  const z0=i*.068
  const stem=t=>V(i*.044+toward*reach*t*t*t,h*t*(1.92-.92*t)-.014,z0+.043*sin(t*PI+i))
  sweep([0,.22,.43,.62,.75,.87,1].map(t=>[stem(t),.014,.014,t<.58?'#89a254':'#cb912d']),V(0,0,1))
  // Flat, pendent spikelets alternate on either side of a curving panicle.
  for(let j=0;j<5;j++){
   const t=.686+.0785*j,base=stem(t),side=j%2?1:-1
   const f=.78+.21*sin(j*.84),tip=V(toward*(.025+.041*j/4),-.155,side*.07).multiplyScalar(f)
   const seedColor=j%2?'#eda338':'#ffc04a'
   sweep([[0,.006],[.4,.044],[.8,.038],[1,.002]].map(([u,w])=>[
    base.clone().addScaledVector(tip,u),w*f,w*.65*f,u<.3?'#ffe59a':u>.75?'#dd862e':seedColor
   ]),V(1,0,0))
  }
 }
 finish()
 return root
}

function sandFence(mesh,w,d,surface,rand,side){
 const {point,join,sweep,ix}=mesh
 const n=Math.min(13,Math.ceil(w*2.32)),len=.54*w
 const rails=[[],[]]
 for(let i=0;i<n;i++){
  const u=i/(n-1),x=w*side*(u*.54-.14),z=d*(.15+.14*u+.055*sin(PI*u))
  const center=surface(x,z),y=center+.51+.081*rand()
  const halfWidth=.266*len/(n-1),lean=(rand()-.5)*.103
  const tint=['#c68e5f','#dda873','#d59b64','#bf875e'][Math.floor(rand()*4)]
  let start
  for(let k=0;k<3;k++){
   const top=k===2,b=halfWidth-(top?.009:0),r=top?.024:.033
   const ring=[[b,-.011],[b,.011],[b-.012,r],[.012-b,r],[-b,.011],[-b,-.011],[.012-b,-r],[b-.012,-r]]
   const row=ring.map(([a,f])=>point(V(x+a+(k?lean:0),k?y-(top?0:.017):center-.102,z+f+a*.24*side),
    top?'#f6cc95':k?tint:'#996443'))[0]
   if(k)join(start,row,8)
   start=row
  }
  for(let k=1;k<7;k++)ix.push(start,start+k+1,start+k)
  for(let j=0;j<2;j++){
   const yWire=center+.144+j*.243
   rails[j].push([V(x+.6*lean,yWire,z+.042),.013,.013,'#976348'])
  }
 }
 for(const rail of rails)sweep(rail,V(0,0,1))
}

function morningGlories(mesh,w,d,surface,side,rand,blossom){
 const {point,ix,join,sweep}=mesh
 const vine=[]
 for(let i=0;i<8;i++){
  const x=side*w*(.322-.043*i),z=d*(.198+.026*i+.022*sin(i*1.39))
  const y=surface(x,z)+.027
  const o=V(x,y,z)
  vine.push([o,.014,.014,'#7caa54'])
  const a=i===1||i===5?-1:side*(i%2?1:-1),s=.8+rand()*.3
  sweep([[0,.009],[.42,.09],[.72,.101],[1,.004]].map(([u,r])=>[
   o.clone().addScaledVector(V(.083*side,.092+.07*sin(u*PI),.15*a),u*s),s*r,.45*r,
   u<.6?'#49995d':'#8bc954'
  ]),V(1,0,0))
  if(i!==1&&i!==5)continue
  // A fluted trumpet with a white center and five soft creases.
  const center=o.clone().add(V(0,.09,.033)),k=i===1?1:.75
  let prev
  for(const [v,r,tint] of [[0,.027,'#ffedbb'],[.046,.071,'#fff5eb'],[.065,.149,blossom],[.051,.153,blossom],[-.017,.082,'#dd6ca7'],[-.08,.023,'#ffc6d7']]){
   let ring
   for(let j=0;j<15;j++){
    const a=j*2*PI/15,width=r*(1+.113*cos(a*5))*k,dy=v*k
    const idx=point(center.clone().add(V(width*cos(a),dy*.78-width*sin(a)*.626,dy*.626+width*sin(a)*.78)),tint)
    if(!j)ring=idx
   }
   if(prev!=null)join(ring,prev,15)
   else for(let j=1;j<14;j++)ix.push(ring,ring+j+1,ring+j)
   prev=ring
  }
 }
 sweep(vine,V(0,1,0))
}

export function dunes(parent,x,z,w,d,seed=1,fence=false,colors={}){
 const root=group(parent,x,0,z),rand=random(seed)
 const mesh=clay(root),{point,ix}=mesh
 const side=rand()<.5?1:-1,high=.414+rand()*.128,phase=PI*2*rand()
 const base=paint(colors.foot||'#eadaca'),sand=paint(colors.sand||'#fffdfa')
 function surface(px,pz){
  const a=2*px/w,b=2*pz/d
  const edge=Math.max(0,1-a*a-b*b)
  const ridge=.93+.094*sin(a*5.61+phase)+.12*cos(a*8.4+b*2.1+phase)-b*.11
  return Math.max(-.013,high*ridge*edge**1.36-.013)
 }
 const nx=18,nz=10
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const a=w*(i/nx-.5),b=d*(j/nz-.5),h=surface(a,b)
  const k=point(V(a,h,b),base.clone().lerp(sand,Math.min(1,.41+Math.max(h,0)*3.3)))
  if(i&&j)ix.push(k-nx-2,k-1,k-nx-1,k-nx-1,k-1,k)
 }
 if(fence)sandFence(mesh,w,d,surface,rand,side)
 morningGlories(mesh,w,d,surface,-side,rand,colors.blossom||(seed%3?'#fe8ebf':'#cd98f7'))
 for(const s of [-1,1]){
  const a=s*side*w*(s<0?.224:.26),b=d*(-.09+.135*rand())
  const h=surface(a,b),k=Math.min((1.4-h)/1.14,(s<0?.9:.66)+.084*rand(),d)
  seaOats(root,a,h-.023,b,k,Math.floor(rand()*1e8))
 }
 for(let i=0;i<3;i++){
  const a=(.19+.079*i)*w*side,b=(.39-.034*i+rand()*.036)*d
  const k=.112+rand()*.104
  ball(root,['#dfbda2','#fff9ee','#dbcdbe'][i],a,surface(a,b)+.024,b,k,k*.62,k*.8,6)
 }
 mesh.finish()
 return root
}
