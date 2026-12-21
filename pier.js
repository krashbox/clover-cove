// Local coordinates in the beach group. The walking surface rises over the
// dunes, then runs level out over the Gulf to a wider fishing platform.
import * as T from 'three'
import {group,box,ball,rod,batch,shade} from './island.js'

const pi=Math.PI, tau=pi*2, {sin,cos}=Math
const coral='#f95c4c',white='#fff6df', navy='#39556a',mint='#38ada7', ochre='#ebaf63'
const top=z=>.03+.91*Math.max(0,Math.min(1,(z-10.1)/4.8))
function detail(p,c,g,x=0,y=0,z=0){
 const m=new T.Mesh(g,{color:new T.Color(c)})
 p.add(m);m.position.set(x,y,z);return m
}
function tube(p,c,width,points,n=8,around=6){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 return detail(p,c,new T.TubeGeometry(path,n,width,around))
}
function torus(p,c,x,y,z,r,b,n=20){
 return detail(p,c,new T.TorusGeometry(r,b,7,n),x,y,z)
}
// Octagonal section for the bleached wood. Chamfered edges catch the light
// and leave a thin shadow between the boards, even at a small phone scale.
function board(p,c,x,y,z,w,h,d,b=.025){
 const v=[],idx=[]
 for(const u of [-w/2,w/2]){
  for(const [k,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
   if(k*j===1)v.push(u,k*h/2,j*(d/2-b),u,k*(h/2-b),j*d/2)
   else v.push(u,k*(h/2-b),j*d/2,u,k*h/2,j*(d/2-b))
  }
 }
 for(let j=0;j<8;j++){
  const n=(j+1)%8
  idx.push(j,n,n+8,j,n+8,j+8)
  if(j>0&&j<7)idx.push(0,j+1,j,8,j+8,j+9)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx)
 const flat=g.toNonIndexed();flat.computeVertexNormals()
 return detail(p,c,flat,x,y,z)
}
function lumber(p,x,z,endX,endZ,h,w,d,c){
 const dx=endX-x,dz=endZ-z,dy=top(endZ)-top(z)
 const m=board(p,c,x+dx/2,top(z)+h+dy/2,z+dz/2,Math.hypot(dx,dy,dz)+.028,w,d,.016)
 m.rotation.order='YXZ'
 m.rotation.y=-Math.atan2(dz,dx)
 m.rotation.z=Math.atan2(dy,Math.hypot(dx,dz))
}
function planks(p,start,end,width,n){
 const colors=['#dfa972','#e5b47f','#e9b884','#e4b17b','#dca976','#edbf8b','#e4ae78']
 const stride=(end-start)/n,slope=Math.atan((top(end)-top(start))/(end-start))
 for(let j=0;j<n;j++){
  const z=start+(j+.5)*stride,row=group(p,0,top(z),z)
  row.rotation.x=-slope
  board(row,colors[(j*3+Math.floor(j/4))%colors.length],0,-.067,0,width,.134,stride/cos(slope)-.005,.016)
  for(const k of [-1,1]){
   // Recessed brass pins and short grain streaks.
   rod(row,'#a47e60',k*(width/2-.387),.001,0,.029,.03,.005,7)
   if((j+k)%4!==0){
    const f=.5+.5*sin(j*51+k*61),x=k*(.11+f*(width*.5-.77))
    const c=j%3?'#d09b68':'#f7d4a0',l=.136+.234*(1-f),a=.089*k
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([x-l,.004,a,x,.004,a+.016,x+l,.004,a-.008,x,.004,a-.011],3))
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();detail(row,c,g)
   }
  }
 }
}
function light(p,x,z){
 const a=group(p,x,top(z)+.915,z)
 rod(a,navy,0,.098,0,.151,.13,.155,10)
 rod(a,'#ffdf8f',0,.269,0,.119,.119,.245,10)
 for(const k of [-1,1])for(const j of [-1,1])rod(a,navy,k*.084,.27,j*.084,.015,.015,.25,5)
 rod(a,mint,0,.422,0,.078,.199,.114,12)
 ball(a,ochre,0,.504,0,.103,.09,.103,8)
}
function post(p,x,z,large=false){
 const a=group(p,x,top(z),z)
 if(large){
  box(a,'#bdb7ab',0,-1.093,0,.425,1.959,.425,.046)
  box(a,'#819c90',0,-1.688,0,.441,.436,.441,.035)
  box(a,'#aaa69d',0,-.242,0,.507,.259,.507,.036)
 }
 box(a,'#d8d1bb',0,.304,0,.225,1.159,.225,.027)
 box(a,'#ab8765',0,.819,0,.269,.111,.269,.021)
 box(a,'#f3cf98',0,.89,0,.302,.079,.302,.025)
 if(large){
  for(const [h,c] of [[.176,mint],[.281,white]])box(a,c,0,h,0,.236,.089,.236,.013)
 }
}
function rail(p,x,z,xx,zz,n,supports){
 for(let j=0;j<n;j++){
  const dx=(xx-x)/n,dz=(zz-z)/n,u=x+dx*j,v=z+dz*j
  post(p,u,v,supports.includes(j))
  for(const [h,w,d,c] of [[.759,.132,.177,'#ce9257'],[.392,.107,.089,'#e2b37f'],[-.135,.21,.163,'#b77f57']])
   lumber(p,u,v,u+dx,v+dz,h,w,d,c)
 }
}
function lifering(p,x,z,angle){
 const a=group(p,x,top(z)+.444,z,angle)
 torus(a,coral,0,0,0,.31,.094,28)
 for(let i=0;i<4;i++){
  const q=group(a);q.rotation.z=pi*.25+i*pi/2-.23
  detail(q,white,new T.TorusGeometry(.31,.101,8,5,.46))
 }
 torus(a,'#f5d9a8',0,0,-.008,.444,.017,32)
 box(a,navy,0,.382,-.055,.094,.168,.11,.02)
}
function tackle(p,motion){
 // A rod bracketed to the outside of the pier. The float bobs at water level.
 const a=group(p,-3.46,.94,25.96)
 tube(a,navy,.027,[[.08,.45,0],[-.6,1.29,0],[-1.57,1.88,0],[-2.438,1.937,0]],13,7)
 tube(a,ochre,.052,[[.125,.379,0],[-.054,.65,0],[-.198,.844,0]],3,8)
 tube(a,coral,.035,[[-2.28,1.962,0],[-2.36,1.953,0],[-2.438,1.937,0]],3)
 rod(a,navy,-.272,.755,.047,.119,.119,.086,12).rotation.x=pi/2
 rod(a,mint,-.272,.755,.102,.09,.09,.053,12).rotation.x=pi/2
 ball(a,white,-.217,.737,.132,.076,.076,.06,8)
 rod(a,'#cadeda',-2.438,.284,0,.007,.007,3.311,6)
 const bob=group(motion,-5.898,-.58,25.96)
 ball(bob,coral,0,.045,0,.192,.295,.192,11)
 rod(bob,white,0,.092,0,.089,.1,.054,11)
 rod(bob,navy,0,.204,0,.024,.024,.088,7)
 batch(bob)
 return t=>{bob.position.y=-.549+.052*sin(t*2.48);bob.rotation.x=.106*sin(2*t)}
}
function pelican(p){
 // Cream crown, chocolate mantle, folded slate wings and a pendulous orange pouch.
 const perch=group(p,1.625,.94+.93,27.49,-2.34)
 const plum='#60433d',wing='#84706a',gold='#ffa747',eye='#3e2726'
 for(let k of [-1,1]){
  ball(perch,gold,k*.136,.046,.029,.243,.104,.313,10)
  for(let j=-1;j<=1;j++)ball(perch,gold,k*.136+j*.077,.052,.152,.085,.067,.124,8)
  rod(perch,plum,k*.136,.137,0,.056,.042,.18,8)
 }
 const torso=group(perch,0,.115,0)
 ball(torso,plum,0,.345,-.061,.853,.736,.959,17)
 ball(torso,'#eaddc3',0,.279,.104,.715,.576,.682,14)
 ball(torso,'#ffefd2',0,.564,.223,.511,.636,.402,14).rotation.x=-.29
 for(let k of [-1,1]){
  const side=group(torso,k*.358,.357,-.129,k*.14)
  ball(side,wing,0,.003,-.033,.268,.508,.821,14).rotation.x=.095
  for(let i=0;i<3;i++){
   const y=.104-i*.111
   ball(side,i===2?'#66514e':'#a78a77',k*.088,y,-.178-i*.04,.115,.135,.556-i*.059,9).rotation.x=-.136
   ball(side,'#c6a78c',k*.117,y,.018-i*.047,.062,.083,.125,8)
  }
  ball(torso,'#58474b',k*.085,.337,-.485,.264,.099,.42,10).rotation.x=.11
 }
 const head=group(torso,0,.782,.188)
 ball(head,white,0,.118,0,.793,.68,.732,20)
 const crown=group(head,0,.323,-.096)
 for(let i=-1;i<2;i++){
  const tip=ball(crown,'#ffda7b',i*.093,.071-Math.abs(i)*.015,-.057,.151,.145,.464-Math.abs(i)*.06,10)
  tip.rotation.y=-i*.27;tip.rotation.x=.265
 }
 const eyes=group(head,0,.136,.293)
 for(const k of [-1,1]){
  const x=k*.213
  ball(head,'#f4d398',x,.144,.264,.195,.213,.102,12)
  ball(head,'#f8aa83',k*.281,.047,.224,.117,.064,.061,9).rotation.y=k*.44
  ball(eyes,eye,x,0,0,.14,.156,.102,14)
  ball(eyes,'#fffdf1',x-.019,.029,.049,.046,.046,.027,9)
 }
 // Shape the bill from oval cross-sections. Both halves taper toward the hook,
 // but the lower half hangs well below the slender ridge of the upper mandible.
 function bill(c,stations){
  const v=[],idx=[],n=16
  for(const [i,[z,h,w,r]] of stations.entries()){
   for(let j=0;j<n;j++){
    const a=j*tau/n
    v.push(w*cos(a),h+r*sin(a),z)
    if(i){
     const ix=i*n+j,b=i*n+(j+1)%n
     idx.push(ix-n,b-n,ix,b-n,b,ix)
    }
   }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));geometry.setIndex(idx);geometry.computeVertexNormals()
  detail(head,c,geometry)
 }
 bill('#ec8653',[[.134,-.018,.13,.075],[.275,-.089,.213,.114],[.432,-.161,.182,.14],[.58,-.173,.141,.099],[.77,-.125,.073,.039],[.81,-.112,.022,.004]])
 bill('#ffbf54',[[.217,.041,.155,.058],[.314,.034,.234,.075],[.502,-.012,.182,.063],[.742,-.063,.105,.044],[.81,-.09,.071,.038],[.844,-.125,.042,.024],[.851,-.154,.002,.002]])
 for(const k of [-1,1])ball(head,'#b9623c',k*.118,.079,.392,.031,.015,.051,7)
 torus(perch,'#674b38',0,-.032,0,.148,.029,14).rotation.x=pi*.5
 for(const [part,child] of [[head,eyes],[torso,head],[perch,torso]]){
  part.remove(child);batch(part);part.add(child)
 }
 batch(eyes)
 return t=>{
  const dip=Math.pow(Math.max(0,sin(t*1.22)),8)
  torso.rotation.x=.051*dip
  torso.scale.y=1+.014*sin(t*2.4)
  head.rotation.y=.514*sin(.869*t)-.144*cos(t*.44)
  head.rotation.z=.086*sin(1.17*t)
  head.rotation.x=.146*dip-.027*cos(t*.59)
  eyes.scale.y=Math.max(.066,Math.min(1,Math.abs((t+.91)%3.8-1.9)*12))
 }
}
export default function buildPier(parent){
 const p=group(parent),motion=group(parent)
 planks(p,10.1,14.9,3.36,14)
 planks(p,14.9,23.4,3.36,25)
 planks(p,23.4,27.6,7.16,12)
 for(const k of [-1,1]){
  const x=k*1.63,u=k*3.47
  rail(p,x,10.18,x,14.9,3,[0])
  rail(p,x,14.9,x,23.5,5,[0,2,4])
  rail(p,x,23.5,u,23.5,1,[0])
  rail(p,u,23.5,u,27.49,3,[0,2])
  rail(p,u,27.49,k*1.625,27.49,1,[0])
  rail(p,k*1.625,27.49,0,27.49,1,[0])
  light(p,x,10.18)
  light(p,u,27.49)
 }
 post(p,0,27.49)
 for(const z of [14.9,18.34,21.78])box(p,'#bfb4a5',0,.563,z,3.74,.237,.351,.03)
 for(const z of [23.5,27.49])box(p,'#bfb4a5',0,.563,z,7.4,.237,.351,.03)
 lifering(p,-1.51,19.2,pi/2)
 lifering(p,2.55,23.355,pi)
 lifering(p,-2.47,27.355,pi)
 const bob=tackle(p,motion),bird=pelican(motion)
 // Animated elements are separate from the single static draw call.
 batch(p)
 shade(parent,0,18.95,5.35,14.38,.39,-.556)
 shade(parent,0,25.5,10.2,7.53,.38,-.556)
 return t=>{bob(t);bird(t)}
}
