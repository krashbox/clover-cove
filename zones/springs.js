// Mandarin Springs · cedar bathhouse, citrus orchard and wind-bell gate
import * as T from 'three'
import {group,box,ball,bloom,batch,shade,rod,leaf,sprig} from '../island.js'

const tau=Math.PI*2, cream='#fff2cb', cedar='#b84f34', coral='#ee6443',
  umber='#774238', honey='#efac50', gold='#ffcf57', indigo='#344867', tile='#48708a',
  jade='#1b9b99', orange='#ff9419', lime='#8ccd4d', moss='#459851', foam='#cbfff5'

function beam(p,c,a,b,r,s=r,n=9){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),m=u.clone().lerp(v,.5)
 const o=rod(p,c,...m,s,r,u.distanceTo(v),n)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
 return o
}
function fruit(p,x,y,z,d=.5,side=1){
 ball(p,orange,x,y,z,d,d*.92,d,12)
 leaf(p,x+side*d*.14,y+d*.49,z,d*.58,-side*1.14,moss)
 ball(p,'#ffd271',x-d*.23,y+d*.21,z+d*.35,d*.15,d*.11,d*.12,7)
}
function lantern(p,x,y,z,k=1){
 const a=group(p,x,y,z);a.scale.setScalar(k)
 ball(a,'#ff925c',0,0,0,.64,.86,.64,14)
 rod(a,'#ffdb83',0,0,0,.327,.327,.24,14)
 for(let s of [-1,1]){
  rod(a,umber,0,s*.395,0,.197,.197,.114,12)
  rod(a,coral,0,s*.216,0,.292,.292,.055,12)
 }
 rod(a,gold,0,-.551,0,.04,.1,.21,8)
}
function bamboo(p,x,z,h,lean){
 const a=group(p,x,0,z);a.rotation.z=lean
 rod(a,'#84bd48',0,h/2,0,.095,.133,h,10)
 const n=Math.ceil(h/.92)
 for(let i=1;i<=n;i++)rod(a,'#bbdb61',0,h*i/n-.078,0,.126,.139,.089,10)
 for(let i=0;i<2;i++){
  const b=group(a,0,h-.12-i*.88,.02,i?.53:-.2)
  for(let j=-1;j<=1;j++)leaf(b,j*.31,.15-Math.abs(j)*.025,.06,.81,j*-1.17-.14,j?j===-1?moss:'#69b94d':lime)
 }
}
// Low swept eaves. Join the flared ends with a shallow dip in the middle.
function sweep(p,c,y,z,w,d,h,lift){
 const r=w*.19
 box(p,c,0,y,z,w-2*r+.07,h,d,h*.27)
 for(let s of [-1,1])box(p,c,s*(w-r)*.5,y+lift*.5,z,Math.hypot(r,lift)+.045,h,d,h*.27).rotation.z=s*Math.atan2(lift,r)
}
function bathhouse(p){
 const a=group(p,0,0,-7.17)
 box(a,umber,0,.37,0,6.9,.71,1.75,.11)
 box(a,'#d07841',0,.72,.12,7.24,.22,2.11,.08)
 box(a,cream,0,2.02,-.12,6.45,2.56,1.47)
 box(a,'#73394a',0,1.97,.64,3.12,2.41,.15)
 for(let i=-4;i<=4;i++)box(a,'#994934',i*.32,1.68,.734,.115,1.9,.052,0)
 for(let s of [-1,1]){
  for(let dx of [1.58,3.17]){
   const x=s*dx
   box(a,coral,x,2.08,.72,.27,3.04,.32,.05)
   box(a,cedar,x,1.09,.72,.34,.5,.39)
   box(a,honey,x,1.34,.72,.35,.11,.395,.03)
  }
  const x=s*2.39
  box(a,umber,x,2,.73,1.29,1.78,.11)
  box(a,'#ffd583',x,2,.794,1.07,1.55,.04,0)
  for(let offset of [-.19,.19])box(a,cedar,x+offset,2,.844,.075,1.59,.06,0)
  for(let offset of [-.4,0,.4])box(a,cedar,x,2+offset,.846,1.12,.066,.06,0)
  box(a,coral,x,1.14,.82,1.38,.17,.32)
  rod(a,umber,s*3.52,3.13,.99,.036,.036,.76)
  lantern(a,s*3.52,2.51,.99,1.04)
 }
 box(a,cedar,0,3.21,.75,6.98,.28,.45)
 beam(a,honey,[-1.91,3.04,1],[1.91,3.04,1],.066)
 // The split noren carries a pictogram of steam rising from a bath.
 for(let i=-1;i<=1;i++){
  box(a,i?jade:'#168d96',i*.94,2.29,1,.895,1.53,.105,.052)
  box(a,'#86dabe',i*.94,1.68,1.057,.884,.052,.015,0)
  box(a,'#4ebcae',i*.94,2.94,1.057,.876,.084,.016,0)
  if(i)ball(a,'#b5efc9',i*.95,2.28,1.07,.143,.143,.042,8)
 }
 for(let i=-1;i<=1;i++){
  const x=i*.262
  for(let j=0;j<4;j++){
   const point=v=>[x+.043*Math.sin(v*1.57),2.275+v*.114+(i?0:.09),1.068]
   beam(a,cream,point(j),point(j+1),.046,.046,7)
  }
 }
 ball(a,cream,0,2.102,1.076,.837,.335,.055,16)
 ball(a,jade,0,2.172,1.113,.708,.206,.035,16)
 // Blue-glazed hip roof and gilded mandarin ridge.
 sweep(a,cedar,3.44,0,7.83,2.35,.26,.195)
 sweep(a,indigo,3.63,0,8.22,2.52,.24,.23)
 for(let j=0;j<5;j++){
  const w=8.22-j*.74
  sweep(a,j%2?tile:'#50809a',3.82+j*.22,0,w,2.48-j*.401,.27,.22-j*.022)
 }
 sweep(a,indigo,4.96,0,5.04,.55,.27,.14)
 for(let s of [-1,1])ball(a,honey,s*2.48,5.13,0,.32,.32,.47)
 fruit(a,0,5.22,.05,.81)
 for(let i=-10;i<=10;i++){
  const y=3.79+Math.max(0,Math.abs(i)-6)*.055
  rod(a,tile,i*.381,y,1.21,.127,.127,.205,10).rotation.x=Math.PI/2
 }
}
function orchard(p){
 function tree(x,z,k){
  const a=group(p,x,0,z);a.scale.setScalar(k)
  rod(a,'#a55c36',0,1,0,.17,.28,2.04)
  for(let s of [-1,1]){
   beam(a,'#b6663a',[0,1.05,0],[s*.69,2.13,0],.168,.131)
   ball(a,'#b6663a',s*.223,.117,0,.48,.29,.44,9)
  }
  const tufts=[[0,2.58,0,2.54,2.32,2.18],[-.72,2.3,.31,1.57,1.57,1.65],[.76,2.38,.35,1.5,1.71,1.45],[0,3.18,.15,1.85,1.63,1.77],[.07,2.43,.83,1.72,1.67,1.13]]
  tufts.forEach((args,i)=>ball(a,['#3ab46b','#57bc57','#6ac44d','#83cf54','#62c458'][i],...args,14))
  for(let [u,y,v,d] of [[-.75,2.35,1.13,.49],[.27,2.16,1.33,.57],[.91,2.73,1,.48],[-.15,2.97,1.28,.52],[.34,3.55,.84,.47],[-1,2.94,.81,.45]])fruit(a,u,y,v,d,u>0?1:-1)
 }
 tree(-12.71,-6.11,1.09);tree(-11.29,-4.82,.749);tree(-13.43,-4.55,.614)
 const a=group(p,-12.15,0,-3.46,.12)
 rod(a,'#be7435',0,.39,0,.91,.714,.77,22)
 for(let i=0;i<5;i++)rod(a,i===4?'#ffcb76':'#e79c4e',0,.137+i*.155,0,.79+.04*i,.774+.04*i,.092,24)
 for(let i=0;i<11;i++){
  const point=t=>[.813*Math.cos(t*Math.PI/11),.67+.89*Math.sin(t*Math.PI/11),-.033]
  beam(a,honey,point(i),point(i+1),.062,.062)
 }
 for(let i=0;i<7;i++)fruit(a,Math.sin(tau*i/7)*.542,.85+(i%3)*.044,Math.cos(tau*i/7)*.517,.46,i%2?1:-1)
 fruit(a,0,1.11,.02,.6)
 box(a,coral,0,.569,.88,.635,.56,.095,.043).rotation.x=.19
 bloom(a,0,.58,.949,.9,cream)
}
function bellGate(p,parent){
 const a=group(p,12.21,0,-4.07)
 const bells=[]
 for(let i=0;i<3;i++)box(a,i===2?'#e0bf98':'#c09980',0,.087+i*.164,.089,3.81-i*.25,.183,3-i*.323,.079)
 for(let s of [-1,1]){
  const x=s*1.37
  rod(a,coral,x,2.11,0,.16,.203,3.5,12)
  rod(a,umber,x,.774,0,.223,.25,.67,12)
  rod(a,gold,x,1.101,0,.229,.236,.127,12)
  rod(a,cedar,x,3.864,0,.251,.239,.3,12)
  box(a,coral,x,4.001,0,.686,.14,.67)
  // Paired lanterns on stone plinths.
  const z=.956
  box(a,'#967775',x,.581,z,.595,.25,.591)
  rod(a,cedar,x,.935,z,.101,.126,.55)
  lantern(a,x,1.517,z,.9)
  box(a,indigo,x,1.905,z,.65,.119,.65)
  rod(a,tile,x,2.035,z,.118,.41,.212,4).rotation.y=Math.PI/4
  ball(a,gold,x,2.18,z,.153)
 }
 box(a,cedar,0,3.433,0,3.8,.225,.266)
 box(a,coral,0,3.791,0,.61,.617,.21)
 sweep(a,coral,4.115,0,3.91,.514,.235,.166)
 sweep(a,honey,4.263,0,3.998,.57,.088,.166)
 sweep(a,indigo,4.41,0,4.086,.744,.22,.181)
 for(let s of [-1,1])for(let j=0;j<2;j++)leaf(a,s*(.077+j*.038),3.807,.161,.254,-s*(j?.95:.44),gold)
 for(let i=-1;i<=1;i++){
  const b=group(parent,12.21+i*.727,3.336,-3.944)
  const y=i?-.56:-.804,c=i<0?'#65d3be':i?'#ff8998':'#ffcb4d'
  rod(b,umber,0,y/2,0,.022,.022,-y,6)
  rod(b,honey,0,y+.21,0,.084,.092,.115,10)
  ball(b,c,0,y,0,.512,.414,.512,14)
  rod(b,c,0,y-.095,0,.245,.278,.181)
  rod(b,cream,0,y-.187,0,.286,.286,.059)
  rod(b,honey,0,y-.308,0,.023,.026,.241)
  ball(b,coral,0,y-.388,0,.118)
  box(b,c,0,y-.716,0,.207,.563,.041,.019)
  box(b,cream,0,y-.753,.024,.107,.107,.015,0).rotation.z=Math.PI*.25
  batch(b);bells.push(b)
 }
 for(let i=-1;i<=1;i++){
  bamboo(a,i*1.06,-2.297,2.99+(i===1?.64:0),i*.089)
  bamboo(a,i*1.11-.266,-2.776,4.655-(i===1?.385:0),i*.054)
 }
 return bells
}
function bath(p,parent){
 const z=-4.76
 rod(p,'#628c9a',0,.135,z,4.17,4.13,.336,56).scale.z=.49
 rod(p,'#51d6d2',0,.31,z,4.12,4.12,.048,56).scale.z=.478
 rod(p,'#36c5ca',0,.337,z,3.68,3.68,.012,52).scale.z=.424
 const pal=['#ac9b90','#978d90','#c7b5a2','#a6a4a8','#dbbc9b']
 for(let i=0;i<32;i++){
  const u=tau*i/32,s=Math.sin(u),c=Math.cos(u),h=(c<.1?.895:.45)+Math.sin(i*15)*.103
  const b=ball(p,pal[i%5],4.09*s,.128,z+1.984*c,.34+.996*Math.hypot(c,s*.49),h,.732+.19*Math.cos(15*i),10)
  b.rotation.order='YXZ';b.rotation.y=Math.atan2(s*.49,c);b.rotation.z=.19*Math.cos(i*7)
 }
 for(let s of [-1,1]){
  for(let i=0;i<4;i++)bamboo(p,s*(4.19+i*.324),-7.2+(i%2)*.946,[4.83,3.79,5.16,3.23][i]-(s>0?.23:0),s*(.01+i*.02))
  for(let i=0;i<3;i++)ball(p,pal[(i+1)%5],s*(4.75-i*.26),.255,-5.67+i*.685,1.11,1.27-i*.195,1.045,10)
 }
 // A cut bamboo spout with an arcing ribbon of water.
 const base=[-4.219,1.874,-5.48],tip=[-2.502,1.384,-4.75]
 rod(p,'#89b343',base[0],1.11,base[2],.177,.211,2.22)
 for(let y of [1.01,1.634,2.211])rod(p,'#bed55d',base[0],y,base[2],.215,.224,.091)
 beam(p,'#c2c947',base,tip,.194,.183,14)
 const from=new T.Vector3(...base),to=new T.Vector3(...tip),axis=to.clone().sub(from).normalize()
 beam(p,'#f8da73',to.clone().addScaledVector(axis,-.102).toArray(),tip,.204,.204,14)
 beam(p,'#87632e',tip,to.clone().addScaledVector(axis,.01).toArray(),.141,.141,14)
 const stream=t=>[-2.5+.62*t,1.337-.204*t-.799*t*t,-4.754+.228*t]
 for(let i=0;i<6;i++)beam(p,'#a7faf6',stream(i/6),stream((i+1)/6),.094,.098,9)
 const floats=group(parent)
 for(let [x,v,d] of [[-1.06,.58,.413],[.244,.17,.526],[1.86,-.27,.472],[2.48,.31,.364],[.923,.883,.375]]){
  fruit(floats,x,.449,z+v,d,x>1?1:-1)
  for(let s of [-1,1])ball(floats,foam,x+s*d*.66,.354,z+v,d*.38,.035,d*.183,7)
 }
 for(let i=0;i<6;i++)ball(floats,foam,-1.89+.24*Math.cos(i*tau/6),.363,-4.532+.188*Math.sin(i*tau/6),.23,.146,.148,8)
 for(let i=0;i<22;i++){
  const t=tau*i/22
  ball(floats,'#9ef7e7',3.323*Math.sin(t),.351,z+1.322*Math.cos(t),.126+.453*(.5+.5*Math.sin(i*27)),.031,.076,7)
 }
 batch(floats);floats.children[0].castShadow=false
 return floats
}
// A single instanced pass with soft edges for steam curling above the water.
function mist(parent){
 const n=24,steam=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({color:'#fffefa',map:shade.map,transparent:true,opacity:.34,depthWrite:false}),n)
 const pose=new T.Object3D();steam.frustumCulled=false
 steam.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(steam)
 return t=>{
  for(let i=0;i<n;i++){
   const u=(i*.618+t*.276)%1,sz=(.613+u*.813)*Math.sin(u*Math.PI)
   pose.position.set((i%4-1.5)*1.519+.24*Math.sin(i+u*6)+u*.357,.355+1.72*u,-4.844+.649*Math.sin(i*7.41))
   pose.scale.set(sz*1.319,sz,1);pose.rotation.x=-.4;pose.updateMatrix()
   steam.setMatrixAt(i,pose.matrix)
  }
  steam.instanceMatrix.needsUpdate=true
 }
}
export default function build(parent){
 const p=group(parent)
 bathhouse(p);orchard(p)
 const bells=bellGate(p,parent),floats=bath(p,parent)
 for(let [x,z,sx,sz] of [[0,-5.14,12.76,7.16],[-12.27,-5,5.7,7.1],[-12.15,-3.46,2.9,2.7],[12.21,-4.07,5.8,4.68]])shade(parent,x,z,sx,sz,.31)
 const steam=mist(parent)
 for(let [x,z] of [[-4.94,-4.28],[4.97,-4.48],[-3.67,-3.21],[3.64,-3.3],[-13.67,-3.49],[-10.89,-3.73],[10.96,-5.26],[13.42,-5.28]]){
  ball(p,'#63bd69',x,.215,z,1.298,.994,1.078,10)
  sprig(p,x,.43,z+.282,.67)
  bloom(p,x-.32,.526,z+.368,.981,cream);bloom(p,x+.264,.452,z+.457,.874,'#ff98a2')
 }
 for(let [x,z] of [[-12.5,2.79],[-4.61,2.32],[2.71,4.61],[6.17,2.84],[10.49,6.12],[-1.42,6.21]]){
  sprig(p,x,.024,z,.389)
  bloom(p,x+.302,.116,z,.884,'#ffc253')
  bloom(p,x-.286,.13,z+.125,.689,cream)
 }
 batch(p)
 return (t,active)=>{
  steam(t);floats.position.y=.013*Math.sin(t*1.79);floats.position.x=.066*Math.sin(t*.97)
  bells.forEach((b,i)=>{
   const phase=t*2.34+i*.79
   b.rotation.z=(active>.5?.177:.089)*Math.sin(phase)+.071*Math.sin(t*1.38)
   b.rotation.x=.09*Math.cos(phase*.68)
  })
 }
}
