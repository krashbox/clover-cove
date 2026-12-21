import * as T from 'three'
import {group,box,ball,bloom,batch,shade,rod,leaf,sprig} from '../island.js'

const {sin,cos,PI,sqrt}=Math, tau=PI*2
const bark='#935137',dark='#693d30',oak='#b46738',wood='#db8a4c',sand='#ffc379',cord='#ffd183',cream='#fff2ca',tide='#299c94',poppy='#ed5f43'
const foliage=['#378a61','#439e5f','#60bb56','#92d453','#aacd45']
const up=new T.Vector3(0,1,0)

// Turn a profile on the vertical axis. Profiles run from bottom to top.
function turn(p,c,x,y,z,profile,n=20) {
 const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c}))
 m.position.set(x,y,z);p.add(m);return m
}
function span(p,c,a,b,r,s=r,n=8) {
 const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
 const m=rod(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,s,r,d.length(),n)
 m.quaternion.setFromUnitVectors(up,d.normalize())
}
function string(p,col,points,k) {
 for(let i=1;i<points.length;i++)span(p,col,points[i-1],points[i],k,k,6)
}
function disk(p,c,x,y,z,r,d,n=24){
 const m=rod(p,c,x,y,z,r,r,d,n)
 m.rotation.x=PI/2
}
function fern(p,x,y,z,k=1){
 const a=group(p,x,y,z);a.scale.setScalar(k)
 for(let i=-2;i<=2;i++){
  const t=i*.57
  const l=leaf(a,.38*sin(t),.32*cos(t),.035*i,.83-.09*Math.abs(i),-t,foliage[2+i%2])
  l.rotation.x=.25+.08*i
 }
}
function ivy(p,x,y,z,h) {
 const points=[]
 for(let i=0;i<=6;i++){
  const dx=.1*sin(i*.98),dy=-h*i/6
  points.push([x+dx,y+dy,z])
  if(i)leaf(p,x+dx+(i%2?.075:-.075),y+dy,z+.02,.36-.016*i,(i%2?1:-1)*.78,i%2?foliage[2]:foliage[3])
 }
 string(p,foliage[0],points,.022)
}
function boughs(p){
 // One old spreading tree. Buttressed roots under the deck, two broad
 // spreading arms behind it and a smaller branch through the roof.
 turn(p,bark,0,0,-5.7,[[1.76,-.08],[1.65,.26],[1.38,.62],[1.19,1.08],[1.1,2.9],[.89,4.44],[.69,5.52],[0,5.58]],24).scale.z=.83
 for(let i=-3;i<=3;i++){
  const t=i*.56
  const g=group(p,0,0,-5.7,t)
  ball(g,i%2?bark:'#a95f39',0,.34,1.27,.76,1.52,.94,10).rotation.x=-.79
 }
 for(const a of [-1,1]){
  span(p,bark,[a*.59,.61,-5.87],[a*2.81,2.83,-6.24],.89,.5,13)
  span(p,bark,[a*2.58,2.4,-6.23],[a*3.22,4.75,-6.02],.59,.45,13)
  span(p,oak,[a*2.89,2.73,-6.23],[a*4.66,3.7,-5.23],.3,.2)
  span(p,bark,[a*3.94,3.25,-5.58],[a*4.37,4.43,-5.43],.235,.15)
  span(p,oak,[a*.44,3.97,-5.89],[a*1.93,5.26,-6.04],.48,.31)
 }
 const cloud=(c,x,y,z,w,h,d)=>ball(p,foliage[c],x,y,z,w,h,d,14)
 cloud(0,0,4.68,-6.99,4.04,2.07,2.87)
 cloud(1,-.51,5.44,-6,4.52,2.51,3.09)
 cloud(2,.68,5.55,-5.78,3.04,2.39,2.62)
 cloud(3,-.78,5.66,-5.14,2.35,1.88,2.26)
 for(const a of [-1,1]){
  const b=a===1?-.21:0
  cloud(1,a*2.41,4.95+b,-6.23,3.86,2.76,3.24)
  cloud(0,a*3.78,4.45+b,-6.55,3.4,2.53,3.27)
  cloud(2,a*4.42,4.76+b,-5.22,2.78,2.45,2.38)
  cloud(1,a*3.74,4.02+b,-5.23,2.1,1.64,2.29)
  cloud(3,a*3.28,5.18+b,-5.62,2.78,2.16,2.31)
  cloud(2,a*2.06,5.08+b,-5.05,2.17,1.76,2.04)
  cloud(3,a*5.04,4.08+b,-5.1,1.45,1.59,1.62)
  for(let i=0;i<2;i++)ivy(p,a*(4.66+.54*i),4.21+b,-4.48+i*.13,1.15+i*.68)
  ball(p,foliage[1],a*4.26,.12,-5.98,3.13,1.77,2.49)
  ball(p,foliage[2],a*3.02,.17,-5.56,2.19,1.29,1.85)
  ball(p,foliage[3],a*5.03,.23,-4.55,1.51,1.18,1.69)
  for(let i=0;i<2;i++)fern(p,a*(4.43+.54*i),.06,-3.89+.44*i,1.18-i*.29)
  fern(p,a*1.96,.04,-3.77,.85)
 }
}
function cabin(p,lamps){
 const a=group(p,0,0,-5.56)
 // A wide porch with growth rings and posts. The steps face the trail.
 turn(a,dark,0,0,0,[[0,.88],[2.34,.88],[2.49,.96],[2.49,1.035],[0,1.04]],36).scale.z=.735
 turn(a,wood,0,0,0,[[0,1],[2.52,1],[2.56,1.08],[2.54,1.135],[0,1.135]],36).scale.z=.74
 for(let i=0;i<6;i++){
  const t=.105+i*.18,w=1.85-.112*i,z=3.055-i*.24
  box(a,oak,0,t/2,z,w,t,.38,.075)
  box(a,i%2?'#ffbe70':'#f7ac5f',0,t+.038,z,w+.081,.093,.391,.04)
 }
 for(const s of [-1,1]){
  span(a,bark,[s*.97,.29,2.95],[s*.83,1.18,1.85],.089)
  for(let i=0;i<2;i++){
   const x=s*(.969-.145*i),z=3.015-i*1.14,h=.49+i*.906
   rod(a,oak,x,h/2,z,.091,.112,h,10)
   rod(a,sand,x,h,z,.108,.103,.042,10)
  }
 }
 // Segmented hazelnut siding, with recessed seams.
 rod(a,bark,0,2.14,0,2.04,2.09,2.03,40).scale.z=.68
 for(let j=0;j<16;j++){
  const t=(j-7.5)*tau/32
  const wall=box(a,['#d28a49','#da9451','#d88c4b','#e3a25d'][j%4],2.03*sin(t),2.12,1.38*cos(t),.081+.34*(1-.28*(sin(t)**2)),2.04,.16,.047)
  wall.rotation.y=Math.atan2(1.38*sin(t),2.03*cos(t))
 }
 for(const y of [1.2,3.05]){
  rod(a,oak,0,y,0,2.18,2.18,.155,36).scale.z=.69
 }
 // Tiered oversailing roof, warm under-eave rim and scalloped shingles.
 turn(a,dark,0,0,0,[[0,3.02],[2.54,3.02],[2.63,3.11],[2.56,3.18],[0,3.18]],40).scale.z=.733
 turn(a,cream,0,0,0,[[2.56,3.13],[2.65,3.14],[2.65,3.22],[2.54,3.27]],40).scale.z=.734
 for(let k=0;k<3;k++){
  const cap=turn(a,['#e64a35','#f1623f','#fd754a'][k],0,3.21+.308*k,0,
    [[1.2,0],[2.57-k*.51,-.041],[2.66-k*.51,.012],[2.64-k*.51,.086],[2.22-k*.51,.37],[2.03-k*.51,.408],[.7,.421]],36)
  cap.scale.z=.735
 }
 rod(a,oak,0,4.25,0,1.05,1.13,.132,24).scale.z=.745
 for(let i=-8;i<=8;i++){
  const t=i*PI/16
  const tile=ball(a,i%2?poppy:'#f86949',2.492*sin(t),3.234,1.83*cos(t),.601-.149*sin(t)**2,.194,.344,8)
  tile.rotation.y=Math.atan2(.737*sin(t),cos(t))
 }
 // Three concentric arches with a mandarin on the door.
 function arch(w,h,z,c){
  box(a,c,0,1.142+h*.5,z,w,h+.032,.106,.05)
  disk(a,c,0,1.138+h,z,w*.5,.108)
 }
 arch(1.28,1.13,1.491,dark)
 arch(1.17,1.13,1.571,cream)
 arch(1.004,1.12,1.647,tide)
 for(let i=-2;i<=2;i++){
  const x=i*.19
  box(a,'#23817e',x,1.603,1.704,.013,.83,.012,0)
 }
 disk(a,dark,0,2.34,1.717,.302,.053)
 disk(a,'#ffe9a1',0,2.34,1.75,.252,.04)
 ball(a,'#ff8127',0,2.305,1.786,.257,.234,.092)
 leaf(a,.056,2.454,1.807,.156,-1.1,foliage[1])
 ball(a,dark,.344,1.78,1.715,.167,.167,.093)
 ball(a,'#ffcf43',.344,1.78,1.783,.141)
 for(let s of [-1,1]){
  const w=group(a,1.303*s,2.18,1.175,s*.493)
  disk(w,dark,0,0,0,.49,.217)
  disk(w,cream,0,0,.109,.438,.093)
  disk(w,oak,0,0,.153,.37,.041)
  disk(w,'#ffd462',0,0,.18,.332,.019)
  box(w,cream,0,0,.203,.66,.052,.046,.02);box(w,cream,0,0,.204,.054,.668,.044,.018)
  box(w,bark,0,-.521,.1,1.012,.145,.453,.054)
  box(w,wood,0,-.494,.226,1.023,.146,.254,.05)
  for(let j=-1;j<=1;j++)leaf(w,j*.251,-.333,.212,.355,-j*.86,foliage[j+2])
  // Front porch lights, with separate glass that lights up on completion.
  const x=1.936*s,y=1.8,z=1.119
  rod(a,oak,x,1.37,z,.083,.094,.643,10)
  rod(a,dark,x,y-.164,z,.17,.131,.097,10)
  rod(a,'#236d65',x,y+.167,z,.066,.21,.145,10)
  ball(a,sand,x,y+.266,z,.101)
  ball(lamps,'#ffffff',x,y,z-5.56,.285,.297,.285,10)
  ivy(a,2.293*s,1.122,.78,.827)
 }
 // Short rope ladder on the east deck.
 box(a,wood,2.594,1.062,.116,1.264,.135,.911,.06)
 span(a,bark,[1.707,.16,0],[3.121,1.017,0],.123)
 for(let i=0;i<4;i++){
  box(a,sand,2.841,.205+i*.238,1.207-i*.162,.931,.085,.184,.04)
 }
 for(let s of [-1,1]){
  const x=2.836+.346*s
  span(a,cord,[x,.068,1.312],[x,1.257,.49],.039)
  span(a,cord,[x,1.15,.415],[x,3.1,.194],.033)
  ball(a,oak,x,1.173,.517,.142)
 }
 span(a,bark,[1.897,3.072,.19],[3.313,3.14,.19],.127,.089)
}
function swing(p,root){
 const x=-3.559,z=-4.75
 span(p,bark,[-2.75,3.013,-6.075],[x,3.39,z],.29,.211)
 span(p,bark,[-4.36,3.42,z],[-2.77,3.364,z],.143,.165)
 const a=group(root,x,3.393,z)
 for(let s of [-1,1]){
  rod(a,cord,.448*s,-1.292,0,.037,.037,2.662,8)
  ball(a,oak,.448*s,-2.645,0,.165)
 }
 box(a,wood,0,-2.564,0,1.242,.145,.592,.07)
 box(a,sand,0,-2.483,0,1.225,.056,.565,.03)
 batch(a);a.children[0].castShadow=false
 return a
}
// The cascades use ribbons instead of intersecting planes so water can
// round the lip of the cliff and turn smoothly into the plunge pool.
function falls(p,root){
 const x=-12.23,z=-4.33
 const a=group(p,x,0,z)
 const rock=['#719190','#526f76','#7f9891','#91aaa4']
 for(const [i,[u,v,w,d,h]] of [
  [0,-2.107,2.8,1.81,2.64],[-1.19,-1.81,1.42,1.7,2.16],[1.16,-1.77,1.37,1.69,2.21],
  [-1.28,-1.12,1.33,1.44,1.03],[1.23,-.861,1.241,1.606,1.19]
 ].entries()){
  box(a,rock[i%4],u,h*.5-.042,v,w,h,d,.33)
  box(a,foliage[i%2+1],u,h-.05,v-.08,w+.03,.32,d-.08,.153)
  fern(a,u,h+.072,v-.231,.87)
 }
 // Curved layers wrapping the top and fanning outward as they fall.
 const profile=[[2.778,-1.939],[2.777,-1.26],[2.744,-1.147],[2.693,-1.076],[2.584,-1.026],[2.419,-1.014],[1.724,-.938],[1.04,-.844],[.402,-.709],[.239,-.622],[.148,-.379]]
 function curtain(offset,w,depth,c){
  const ar=[],ix=[]
  profile.forEach(([y,v],i)=>{
   for(let s of [-1,1])ar.push((offset+s*w)*(1+.155*(1-y/2.8)),y+depth*.47,v+depth)
   if(i){let j=i*2;ix.push(j-2,j,j+1,j-2,j+1,j-1)}
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(ar,3));g.setIndex(ix);g.computeVertexNormals()
  a.add(new T.Mesh(g,new T.MeshStandardMaterial({color:c})))
 }
 curtain(0,.746,0,'#48c9d9')
 curtain(-.21,.344,.012,'#71e3e5')
 curtain(-.296,.063,.033,'#b0f5ed')
 curtain(.52,.04,.033,'#b0f5ed')
 for(const s of [-1,1]){
  const points=profile.map(([y,v])=>[s*.764*(1+.155*(1-y/2.8)),y,v])
  string(a,'#c9fff2',points,.064)
 }
 for(const [c,r,d,y] of [['#86b8a9',1.929,1.835,.043],['#6defd8',1.789,1.727,.074],['#36cbd4',1.539,1.471,.095]]){
  rod(a,c,0,y*.5,0,r,r+.017,y,36).scale.z=d/r
 }
 for(let j=0;j<14;j++){
  const t=(j/13-.5)*3.93,k=.431+.138*cos(j*2.11)
  const u=1.775*sin(t),v=1.678*cos(t)
  const pebble=ball(a,j%4?rock[j%4]:foliage[2],u,.042,v,1.417*k,.989*k,k,9)
  pebble.rotation.y=t
 }
 for(let i=0;i<4;i++){
  const u=sin(i*2.399)*1.07,v=.285+i*.304
  ball(a,'#99f1ed',u,.102,v,.279+.14*sin(i+1),.02,.052,7)
 }
 for(const side of [-1,1]){
  fern(a,1.598*side,.08,.281,.75)
  const u=side*1.21,v=side*.438+.313
  ball(a,'#54b35c',u,.143,v,.622,.083,.481,10)
  bloom(a,u,.221,v,.981,side>0?'#ffbcbc':cream)
 }
 const foam=group(root,x,.167,z-.427)
 for(let i=-5;i<=5;i++){
  const k=.451+.167*sin(i*2.39)
  ball(foam,i%2?'#dffffb':'#fafff3',i*.196,.092+.071*sin(i*4.5),i%2*.064,k,.805*k,k,8)
 }
 batch(foam);foam.children[0].castShadow=false
 return foam
}
// Hand-turned stems and broad cushioned caps. The spots follow the
// actual cap curvature, so they also sit correctly from the sides.
function mushroom(p,x,z,k,c,lean=0,tall=false){
 const a=group(p,x,0,z)
 a.scale.setScalar(k);a.rotation.z=lean
 turn(a,'#ffedc6',0,0,0,[[.148,-.063],[.177,.021],[.17,.108],[.136,.239],[.118,.414],[.137,.581],[.174,.672],[0,.686]],tall?16:9)
 if(tall)turn(a,'#fff8db',0,.381,0,[[.122,.013],[.204,0],[.197,.028],[.128,.091]],15)
 const cap=group(a,0,.573,0)
 const profile=[[0,-.042],[.29,-.038],[.392,-.019],[.446,.002],[.454,.034],[.445,.074]]
 for(let i=1;i<=7;i++){
  const t=PI*i/14
  profile.push([.445*cos(t),.074+.333*sin(t)])
 }
 turn(cap,c,0,0,0,profile,tall?24:10)
 turn(cap,'#ffdaac',0,0,0,[[0,-.067],[.217,-.064],[.382,-.039],[.438,.004],[.439,.021]],tall?20:10)
 if(tall){
  for(let i=0;i<11;i++){
   const lon=i*2.399,lat=.322+(i%4)*.245,r=.445*cos(lat)
   const plate=group(cap,r*sin(lon),.074+.333*sin(lat),r*cos(lon),lon)
   plate.rotation.order='YXZ';plate.rotation.x=Math.atan2(.333*cos(lat),.445*sin(lat))
   const size=[.072,.105,.144][i%3]
   ball(plate,'#fff7db',0,0,0,size,.022,size,8)
  }
  ball(cap,cream,0,.402,0,.138,.024,.138,8)
 }else for(let i=-1;i<=1;i++){
  const t=i*1.29,lat=i===0?.66:.582
  ball(cap,'#fff7e6',.366*sin(t),.074+.333*sin(lat),.366*cos(t),.091,.081,.088,7)
 }
}
function grove(p){
 const a=group(p,12.19,0,-4.513)
 ball(a,'#7bbc5d',0,-.06,-.279,4.03,.291,4.061,16)
 ball(a,'#a9d95b',0,.031,.12,3.47,.134,3.434,18)
 for(let i=-1;i<=1;i++){
  const u=1.15*i
  ball(a,foliage[i+2],u,.132,-2.51,1.72,1.87-.472*i,1.512,12)
 }
 mushroom(a,-.405,-1.553,3.173,'#ee434c',.089,true)
 mushroom(a,1.025,-.719,1.904,'#fe9842',-.154,true)
 mushroom(a,-1.198,-.023,1.249,'#ee79af',.11,true)
 for(let i=0;i<8;i++){
  const t=(i-3.5)*.548,x=1.545*sin(t),z=1.515*cos(t)+.23
  mushroom(a,x,z,.436+.163*sin(i*3.861),['#fa6756','#ffac27','#bb7fe4'][i%3],sin(i)*.2)
 }
 fern(a,1.571,.038,.211,.615)
 fern(a,-1.593,.081,-.892,.729)
 for(let i=0;i<3;i++){
  const t=i*1.989
  bloom(a,.96*sin(t),.139,.857*cos(t)+.265,.781,i===1?'#ffdf55':cream)
 }
}
// One instanced draw for falling water streaks, foam droplets, and fireflies.
function motes(root){
 const dots=new T.InstancedMesh(new T.SphereGeometry(.5,7,5),new T.MeshBasicMaterial(),37)
 const o=new T.Object3D(),tint=new T.Color()
 dots.frustumCulled=false;dots.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<dots.count;i++)dots.setColorAt(i,tint.set(i<22?'#e7ffff':i%2?'#ffff92':'#fffade'))
 root.add(dots)
 function dot(i,x,y,z,w,h=w,d=w){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();dots.setMatrixAt(i,o.matrix)
 }
 return (t,progress)=>{
  for(let i=0;i<10;i++){
   const f=(i*.618+t*(1.024+.128*(i%3)))%1,r=.047*sin(PI*f)
   const y=2.479-2.188*f*f,z=-5.305+.32*f*f
   dot(i,-12.23+.674*sin(i*2.16),y,z,r,r*(3.4+6*f),r)
  }
  for(let i=10;i<22;i++){
   const f=(i*.618+t*1.116)%1
   dot(i,-12.23+1.08*cos(i*2.29),.223+f*(1-f)*(1.219+.738*sin(i*2.38)),-4.692+.722*f,.084*(1-f)+.026)
  }
  for(let i=22;i<37;i++){
   const a=i*2.386+t*.24,r=.583+.7*(.5+.5*cos(i*.713))
   const s=.014+(.093+progress*.009)*(.5+.5*cos(t*2+i*1.91))
   dot(i,12.2+r*sin(a),.293+.733*(.5+.5*sin(t*1.6+i*2.314)),-4.176+cos(a)*r,s,s*1.19,s)
  }
  dots.instanceMatrix.needsUpdate=true
 }
}
export default function build(parent){
 const p=group(parent),lamps=group(parent)
 boughs(p);cabin(p,lamps)
 const seat=swing(p,parent),foam=falls(p,parent),glints=motes(parent)
 grove(p)
 for(const [x,z,k] of [[-4.2,-3.49,.83],[4.57,-3.3,.88],[-2.263,-3.17,.75],[2.11,-3.319,.96],[-2.69,4.63,.56],[4.25,3.49,.68],[-12.81,4.07,.5],[13.41,3.09,.72]]){
  sprig(p,x,.05,z,.401*k)
  bloom(p,x+.178,.149*k,z+.099,k,k>.77?'#ffc958':cream)
 }
 batch(p);batch(lamps)
 const glass=lamps.children[0].material
 glass.color.set('#fbb663')
 shade(parent,0,-4.745,6,4.85,.39)
 shade(parent,0,-2.876,2.637,1.83,.23)
 shade(parent,-3.562,-4.58,2,1.23,.188)
 shade(parent,-12.24,-4.882,4.88,5.89,.311)
 shade(parent,12.178,-5.084,4.26,4.512,.215)
 let lit=null
 return (t,active=0)=>{
  if((active>=3)!==lit){
   lit=active>=3
   glass.emissive.set(lit?'#ffd359':'#291708');glass.color.set(lit?'#fff27f':'#fbb663')
  }
  seat.rotation.x=.123*sin(t*1.639)
  foam.position.y=.174+.039*sin(t*4.63)
  foam.scale.x=1+.063*cos(t*3.639)
  glints(t,active)
 }
}
