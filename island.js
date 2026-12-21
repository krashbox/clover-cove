import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const TAU=Math.PI*2, c=new T.Color(), mats={}, geom={};
const wood='#b97046',oak='#d88b50',milk='#fff3d7',mint='#4fbda0',rose='#f56867',pink='#f7a8ac'
let seed=31937;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const shore=x=>6.48-.008*x*x+.41*Math.sin(x*.64-.5)+.63*Math.cos(x*.36)
export function group(p,x=0,y=0,z=0,r=0){
 const g=new T.Group();p?.add(g);g.position.set(x,y,z);g.rotation.y=r;return g
}
function mesh(p,geo,col,x,y,z){
 const a=new T.Mesh(geo,mats[col]??=new T.MeshStandardMaterial({color:col,roughness:.84}));a.position.set(x,y,z);p.add(a);a.castShadow=a.receiveShadow=true;return a
}
export function ball(p,col,x,y,z,w,h=w,d=w,n=12){
 const b=mesh(p,geom[n]??=new T.SphereGeometry(.5,n,Math.max(6,Math.floor(n*.64))),col,x,y,z);b.scale.set(w,h,d);return b
}
export function box(p,col,x,y,z,w,h,d,round=.06){
 const k=[w,h,d,round].join('/');
 return mesh(p,geom[k]??=round?new RoundedBoxGeometry(w,h,d,1,round):new T.BoxGeometry(w,h,d),col,x,y,z)
}
export function rod(p,col,x,y,z,t,b,h,n=14){
 return mesh(p,geom[[t,b,h,n]]??=new T.CylinderGeometry(t,b,h,n),col,x,y,z)
}
// Merge the clay miniatures into a few vertex-coloured draw calls, keeping smooth normals.
export function batch(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),ps=[],ns=[],cs=[],ix=[],v=new T.Vector3(),mat=new T.Matrix4(),nm=new T.Matrix3()
 root.traverse(o=>{
  if(!o.isMesh)return
  const {position,normal,color}=o.geometry.attributes,idx=o.geometry.index,base=ps.length/3
  mat.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mat);
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(mat);ps.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,i).applyNormalMatrix(nm);ns.push(v.x,v.y,v.z);
   c.copy(o.material.color);if(color)c.multiply(new T.Color(color.getX(i),color.getY(i),color.getZ(i)));cs.push(c.r,c.g,c.b)
  }
  for(let i=0;i<(idx?idx.count:position.count);i++)ix.push(base+(idx?idx.getX(i):i))
 })
 const g=new T.BufferGeometry()
 for(const [key,array] of Object.entries({position:ps,normal:ns,color:cs}))g.setAttribute(key,new T.Float32BufferAttribute(array,3))
 g.setIndex(ix)
 const b=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.84}));b.castShadow=b.receiveShadow=true;root.clear();root.add(b);return root
}
export function shade(p,x,z,sx,sz=sx,a=.34,y=.012){
 if(!shade.map){
  const t=document.createElement('canvas');t.width=t.height=96
  const ctx=t.getContext('2d'),d=ctx.createRadialGradient(48,48,0,48,48,48);
  d.addColorStop(0,'#fff');d.addColorStop(.4,'#ffffffae');d.addColorStop(.8,'#ffffff23');d.addColorStop(1,'#ffffff00')
  ctx.fillStyle=d;ctx.fillRect(0,0,96,96);shade.map=new T.CanvasTexture(t)
 }
 const s=new T.Mesh(geom.plane??=new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shade.map,color:0x653129,transparent:true,opacity:a,depthWrite:false}))
 s.rotation.x=-Math.PI/2;s.position.set(x,y,z);s.scale.set(sx,sz,1);p.add(s);return s
}
export function leaf(p,x,y,z,k,r,col='#56ae53'){
 const a=ball(p,col,x,y,z,k*.46,k,k*.31,8);a.rotation.z=r;return a
}
export function sprig(p,x,y,z,k){
 leaf(p,x+k*.18,y+k*.3,z,k,.0-1.05,'#53ad55');leaf(p,x-k*.18,y+k*.38,z,k*.87,.81,'#73c34c')
}
export function bloom(p,x,y,z,s,col=milk){
 const a=group(p,x,y,z);a.scale.setScalar(s);a.rotation.x=-.93
 for(let i=0;i<5;i++)ball(a,col,Math.sin(i*TAU/5)*.105,Math.cos(i*TAU/5)*.105,0,.151,.151,.098,8)
 ball(a,'#ffb51d',0,0,.056,.144,.144,.082,10)
}
function tree(p,x,z,scale,type=0){
 const a=group(p,x,0,z,rand()*.6-.3);a.scale.setScalar(scale)
 rod(a,'#ae6443',0,1.08,0,.22,.36,2.1)
 for(let i of [-1,1]){
  rod(a,'#ae6443',i*.31,1.25,0,.14,.19,1.1).rotation.z=-i*.7
  ball(a,'#b66c49',i*.26,.08,0,.55,.38,.39).rotation.z=-i*.33
 }
 const pal=[['#4eba63','#73cc65','#8dd45c','#65c558'],['#f597ac','#ffafbf','#ffbdc6','#ffa8b6'],['#5fbf93','#4db887','#78ca87','#6ccb8b']][type]
 const parts=[[0,2.65,0,3.15,2.66,2.87],[-.91,2.36,.11,1.68,1.71,1.93],[.92,2.43,.1,1.82,1.71,2.05],[.05,3.39,-.15,2.24,1.78,2.24],[-.06,2.2,.7,2.2,1.39,1.66]]
 for(let i=0;i<parts.length;i++)ball(a,pal[[0,1,3,2,1][i]],...parts[i],18)
 for(let i=0;i<7;i++){
  let t=i*2.19,r=1.45
  const y=2.33+(i%3)*.47,xx=Math.sin(t)*r,zz=Math.cos(t)*r
  if(type===0&&zz>-.65){
   ball(a,'#ff9836',xx,y,zz,.44,.44,.44,14);leaf(a,xx+.07,y+.218,zz,.28,-1.15,'#4b9c45')
  }else if(type===1)bloom(a,xx,y,zz,.88,'#ffebda')
 }
}
function fence(p,x1,x2,z){
 const n=Math.ceil((x2-x1)/1.37)
 for(let i=0;i<=n;i++){
  let x=x1+i*(x2-x1)/n;box(p,'#ffedce',x,.45,z,.24,.97,.22,.08)
  box(p,'#fff5e8',x,.93,z,.28,.13,.26)
 }
 for(let y of [.27,.64])box(p,'#fce3ba',(x1+x2)/2,y,z-.06,x2-x1,.145,.14,.04)
}
function bush(p,x,z,s=1){
 for(let i=-1;i<2;i++)ball(p,['#60bd68','#76c556','#59b66b'][i+1],x+i*.56*s,s*.32,z+rand()*.12,s*(1+rand()*.27),s*(.95-Math.abs(i)*.21),s)
 for(let i=0;i<4;i++)bloom(p,x+(rand()*1.6-.8)*s,s*(.44+rand()*.22),z+s*.44,s*.82,i%2?pink:milk)
}
function stall(p,x,z){
 let a=group(p,x,0,z,.16)
 for(let i of [-1,1]){
  box(a,wood,i*1.52,1.34,0,.18,2.68,.18)
  rod(a,'#73462e',i*1.28,.48,.03,.48,.48,.19,22).rotation.z=Math.PI/2
  rod(a,oak,i*1.28,.48,.03,.34,.34,.21,22).rotation.z=Math.PI/2
 }
 box(a,oak,0,.75,0,3.42,.58,1.38);box(a,wood,0,1.05,0,3.63,.13,1.57)
 for(let i=-4;i<=4;i++){
  const col=i%2?milk:mint
  box(a,col,i*.425,2.75,0,.45,.17,2.16).rotation.x=.24
  box(a,col,i*.425,2.36,1,.44,.46,.18,.09)
  ball(a,col,i*.425,2.17,1,.44,.37,.18)
 }
 for(let i=-1;i<=1;i++){
  box(a,'#e7ab63',i*1.07,1.19,.04,1.04,.28,1.04)
  for(let j=0;j<5;j++)ball(a,['#fb5456','#ff9a21','#9ac745'][i+1],i*1.07+(j%2-.5)*.44+(j===4?.2:0),j===4?1.7:1.41,Math.floor(j/2)*.42-.18-(j===4?.6:0),.43)
 }
}
function littleLibrary(p,x,z){
 const a=group(p,x,0,z,-.14)
 for(let i of [-1,1])box(a,wood,i*.86,.54,0,.28,1.1,.35)
 box(a,oak,0,1.89,-.38,2.67,2.14,.22)
 for(let i of [-1,1]){
  box(a,'#f4c37e',i*1.27,1.86,0,.17,2.12,1.08)
  box(a,'#49a499',i*.75,3.2,0,1.82,.24,1.59,.098).rotation.z=-i*.46
 }
 for(let i=0;i<3;i++)box(a,'#efae64',0,.92+i*.94,0,2.78,.16,1.09)
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){
  let h=.51+rand()*.26;let b=group(a,(i-4)*.25,1.02+.94*j,.02);box(b,[rose,milk,'#73b6c9',mint,'#ed8953','#fed960'][Math.floor(rand()*6)],0,h/2,0,.235,h,.74,.03)
  box(b,'#ffdd9c',0,h*.75,.37,.21,.044,.02,0)
 }
 for(let i=0;i<2;i++)ball(a,'#f8cd69',.13*(i?1:-1),3.08,.44,.32,.42,.1).rotation.z=i?-.62:.62
}
export function mailbox(p,x,z){
 const a=group(p,x,0,z,-.27)
 box(a,wood,0,.55,0,.2,1.1,.2)
 box(a,rose,0,1.23,0,.73,.66,.8,.17)
 box(a,'#cc5243',0,1.23,.403,.62,.54,.06,.11)
 box(a,'#7e3934',0,1.31,.44,.4,.08,.06)
 box(a,'#ffc64d',.4,1.57,0,.066,.6,.075)
 box(a,'#ffd060',.4,1.79,.12,.067,.2,.27)
 ball(a,'#fdf2cf',0,1.12,.444,.09)
}
export function pickup(type){
 const p=group()
 if(type==='orange'){
  ball(p,'#ff9224',0,.32,0,.63,.59,.62,18)
  leaf(p,.11,.64,0,.4,-1.12,'#63b841')
  rod(p,wood,0,.61,0,.024,.043,.14)
 }else if(type==='flower'){
  for(let i of [-1,0,1]){
   rod(p,'#74a833',i*.1,.24,.02,.028,.037,.44,6).rotation.z=-i*.38
   bloom(p,i*.2,i?.42:.61,i?.07:0,1.24,i?milk:'#ff9fba')
  }sprig(p,0,0,.09,.48)
 }else if(type==='wood'){
  for(let i=0;i<3;i++){
   let a=group(p,0,.12+(i===2?.16:0),i===2?0:(i-.5)*.24,.42);a.rotation.z=Math.PI/2
   rod(a,wood,0,0,0,.116,.123,.83,9);rod(a,'#ffda9a',0,0,0,.101,.101,.842,9)
  }
  box(p,'#faac52',.03,.193,0,.16,.42,.46)
 }else if(type==='leaf'){
  sprig(p,0,.02,0,.73);leaf(p,0,.38,-.02,.73,.06,'#86c247')
 }else{
  const a=group(p,0,.1,.1);a.rotation.x=-.42
  for(let i=-3;i<=3;i++){let b=group(a);b.rotation.z=i*.29;ball(b,i%2?'#ffa8a7':'#ffd6c4',0,.24,0,.19,.55,.21)}
  ball(a,'#ffab98',0,.04,0,.39,.17,.23)
 }
 return batch(p)
}
export function buildCove(world,house){

 const forest=group(world),garden=group(world)
 const shadows=[]
 function plant(x,z,k,t=0){tree(forest,x,z,k,t);shadows.push([x,z,k*2.1,k*1.54,.27])}
 for(let x of [-13,-6,-3,0,3,5.5,12.6])plant(x,-7.56,1+rand()*.2,x===3?1:2)
 ;[[-5.72,-3.54,1.14,0],[4.85,-3.96,1.22,1],[14.3,-5.33,1.03,0],[-14.62,-4.9,1.32,1]].forEach(args=>plant(...args))
 fence(garden,-6.95,-3.08,-3.66);fence(garden,1.46,6.99,-3.72);fence(garden,11.79,14.94,-2.88);fence(garden,-14.85,-12.82,-3.02)
 const bushes=[[-4.53,-2.89,.94],[3.32,-2.94,1.1],[5.68,-3.16,.92],[-14.51,-2.71,.63],[14.23,-2.48,.7],[15,2.6],[-13.53,2.68],[11,4.4,.83],[-10.49,4.2,.75]]
 for(let [x,z,k=1] of bushes){bush(garden,x,z,k);shadows.push([x,z,k*2.8,k*1.69,.23])}
 stall(garden,-12.18,-4.11);littleLibrary(garden,11.87,-3.86);mailbox(garden,2.06,-2.24)
 house.position.set(-1.17,0,-5.55);house.rotation.y=.145;world.add(house)
 shadows.push([-1.17,-5.33,8,7.33,.57],[-12.18,-4,5.7,3.45,.33],[11.87,-3.77,3.8,2.45,.35],[2.06,-2.24,1.23,.89,.3])
 for(let s of shadows)shade(world,...s)
 for(let i=0;i<115;i++){
  let x=rand()*29-14.5,z=rand()*(shore(x)+2.45)-3.7
  if(z>-.82&&z<2.94||Math.abs(x+1)<1.44&&z<1||Math.abs(x-7.55)<1.08)continue
  if(i%3===0)bloom(garden,x,.11,z,.57+rand()*.58,[milk,'#ffc454','#ff8c9d'][i%7%3])
  else sprig(garden,x,0,z,.18+rand()*.17)
 }
 for(const [x,z] of [[-3.53,3.49],[3.83,3.18],[-6.07,-1.74],[2.8,-1.29],[-2.89,-1.5],[-12,.99],[13,2.9],[7.12,3.66],[-.3,5.22]]){
  for(let j=0;j<3;j++){const k=rand()*.32+.76,dx=(j-1)*.37,dz=j===1?-.23:.08;bloom(garden,x+dx,.16,z+dz,k,j===1?'#ffb743':milk);leaf(garden,x+dx-.14,.085,z+dz,.33,.86)}
 }
 batch(forest);batch(garden)
}
// Enamel bowl and little pieces of breakfast for Porter's morning delivery.
export function breakfast(){
 const p=group()
 rod(p,'#67bbac',0,.128,0,.371,.284,.221,32)
 rod(p,'#fff4d8',0,.22,0,.374,.38,.055,32)
 rod(p,'#8c5741',0,.251,0,.332,.32,.012,28)
 for(let i=0;i<22;i++){
  const a=i*2.4,r=Math.sqrt(i/23)*.286
  ball(p,['#c08044','#a6653a','#dda04a'][i%3],Math.sin(a)*r,.342-.28*r,Math.cos(a)*r,.115,.115,.115,7)
 }
 ball(p,'#fff4d8',0,.124,.337,.13,.081,.044,12)
 return batch(p)
}
