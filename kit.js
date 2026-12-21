// Donnie's stage kit. The player faces +Z at the local origin.
import * as T from 'three'
import {group,ball,box,rod,batch} from './island.js'

export const strikes={
 kick:[-.138,.056,.345],snare:[.52,.678,.665],
 tom:[-.50,.793,.69],hat:[.855,.895,.46],crash:[-.88,1.08,.51]
}

const {sin,cos,PI}=Math,turn=2*PI,up=new T.Vector3(0,1,0)
const milk='#fff7de',pearl='#fffef6',chrome='#c4dee3',glint='#edfaff'
const steel='#778b9d',rim='#374762',rubber='#2d2a3b',ink='#211d31'
const cherry='#bc1844',red='#ed3144',orange='#fe6249',brass='#efa22d',gold='#ffd55b'

function bar(p,a,b,w,c=chrome){
 const o=new T.Vector3(...a),v=new T.Vector3(...b).sub(o)
 o.addScaledVector(v,.5)
 const m=rod(p,c,o.x,o.y,o.z,w,w,v.length(),8)
 m.quaternion.setFromUnitVectors(up,v.normalize())
}
function surface(p,g,c='#ffffff'){
 // Temporary construction material. batch() bakes these tints into the mesh.
 p.add(new T.Mesh(g,{color:new T.Color(c)}))
}
function turned(p,rows,n){
 const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n)
 const rgb=rows.flatMap(([,,c])=>new T.Color(c).toArray())
 g.setAttribute('color',new T.Float32BufferAttribute(Array(n+1).fill(rgb).flat(),3))
 surface(p,g)
}
function tripod(p,x,z,h,r,angle=0){
 const q=group(p,x,0,z,angle)
 rod(q,chrome,0,(h+.096)*.5,0,.017,.022,h-.096,10)
 for(const k of [.13,.24,h-.04])rod(q,steel,0,k,0,.033,.033,.044,10)
 for(let i=0;i<3;i++){
  const leg=group(q,0,0,0,i*turn/3)
  bar(leg,[0,.239,0],[0,.034,r],.016)
  bar(leg,[0,.138,0],[0,.093,r*.705],.009,steel)
  rod(leg,rubber,0,.026,r,.027,.033,.052,8)
 }
}
// The little flakes are cut directly onto the shell, away from the chrome lugs.
function sparkle(p,r,h,n){
 const xyz=[],idx=[],colors=[]
 for(let k=0;k<n;k++)for(let j=0;j<9;j++){
  const a=(k+.16+(.281*j+.13*k)% .68)*turn/n
  const b=(h-.107)*(((j*7+3*k)%9)/8-.5),s=j===k%7?.014:.006
  const base=xyz.length/3,color=new T.Color(j%2?'#ff995e':'#ffcc96')
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const phi=a+dx*s*.67/r
   xyz.push((r+.0016)*sin(phi),b+dy*s,(r+.0016)*cos(phi));colors.push(...color.toArray())
  }
  idx.push(base,base+1,base+2,base+2,base+3,base)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx);g.computeVertexNormals()
 surface(p,g)
}
// Centered shell with the batter head along +Y.
function shell(p,r,h,n=7,bass=false){
 const d=h*.5
 const edge=[
  [r,d-.04,red],[r+.01,d-.04,rim],[r+.013,d-.036,steel],
  [r+.013,d-.016,glint],[r+.012,d-.009,chrome],
  [r+.007,d-.004,glint],[r-.01,d-.004,glint],
  [r-.013,d-.01,steel],[r-.013,d-.016,rim],
  [r-.019,d-.016,rim],[r-.02,d-.015,pearl]
 ]
 turned(p,[
  [.00001,.015-d,milk],...edge.slice().reverse().map(([x,y,c])=>[x,-y,c]),
  [r,.068-d,cherry],[r,.026,red],[r,d-.049,orange],
  ...edge,[.00001,d-.015,bass?milk:pearl]
 ],bass?32:24)
 sparkle(p,r,h,n)
 for(let i=0;i<n;i++){
  const k=group(p,0,0,0,i*turn/n)
  rod(k,chrome,0,0,r+.016,.01,.01,h-.034,8)
  for(let s of [-1,1]){
   rod(k,steel,0,s*(d-.03),r+.01,.021,.021,.037,8)
   rod(k,glint,0,s*(d-.011),r+.012,.015,.015,.012,6)
  }
  const lug=group(k,0,0,r+.007)
  turned(lug,[[.001,-.041,steel],[.021,-.038,chrome],[.026,-.024,chrome],
   [.026,.027,glint],[.02,.037,glint],[.001,.041,steel]],8)
 }
}
// Original cat emblem on the resonant kick head.
function stamp(p,z){
 function decal(c,d,pts){
  const path=new T.Shape()
  for(const [x,y] of pts)if(path.curves.length||path.currentPoint.lengthSq())path.lineTo(x,y);else path.moveTo(x,y)
  path.closePath()
  const m=new T.ShapeGeometry(path)
  m.translate(0,0,z+d)
  surface(p,m,c)
 }
 const outline=new T.Shape()
 outline.moveTo(-.194,.028)
 outline.lineTo(-.196,.152)
 outline.quadraticCurveTo(-.196,.20,-.148,.172)
 outline.lineTo(-.08,.129)
 outline.quadraticCurveTo(0,.154,.08,.129)
 outline.lineTo(.148,.172)
 outline.quadraticCurveTo(.196,.20,.196,.152)
 outline.lineTo(.194,.028)
 outline.bezierCurveTo(.248,-.093,.135,-.162,0,-.162)
 outline.bezierCurveTo(-.135,-.162,-.248,-.093,-.194,.028)
 surface(p,new T.ShapeGeometry(outline,7).translate(0,0,z),ink)
 decal(gold,.002,[[-.008,.132],[.066,.132],[.005,.071],[.047,.071],[-.045,-.011],[-.016,.044],[-.062,.044]])
 for(let side of [-1,1]){
  decal('#ff7b72',.002,[[.113*side,.11],[.169*side,.148],[.165*side,.082]])
  ball(p,gold,.098*side,-.024,z+.003,.044,.057,.005,10)
  for(const dy of [-1,1])bar(p,[.151*side,-.064,z+.004],[.253*side,-.068+dy*.028,z+.004],.007,ink)
 }
 decal('#ff8379',.003,[[-.026,-.045],[.026,-.045],[0,-.072]])
 const geo=new T.TorusGeometry(.282,.006,5,36)
 surface(p,geo.translate(0,0,z),cherry)
}
function cymbal(p,r,full){
 const d=full?.051:.031
 turned(p,[
  [.001,d-.015,brass],[r*.16,d-.018,brass],[r*.29,.01,brass],
  [r*.66,-.005,'#c97a23'],[r*.98,-.022,'#dc872f'],
  [r,-.017,brass],[r,-.009,'#ffe98b'],[r*.97,-.006,'#ffed95'],
  [r*.86,-.003,brass],[r*.78,.001,gold],[r*.73,.003,'#ffd481'],
  [r*.66,.006,brass],[r*.44,.013,gold],[r*.29,.019,'#ffe06e'],
  [r*.23,d-.012,brass],[r*.16,d,'#ffdf61'],[r*.06,d+.003,'#fff5ba'],
  [.001,d,gold]
 ],28)
}
function clutch(p){
 rod(p,rubber,0,.061,0,.031,.036,.032,10)
 rod(p,glint,0,.096,0,.011,.011,.056,7)
 bar(p,[-.042,.116,0],[0,.095,0],.011,steel)
 bar(p,[.042,.116,0],[0,.095,0],.011,chrome)
}
export default function drums(parent){
 const kit=group(parent),rack=group(kit)
 const kick=group(kit,0,.355,1.14)
 const bass=group(kick);bass.rotation.x=PI/2
 shell(bass,.325,.548,8,true)
 stamp(kick,.26)
 for(let k of [-1,1]){
  bar(rack,[k*.26,.243,1.187],[k*.416,.035,1.296],.017)
  rod(rack,rubber,k*.416,.026,1.296,.027,.036,.052,8)
 }
 // Footboard, axle and felt beater.
 box(rack,rim,-.135,.025,.532,.14,.043,.502,.011)
 box(rack,chrome,-.135,.062,.51,.108,.02,.431,.009).rotation.x=-.15
 for(let k of [-1,1])rod(rack,steel,-.135+k*.066,.119,.729,.013,.013,.199,7)
 bar(rack,[-.226,.216,.729],[-.044,.216,.729],.016)
 const beater=group(kit,-.135,.216,.729)
 rod(beater,chrome,0,.086,0,.009,.009,.166,7)
 ball(beater,milk,0,.176,0,.079,.069,.087,8)
 const tom=group(kit,-.536,.658,.671)
 shell(tom,.253,.30)
 const snare=group(kit,.548,.597,.675)
 shell(snare,.25,.192)
 tripod(rack,.548,.675,.508,.244)
 bar(rack,[-.536,.514,.671],[-.526,.427,.682],.024)
 bar(rack,[-.526,.427,.682],[-.223,.472,.958],.028)
 const floor=group(rack,-1.065,.444,.995)
 shell(floor,.299,.417,8)
 for(let i=0;i<3;i++){
  const a=group(floor,0,0,0,i*turn/3+PI*.04)
  bar(a,[0,-.009,.308],[0,-.366,.329],.015)
  bar(a,[0,-.366,.329],[0,-.42,.364],.016,steel)
  rod(a,rubber,0,-.419,.364,.026,.033,.05,8)
 }
 const crash=group(kit,-1.127,1.134,.576)
 cymbal(crash,.334,true);clutch(crash)
 tripod(rack,-1.127,.576,1.141,.246,.28)
 const hat=group(kit,1.049,.895,.491)
 cymbal(hat,.233,false);clutch(hat)
 const lower=group(rack,1.049,.833,.491)
 lower.rotation.x=PI
 cymbal(lower,.233,false)
 tripod(rack,1.049,.491,.902,.252)
 for(const part of [rack,kick,beater,tom,snare,crash,hat])batch(part)
 const animate=(t,{kick:k=0,tom:m=0,snare:s=0,hat:h=0,crash:c=0}={})=>{
  beater.rotation.x=-.28+.90*k
  kick.scale.set(1+.015*k,1+.015*k,1-.04*k)
  tom.rotation.x=-.021-.075*m;tom.position.y=.658-.016*m
  snare.position.y=.597-.018*s
  snare.rotation.z=.042*s
  crash.rotation.z=-.165-.22*c*cos(32*t)
  crash.rotation.x=-.081+.123*c*sin(26*t)
  hat.position.y=.895-.027*h;hat.rotation.z=.066*h
 }
 animate(0)
 return animate
}
