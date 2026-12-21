// World coordinates are continuous across all twelve crossings. South is +Z.
export const regions={
 village:{name:'Clover Village',x:0,z:0,h:0,icon:'home',land:'#aeda73',trim:'#ffe39c',path:'#fbe3a0',accent:'#ef8670',label:'Village',intro:'Sarah’s cottage, the fruit cart and a little library.'},
 forest:{name:'Fernwood Forest',x:-35,z:0,h:1.15,icon:'leaf',land:'#78c681',trim:'#d6cb79',path:'#eac182',accent:'#40895a',label:'Forest',intro:'Look for a ladder where the waterfall meets the trees.'},
 springs:{name:'Mandarin Springs',x:35,z:0,h:.65,icon:'orange',land:'#98db9b',trim:'#ffdaa0',path:'#ffe2ad',accent:'#f4a047',label:'Springs',intro:'Follow the smell of oranges past the wind chimes.'},
 peak:{name:'Snowdrop Peak',x:-17.5,z:-26,h:3.15,icon:'star',land:'#d8eff8',trim:'#f2fcff',path:'#b9daed',accent:'#699bd1',label:'Peak',intro:'A snowy path leads to the warmest window on the island.'},
 garden:{name:'Reading Garden',x:17.5,z:-26,h:1.85,icon:'journal',land:'#abdda5',trim:'#c7d593',path:'#f7dac3',accent:'#cb80ab',label:'Garden',intro:'A library under the roses. Take as long as you like.'},
 beach:{name:'Fort Walton Beach',x:-17.5,z:26,h:-.16,icon:'shell',land:'#fffdf9',trim:'#fffdfa',path:'#f8f2e6',accent:'#e29162',label:'Beach',intro:'Follow the white sand past the lighthouse to the Island Pier.'},
 marsh:{name:'Moonlight Marsh',x:17.5,z:26,h:.14,icon:'clover',land:'#7983aa',trim:'#9cace5',path:'#bdabd1',accent:'#7762bb',label:'Marsh',intro:'It’s always twilight here. Someone is singing by the pond.'}
}
export const ids=Object.keys(regions)
for(let id of ids)regions[id].id=id
export const all=Object.values(regions)
export const zones=all.slice(1)
export const links=[
 ['forest','village'],['village','springs'],['peak','garden'],['beach','marsh'],
 ['peak','forest'],['peak','village'],['garden','village'],['garden','springs'],
 ['forest','beach'],['village','beach'],['village','marsh'],['springs','marsh']
].map(([a,b])=>{
 const from=regions[a],to=regions[b],v=from.x!==to.x&&from.z!==to.z
 return {a,b,from,to,v,x:(from.x+to.x)/2,z:(from.z+to.z)/2,span:v?8:4.3}
})
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export function district(x,z){
 let best=1e9,area
 for(let r of all){
  const dist=Math.max(0,Math.abs(x-r.x)-15.5)**2+Math.max(0,Math.abs(z-r.z)-9)**2
  if(dist<best){best=dist;area=r}
 }
 return area
}
// All beach coordinates below are relative to the lighthouse district.
const beach=regions.beach
export const beachProps=[
 ['parasol',-9.8,6.1,1.88],['parasol',10.5,6.1,1.88],
 ['lifeguard',4.9,6.95,1.55],['dune',-5.1,5.5,1.08],['dune',8,6.7,1.08]
]
const duneLine=5.4,sandHalfWidth=13.45,sandEdge=12.72,railStart=9.8,railOutside=2.1
const rampStart=10.1,rampEnd=14.9,pierHalfWidth=1.11,platformHalfWidth=3.03,platformStart=23.9,pierEnd=27
// Separate the two strips beside the elevated ramp from its walking surface.
// A clear route across the sand can only enter the pier at the foot of the ramp.
const shoreRects=[
 [-sandHalfWidth,duneLine,sandHalfWidth,railStart],
 [-sandHalfWidth,railStart,-railOutside,sandEdge],[railOutside,railStart,sandHalfWidth,sandEdge],
 [-pierHalfWidth,railStart,pierHalfWidth,pierEnd],[-platformHalfWidth,platformStart,platformHalfWidth,pierEnd]
].map(([x0,z0,x1,z1])=>[beach.x+x0,beach.z+z0,beach.x+x1,beach.z+z1])
const onShore=(x,z)=>shoreRects.some(([x0,z0,x1,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1)
const furniture=beachProps.map(([,u,w,r])=>[beach.x+u,beach.z+w,r*r-1e-9])
export function ground(x,z){
 const u=Math.abs(x-beach.x),w=z-beach.z
 if(w>=rampStart&&w<=pierEnd&&u<=(w>=platformStart?platformHalfWidth:pierHalfWidth)+1e-9){
  return beach.h+.03+.91*clamp((w-rampStart)/(rampEnd-rampStart),0,1)
 }
 for(let e of links){
  const along=e.v?z-e.z:x-e.x,side=e.v?x-e.x:z-e.z
  if(Math.abs(along)<=e.span/2&&Math.abs(side)<=1.8){
   let f=along/e.span+.5
   return e.from.h*(1-f)+e.to.h*f+.21*Math.sin(Math.PI*f)+.054
  }
 }
 return district(x,z).h
}
const shoreX=15.08,shoreZ=8.82,backLine=-1.98,laneX=8.75,laneRadius=1.21
const deckRadius=1.08,runupX=.53,runupZ=.6
export const passable=(x,z)=>{
 if(z>=beach.z&&Math.abs(x-beach.x)<=shoreX){
  for(const [px,pz,r2] of furniture)if((x-px)**2+(z-pz)**2<r2)return false
  if(onShore(x,z))return true
 }
 for(let r of all){
  const u=Math.abs(x-r.x),w=z-r.z
  if(u>shoreX||Math.abs(w)>shoreZ)continue
  if(w<backLine&&Math.abs(u-laneX)>laneRadius)return false
  return Math.hypot(Math.max(0,u-12),Math.max(0,Math.abs(w)-5.7))<3.16
 }
 for(let b of links){
  if(Math.abs(x-b.x)<=(b.v?deckRadius:b.span/2+runupX)&&Math.abs(z-b.z)<=(b.v?b.span/2+runupZ:deckRadius))return true
 }
 return false
}
export const overland=(x,z)=>{
 if(z>=beach.z+duneLine&&onShore(x,z))return beach
 for(let r of all)if(Math.abs(x-r.x)<=15.05&&Math.abs(z-r.z)<=8.71)return r
}
export const waypoints = zones.flatMap(r=>[-12.1,0,12.1].map((x,i)=>({id:'look:'+r.id+':'+i,area:r.id,slot:i,x:x+r.x,z:r.z-3.36,y:r.h+(i===1?1.83:1.1),size:i===1?4.38:2.96})))
const coves={
 forest:[[-13.1,5.9],[3.77,7.64]],springs:[[-5.3,5.43],[13.4,6.34]],peak:[[-5.4,4.9],[11.9,6.6]],
 garden:[[-12.14,6.7],[5.8,5.58]],beach:[[-2.62,7.44],[13.36,4.84]],marsh:[[-11.54,5.5],[2.8,7.2]]
}
export const caches=zones.flatMap(r=>coves[r.id].map(([x,z],i)=>({id:'hide:'+r.id+':'+i,area:r.id,slot:i,x:x+r.x,z:z+r.z,y:r.h+.32,size:1.1})))
export const neighbors={
 sarah:[0,1.66,.07],porter:[1.73,1.5,-.25],capy:[-2.34,.54,.3],rob:[-10.53,-.29,.28],
 donnie:[5.49,-1.08,-.24],bunny:[19.8,-25.12,-.33],mom:[-19.88,26.4,.2],taryn:[-12.79,.85,.33],
 sammy:[-15.18,-24.94,-.38],bumi:[-37.27,1.1,.28]
}
export const extraSupplies=zones.flatMap((r,j)=>[[-13,1.95],[-6.08,-1.12],[4.3,3.25],[7.02,.77],[12.2,1.53]].map(([x,z],i)=>[['wood','leaf','flower','shell','orange'][(i+j)%5],x+r.x,z+r.z]))
// Clip the original beach at the two rounded corners where its narrower
// extension begins. This prevents a smoothed path cutting through the surf.
const joinZ=5.7+Math.sqrt(3.16**2-(sandHalfWidth-12)**2)
const walkRects=[...shoreRects]
for(const r of all){
 walkRects.push([r.x-shoreX,r.z+backLine,r.x+shoreX,r.z+(r===beach?joinZ:shoreZ)])
 for(const side of [-1,1]){
  const cx=r.x+side*laneX
  walkRects.push([cx-laneRadius,r.z-shoreZ,cx+laneRadius,r.z])
 }
}
for(const e of links){
 const halfX=e.v?deckRadius:e.span/2+runupX,halfZ=e.v?e.span/2+runupZ:deckRadius
 walkRects.push([e.x-halfX,e.z-halfZ,e.x+halfX,e.z+halfZ])
}

// Exact segment visibility. Advance to the furthest exit of any rectangle
// containing the current point. All bridge mouths are on flat sides of the
// shore, so endpoints on land also keep chords inside its rounded corners.
const blockers=[],clearance=.96,clearanceSq=clearance*clearance-1e-9
function clear(x,z,tx,tz){
 const dx=tx-x,dz=tz-z,len2=dx*dx+dz*dz
 for(const obstacle of blockers){
  const ax=obstacle[0]-x,az=obstacle[1]-z
  const f=len2?clamp((dx*ax+dz*az)/len2,0,1):0
  if((ax-dx*f)**2+(az-dz*f)**2<obstacle[2])return false
 }
 let f=0
 while(f<1){
  const u=x+dx*f,v=z+dz*f
  let next=f
  for(const box of walkRects){
   if(u<box[0]-1e-10||v<box[1]-1e-10||u>box[2]+1e-10||v>box[3]+1e-10)continue
   const exitX=dx===0?1:((dx>0?box[2]:box[0])-x)/dx
   const exitZ=dz===0?1:((dz>0?box[3]:box[1])-z)/dz
   next=Math.max(next,Math.min(exitX,exitZ))
   if(next>=1-1e-10)return true
  }
  if(next<=f)return false
  f=next
 }
 return true
}

// Grid search supplies the initial route. A center-to-center edge can graze
// a circular footprint between cells, so pad its radius by half a step in
// quadrature. Diagonals may only cross a fully open cell.
// Keep the old grid origin and extend the south edge past the pier by one snap radius.
const unit=.4,originRow=94,W=265,H=originRow+Math.ceil((beach.z+pierEnd)/unit)+6,N=W*H
const fx=i=>(i%W-132)*unit,fz=i=>(Math.floor(i/W)-originRow)*unit
const index=(x,z)=>(Math.round(z/unit)+originRow)*W+Math.round(x/unit)+132
const nav=new Uint8Array(N),parent=new Int32Array(N),q=new Int32Array(N)
const directions=[1,-1,W,-W,W+1,-W-1,W-1,1-W]
for(let i=0;i<N;i++)nav[i]=+passable(fx(i),fz(i))
function block(x,z,r2){
 blockers.push([x,z,r2])
 const seed=index(x,z),range=Math.ceil(Math.sqrt(r2)/unit)+1
 for(let j=-range;j<=range;j++)for(let u=-range;u<=range;u++){
  const i=seed+j*W+u
  if((fx(i)-x)**2+(fz(i)-z)**2<r2+unit*unit/4)nav[i]=0
 }
}
export function obstacles(layout){
 for(const [k,[x,z]] of Object.entries(layout))if(k!=='sarah')block(x,z,clearanceSq)
}
obstacles(neighbors)
for(const obj of furniture)block(...obj)
function snap(x,z){
 const seed=index(x,z)
 if(nav[seed]&&clear(x,z,fx(seed),fz(seed)))return seed
 let best=Infinity,out
 for(let j=-5;j<=5;j++)for(let u=-5;u<=5;u++){
  const i=seed+u+j*W
  if(!nav[i])continue
  const d=(fx(i)-x)**2+(fz(i)-z)**2
  if(d<best&&clear(x,z,fx(i),fz(i))){best=d;out=i}
 }
 return out
}
function canStand(x,z){
 if(!passable(x,z))return false
 for(let p of blockers)if((x-p[0])**2+(z-p[1])**2<p[2])return false
 return true
}
export function path(x,z,tx,tz){
 if(!Number.isFinite(tx)||!Number.isFinite(tz))return []
 // Tapping an inaccessible spot stops at the near edge of the obstacle.
 if(!canStand(tx,tz)){
  const n=Math.max(1,Math.ceil(Math.hypot(tx-x,tz-z)/.15))
  for(let j=n-1;j>=0;j--){
   const a=x+(tx-x)*j/n,b=z+(tz-z)*j/n
   if(canStand(a,b)){tx=a;tz=b;break}
  }
 }
 if(clear(x,z,tx,tz))return [[tx,tz]]
 const a=snap(x,z),b=snap(tx,tz)
 if(a==null||b==null)return []
 let len=1
 parent.fill(-1);parent[a]=a;q[0]=a
 for(let k=0;k<len&&parent[b]===-1;k++){
  const i=q[k]
  for(let d of directions){
   const j=i+d
   if(!nav[j]||parent[j]!==-1)continue
   if(Math.abs(d)>1&&Math.abs(d)!==W){
    const step=d>0?W:-W
    if(!nav[i+step]||!nav[j-step])continue
   }
   parent[j]=i;q[len++]=j
  }
 }
 if(parent[b]===-1)return []
 // Include both snapped endpoints. Departing from a narrow bridge or a
 // neighbor's side can require a short initial move before turning.
 const pts=[[tx,tz]]
 for(let j=b;j!==a;j=parent[j])pts.push([fx(j),fz(j)])
 pts.push([fx(a),fz(a)])
 pts.reverse()
 const out=[]
 for(let i=0;i<pts.length;){
  let j=i
  while(j+1<pts.length&&clear(x,z,pts[j+1][0],pts[j+1][1]))j++
  const pt=pts[j]
  out.push(pt);x=pt[0];z=pt[1];i=j+1
 }
 return out
}
