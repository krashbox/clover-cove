import * as T from 'three'
import {group,box,ball,bloom,batch,shade,rod,leaf,sprig} from '../island.js'
const PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos
const red='#ef4843', vermilion='#bb382e', milk='#fff3d9', ink='#25455d', blue='#2d7088', brass='#ffbb3a', wood='#965333', oak='#da8f4b', light='#fcd798'
const slate=['#8195a3','#668498','#9daeb5','#67788e']
function geo(p,c,g,x=0,y=0,z=0){
 // Only used for meshes that are immediately batched.
 const o=new T.Mesh(g,{color:new T.Color(c)})
 p.add(o);o.position.set(x,y,z);return o
}
function ring(p,c,x,y,z,r,d,n=24,m=7){
 return geo(p,c,new T.TorusGeometry(r,d,m,n),x,y,z)
}
function thread(p,c,r,pts,n=10,m=6){
 return geo(p,c,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),n,r,m,false))
}
function stone(p,k,x,y,z,w,h,d,r=0){
 const a=box(p,slate[k%4],x,y,z,w,h,d,Math.min(w,h,d)*.41)
 a.rotation.set(.09*sin(k),r,.13*cos(k))
 return a
}
function porthole(p,x,y,z,size,lightOn=false){
 const a=group(p,x,y,z);a.scale.setScalar(size)
 rod(a,ink,0,0,0,.344,.344,.129,24).rotation.x=PI/2
 ring(a,brass,0,0,.087,.271,.059)
 ball(a,lightOn?'#ffcf67':'#5cb9cd',0,0,.079,.494,.494,.084,14)
 ball(a,'#fffbea',-.103,.091,.118,.059,.184,.024,8).rotation.z=-.69
}
function lifering(p,x,y,z,s){
 const a=group(p,x,y,z);a.scale.setScalar(s)
 ring(a,milk,0,0,0,.335,.109)
 for(let j=0;j<4;j++){
  const b=group(a)
  b.rotation.z=j*PI/2-.277
  geo(b,red,new T.TorusGeometry(.335,.116,8,5,.554))
 }
}
export function palm(p,x,z,s,lean,rotation){
 const a=group(p,x,0,z,rotation);a.scale.setScalar(s)
 // Bent ringed trunk and curved, split, fleshy fronds.
 const axis=u=>[lean*u*u,2.85*u-.02,0]
 thread(a,'#b26b36',.157,[axis(0),axis(.25),axis(.6),axis(1)],12,10)
 for(let i=0;i<8;i++){
  const [x,y]=axis((i+.42)/8)
  rod(a,i%2?'#d49250':'#de9a50',x,y,0,.191-.004*i,.231-.004*i,.336,10).rotation.z=-Math.atan(2*lean*(i+.42)/22.8)
 }
 const crown=group(a,...axis(1))
 for(let n=0;n<9;n++){
  const blade=group(crown,0,0,0,n*2.4)
  const top=n%2,verts=[],ix=[],rows=12,cols=8
  for(let j=0;j<=rows;j++){
   const f=j/rows
   const w=.02+(top?.356:.406)*Math.pow(sin(PI*f),.66)*(j===8||j===5?.78:1)
   const y=sin(PI*f)*.52+(top?.19:-.72)*f
   for(let k=0;k<cols;k++){
    const t=k*TAU/cols
    verts.push(w*cos(t),y+w*(.294*sin(t)-.4*Math.abs(cos(t))),f*(top?1.21:1.61))
    if(j){
     const i=j*cols+k,l=j*cols+(k+1)%cols
     ix.push(i-cols,l-cols,l,l,i,i-cols)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ix);g.computeVertexNormals()
  geo(blade,['#3bb166','#91d94b','#58c667','#b4dc46'][n%4],g)
 }
 for(let i=0;i<3;i++)ball(crown,i?'#b76a34':'#994934',.227*sin(i*2.13),-.279-i*.05,.232*cos(i*2.13),.394,.472,.406,10)
}
function lighthouse(p,parent){
 const a=group(p,0,0,-5.07)
 shade(parent,0,-5,5.58,5,.41)
 shade(parent,-1.72,-5.42,4.34,3.82,.34)
 // Keeper's house with a little striped awning, mullioned window and chimney.
 const wing=group(a,-1.76,0,-.47,.06)
 box(wing,'#ffe1aa',0,1.01,0,1.99,2.06,2.28,.14)
 box(wing,light,0,.22,0,2.11,.38,2.36,.086)
 box(wing,red,-.516,2.69,-.386,.43,1.08,.47,.063)
 box(wing,vermilion,-.516,3.202,-.386,.545,.155,.58)
 const gable=new T.Shape()
 gable.moveTo(-1.012,1.986);gable.lineTo(1.012,1.986);gable.lineTo(0,2.458);gable.closePath()
 geo(wing,'#ffe1aa',new T.ExtrudeGeometry(gable,{depth:2.253,bevelEnabled:false}),0,0,-1.125)
 for(let j=-4;j<=4;j++){
  const slope=group(wing,j*.279,2.285,0)
  slope.rotation.z=j>0?-.404:j<0?.404:0
  slope.position.y-=Math.abs(j*.119)
  box(slope,j%2?'#398a99':'#37798f',0,.179,0,.366,.18,2.67,.079)
 }
 box(wing,'#b36d3f',-.192,1.198,1.16,1.09,1.09,.118)
 box(wing,'#74c5d1',-.192,1.198,1.236,.909,.915,.074)
 for(let i=-1;i<=1;i++){
  box(wing,milk,-.192+.467*i,1.198,1.294,.078,1.05,.059)
  box(wing,milk,-.192,1.198+.467*i,1.294,1.05,.078,.059)
 }
 for(let i=-2;i<=2;i++){
  let c=i%2?milk:red
  box(wing,c,-.192+.263*i,1.833,1.382,.279,.13,.649,.05).rotation.x=.257
  ball(wing,c,-.192+.263*i,1.728,1.649,.271,.243,.143,9)
 }
 box(wing,oak,-.192,.608,1.359,1.207,.247,.38,.057)
 for(let i=0;i<3;i++)bloom(wing,i*.367-.558,.792,1.528,.95,i?milk:'#ff798c')
 // Wide alternating bands taper as a single continuous tower.
 rod(a,blue,0,.19,0,1.46,1.54,.39,40)
 rod(a,ink,0,.398,0,1.465,1.455,.107,40)
 const band=[.414,1.79,2.50,3.237,3.938]
 const radius=y=>1.455-.114*y
 for(let i=0;i<4;i++)rod(a,i%2?red:milk,0,(band[i]+band[i+1])/2,0,radius(band[i+1]),radius(band[i]),band[i+1]-band[i]+.002,40)
 // Thick arch around the painted plank door, porthole, brass knob.
 for(let [r,z,c] of [[.683,1.349,vermilion],[.626,1.42,light],[.541,1.49,blue]]){
  rod(a,c,0,1.197,z,r,r,.219,28).rotation.x=PI/2
  box(a,c,0,.78,z,2*r,.899,.218,.038)
 }
 for(let i=-2;i<=2;i++)box(a,'#399598',i*.197,.788,1.607,.187,.896,.04,.02)
 porthole(a,0,1.274,1.622,.884)
 ball(a,brass,.356,.769,1.671,.151,.156,.153,10)
 for(let i=0;i<3;i++)box(a,i%2?oak:'#eaa758',0,.336-i*.126,1.784+.30*i,1.755+.182*i,.207,.487,.067)
 porthole(a,0,2.895,1.174,1.013,true)
 for(let i of [-1,1]){
  let b=group(a,0,0,0,i*.951)
  porthole(b,0,2.865,1.162,.86)
  if(i>0)porthole(b,0,1.113,1.36,1.018)
 }
 // Gallery and rotating Fresnel lens.
 rod(a,ink,0,3.925,0,1.349,1.056,.233,32)
 rod(a,blue,0,4.04,0,1.426,1.426,.141,36)
 for(let j=0;j<16;j++)rod(a,milk,1.299*sin(j*PI/8),4.308,1.299*cos(j*PI/8),.037,.045,.469,8)
 ring(a,milk,0,4.549,0,1.302,.056,36).rotation.x=PI/2
 rod(a,ink,0,4.206,0,.888,.922,.24,28)
 for(let j=0;j<8;j++)rod(a,ink,.759*sin((j+.5)*PI/4),4.706,.759*cos((j+.5)*PI/4),.059,.059,.956,8)
 rod(a,ink,0,5.176,0,.96,.899,.124,32)
 rod(a,red,0,5.433,0,.236,1.04,.478,32)
 ring(a,vermilion,0,5.217,0,1.014,.048,32).rotation.x=PI/2
 rod(a,ink,0,5.68,0,.122,.246,.139,18)
 ball(a,brass,0,5.842,0,.238,.261,.238)
 const lens=group(parent,0,4.726,-5.07)
 rod(lens,'#ffbd45',0,0,0,.511,.511,.759,22)
 for(let j=-1;j<=1;j++)ring(lens,'#ffda64',0,j*.205,0,.521,.071,22).rotation.x=PI/2
 for(let i of [-1,1]){
  ball(lens,'#fff7a5',0,0,i*.504,.559,.621,.289,14)
  ring(lens,brass,0,0,i*.552,.293,.039)
 }
 batch(lens)
 const bulb=lens.children[0]
 bulb.castShadow=bulb.receiveShadow=false
 bulb.material.emissive.set('#ff8d24')
 // Garden, drift fence and life preserver.
 palm(a,3.479,-.793,1.229,.432,.126)
 palm(a,-3.612,-.98,1.112,-.402,.064)
 for(let x of [-3.612,3.479])shade(parent,x,-5.88,2,1.79,.28)
 for(let j=0;j<3;j++){
  const x=1.481+j*.94
  rod(a,oak,x,.475,1.289,.117,.141,1.01,10)
  rod(a,light,x,.987,1.289,.111,.111,.046,10)
  if(j<2)for(let y of [.566,.868])thread(a,milk,.036,[[x,y,1.31],[x+.47,y-.115,1.31],[x+.94,y,1.31]],6)
 }
 lifering(a,2.41,.719,1.456,1.321)
 const rocks=[[-3.805,.411,.353,1.321,1.194,1.22],[-3.152,.223,.865,.91,.611,.916],[3.889,.375,.445,1.365,1.1,1.122],[4.651,.2,.831,.794,.652,.735],[3.771,.188,1.422,.89,.59,.717],[-4.72,.121,.684,.724,.423,.622]]
 rocks.forEach(([x,y,z,w,h,d],i)=>stone(a,i,x,y,z,w,h,d,.38*i))
 for(let [x,z,k] of [[3.104,1.616,.569],[4.121,1.156,.96],[-3.761,1.024,.929],[-1.412,1.112,.856],[-4.293,1.078,.542],[1.382,1.43,.714]]){
  sprig(a,x,0,z,k)
  bloom(a,x,.285,z+.22,.97,x>0?'#ff8e7c':milk)
 }
 return bulb
}
function shipwreck(p,parent){
 const x=-12.14,z=-4.713
 shade(parent,x,z,5,3.956,.4)
 const a=group(p,x,.13,z,.182)
 a.rotation.z=.194
 // A beached fishing boat, the hull fractured across the stern.
 const edge=(u,t,side)=>[-1.53+u*3.245+t*.081,.119+t*1.381+.37*u**4,(.466+.471*t)*(1-.954*u**2)*side]
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   const t=(i+.5)/6,broken=[-.323,-.108,.053,.419,-.025,.179][i]
   const plank=Array.from({length:10},(_,k)=>edge((broken*.61)*(1-k/9)+k/9,t,s))
   const bar=new T.TubeGeometry(new T.CatmullRomCurve3(plank.map(v=>new T.Vector3(...v))),14,.1,8,false)
   const attr=bar.attributes.position
   for(let j=0;j<attr.count;j++){
    const u=(attr.getX(j)+1.53-t*.081)/3.245
    const center=edge(u,t,s)[1]
    attr.setY(j,center+(attr.getY(j)-center)*1.294)
   }
   bar.computeVertexNormals()
   geo(a,[wood,'#c37c47',oak,'#c97e45',milk,'#419f9c'][i],bar)
  }
  thread(a,blue,.071,[.073,.31,.53,.74,1].map(u=>edge(u,1.041,s)),15,8)
  for(let j=0;j<4;j++){
   const u=.156+j*.196
   thread(a,wood,.053,[.09,.34,.62,.98].map(t=>edge(u,t,.849*s)),4)
  }
 }
 // Exposed seats, mast, torn canvas and a red pennant.
 for(let i=0;i<3;i++)box(a,oak,i*.816-.916,.945,0,.389,.101,1.267-.285*i,.039)
 rod(a,wood,-.286,1.754,0,.066,.122,3.498,12)
 rod(a,oak,.226,2.683,0,.059,.059,1.478,10).rotation.z=PI/2
 const sail=new T.Shape()
 sail.moveTo(-.213,2.662);sail.lineTo(.839,2.662)
 sail.lineTo(.984,1.946);sail.lineTo(.764,2.081)
 sail.lineTo(.684,1.9);sail.lineTo(.458,2.087)
 sail.lineTo(.295,1.856);sail.lineTo(.024,1.977)
 sail.lineTo(-.19,1.79);sail.closePath()
 const cloth=new T.ExtrudeGeometry(sail,{depth:.033,bevelEnabled:false})
 const pos=cloth.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)+.09+.174*(.6+.4*sin(pos.getX(i)*6))*(2.682-pos.getY(i)))
 cloth.computeVertexNormals()
 geo(a,'#fff1bc',cloth)
 ball(a,'#ffac36',.325,2.376,.224,.316,.316,.046,16)
 thread(a,blue,.043,[[-.151,2.143,.155],[.132,2.164,.202],[.542,2.124,.184],[.894,2.162,.128]],8)
 const pennant=new T.Shape()
 pennant.moveTo(-.294,3.41);pennant.lineTo(-1.192,3.49);pennant.lineTo(-.912,3.265)
 pennant.lineTo(-1.14,3.083);pennant.lineTo(-.294,2.967);pennant.closePath()
 geo(a,red,new T.ExtrudeGeometry(pennant,{depth:.047,bevelEnabled:false}))
 ball(a,brass,-.286,3.532,0,.183)
 thread(a,light,.029,[[-.286,3.224,0],[.386,2.629,-.086],[1.107,2.16,-.094],[1.802,1.873,0]],9)
 // The net curves over the gunwale. Each diagonal line terminates at its hems.
 const net=(u,v)=>[-.918+1.205*u+.15*v,1.59-v*(.923+.13*sin(u*PI)),1.006-.213*v-.166*u+.145*sin(PI*v)]
 for(let s of [-1,1])for(let j=-3;j<=4;j++){
  const i=j/5,j0=Math.max(0,-i/.758),j1=Math.min(1,(1-i)/.758)
  const point=v=>net(s>0?i+.758*v:1-i-.758*v,v)
  thread(a,'#ffe4a5',.016,[point(j0),point((j0+j1)/2),point(j1)],4,5)
 }
 for(let j of [0,1])thread(a,light,.029,[0,.3,.7,1].map(u=>net(u,j)),6)
 for(let j=0;j<5;j++)ball(a,j%2?milk:'#ff785a',...net(j/4,0),.107,.113,.121,8)
 // Buoy hangs from starboard.
 thread(a,milk,.028,[[.722,1.634,.498],[.781,1.436,.76],[.79,1.137,.779]],6)
 ball(a,red,.79,.932,.794,.367,.573,.361,12)
 rod(a,milk,.79,.927,.794,.192,.186,.139,12)
 rod(a,blue,.79,1.212,.794,.05,.072,.126,10)
 // Oar and a loose weathered plank low on the sand.
 const oar=group(p,-12.061,.795,-3.35,-.147)
 oar.rotation.z=-.986
 rod(oar,light,0,.295,0,.041,.061,2.21,10)
 box(oar,oak,0,-.811,0,.382,1.018,.131,.065)
 box(oar,blue,0,-1.058,0,.39,.122,.138,.043)
 ball(oar,oak,0,1.369,0,.25,.119,.12,8)
 box(p,wood,-12.983,.06,-3.028,1.349,.107,.217,.022).rotation.y=.247
 for(let [i,x,z,k] of [[0,-10.86,-5.396,.941],[1,-11.29,-5.666,.878],[2,-13.651,-4.29,.613],[3,-11.05,-4.129,.731],[2,-10.536,-3.994,.437]]){
  stone(p,i,x,k*.273,z,k,k*.793,k*.731,i*.64)
  if(i<2)sprig(p,x-.27,0,z+.117,.762)
 }
}
function coral(a,x,y,z,k,c){
 const root=group(a,x,y,z)
 root.scale.setScalar(k)
 for(let i of [-1,0,1]){
  let end=[i*.286,i<0?.764:i>.1?.656:.898,0]
  thread(root,c,.076,[[0,0,0],[0,.221,.07],[i*.231,.386,0],end],7,7)
  ball(root,c,...end,.161,.169,.162,8)
  if(i!==0){
   const pt=[i*.428,end[1]-.051,.024]
   thread(root,c,.054,[[i*.262,.455,0],[i*.406,.521,0],pt],4)
   ball(root,c,...pt,.119,.124,.119,8)
  }
 }
}
function starfish(a,x,y,z,s,r,c){
 const q=group(a,x,y,z,r);q.scale.setScalar(s)
 ball(q,c,0,0,0,.355,.19,.355,10)
 for(let i=0;i<5;i++){
  const arm=group(q,0,0,0,i*TAU/5)
  ball(arm,c,0,0,.176,.167,.119,.473,8)
  ball(arm,'#ffe79d',0,.059,.195,.063,.054,.065,6)
 }
}
function pool(p,parent){
 const x=12.215,z=-4.93
 const a=group(p,x,0,z)
 shade(parent,x,z,4.97,5.11,.37)
 // Colored shallows curve up to a scalloped band of tide-washed rocks.
 for(let [y,w,d,c] of [[.088,3.952,4.271,'#baf8df'],[.131,3.565,3.867,'#6ae3d9'],[.168,2.973,3.291,'#39ceda'],[.202,2.051,2.017,'#22bad3']])
  ball(a,c,0,y,0,w,.087,d,30)
 for(let i=0;i<18;i++){
  const t=i*TAU/18,b=(1-cos(t))/2
  const xx=1.704*sin(t),zz=1.956*cos(t),w=.645+.26*(i%3)/2,h=.26+b*(.59+.35*sin(i*1.4))
  stone(a,i,xx,h*.38,zz,w,h,.593+(i%2)*.135,t)
  if(i%3===1)ball(a,slate[(i+2)%4],xx*.827,.174,zz*.853,.451,.329,.407,8)
 }
 coral(a,-.879,.17,-1.027,1.156,'#ff797d')
 coral(a,.999,.17,-.943,.842,'#ff9356')
 coral(a,.249,.169,-1.308,.837,'#c881d8')
 for(let [x,z,h] of [[-1.503,-.642,.916],[1.32,-.788,1.068],[.594,-1.438,1.228]]){
  for(let i of [-1,0,1])leaf(a,x+.163*i,h*.42+.241,z,h*(i?.789:1),-i*.515,i?'#45c483':'#1aaa88')
 }
 starfish(a,-.955,.236,.587,1.131,-.62,'#ff9974')
 starfish(a,.736,.248,-.185,.894,.59,'#ffe263')
 starfish(a,.777,.038,2.208,.857,.81,'#ffa378')
 const twinkles=[[-.467,.281,-.535],[.221,.273,.553],[1.202,.264,.756]].map(([xx,y,zz])=>{
  const g=group(parent,x+xx,y,z+zz)
  ball(g,'#ffffed',0,0,0,.36,.06,.079,8)
  ball(g,'#ffffed',0,0,0,.07,.219,.088,8)
  batch(g);g.children[0].castShadow=g.children[0].receiveShadow=false
  return g
 })
 for(let j=0;j<11;j++)ball(a,'#adf9e5',1.379*sin(j*2.696),.193,1.386*cos(j*2.696),.151+(j%3)*.083,.045,.066,7)
 const crab=group(parent,x,.452,z+1.961)
 ball(crab,'#ff6446',0,.111,0,.561,.338,.373,14)
 for(let i of [-1,1]){
  ball(crab,vermilion,i*.117,.264,.074,.142,.196,.137,10)
  ball(crab,ink,i*.117,.312,.127,.097,.113,.096,8)
  ball(crab,milk,i*.114-.014,.334,.169,.036,.041,.029,7)
  for(let j=-1;j<=1;j++)ball(crab,red,i*(.241+(j+1)*.042),.03,j*.111,.203,.093,.089,8).rotation.z=-i*.448
  ball(crab,red,i*.317,.18,0,.098,.289,.116,8).rotation.z=-i*.728
  for(let m of [-1,1])ball(crab,'#fb4935',i*.397+m*.061,.314,.034,.133,.199,.152,8).rotation.z=-m*.394
 }
 batch(crab)
 return {twinkles,crab,x}
}
// The beam is a soft ribbon with a translucent falloff on all four edges.
// Its visible sweep stays in the back of the beach, away from walking paths.
function lightSweep(parent){
 const pos=[],colors=[],index=[]
 for(let [z,alpha] of [[.763,0],[1.414,.348],[6.57,.163],[11.62,.211],[13.432,0]]){
  const j=pos.length/3
  for(let [f,w] of [[-1,0],[-.442,.597],[0,1],[.442,.597],[1,0]]){
   pos.push(.129*f,-(z-.763)*.391+f*(.187+.073*z),z)
   colors.push(1,.856,.396,alpha*w)
  }
  if(j)for(let k=j;k<j+4;k++)index.push(k-5,k-4,k,k-4,k+1,k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 g.setIndex(index)
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 m.forceSinglePass=true
 const beam=new T.Mesh(g,m);beam.position.set(0,4.726,-5.07)
 parent.add(beam)
 return beam
}
export default function build(parent){
 const p=group(parent)
 const bulb=lighthouse(p,parent),beam=lightSweep(parent)
 shipwreck(p,parent)
 const {twinkles,crab,x}=pool(p,parent)
 // Keep the foreground clear for play.
 for(const [u,v] of [[-12.62,2.455],[-10.789,6.42],[-4.772,2.924],[-2.034,6.823],[2.662,4.102],[5.61,5.716],[13.602,2.818],[10.828,6.928]]){
  sprig(p,u,0,v,.355)
  ball(p,'#fff1ba',u+.295,.049,v+.012,.326,.144,.226,8)
  ball(p,'#e5ae68',u+.12,.031,v+.19,.143,.081,.107,7)
 }
 batch(p)
 return (t,active)=>{
  bulb.rotation.y=.743*t
  // Both lens faces shine. The rightward one briefly lights all the tide pool glints.
  beam.rotation.y=bulb.rotation.y+(sin(bulb.rotation.y)<0?PI:0)
  beam.material.opacity=Math.max(0,1-16*cos(beam.rotation.y)**2)**2
  beam.visible=beam.material.opacity>.003
  bulb.material.emissiveIntensity=(active>=3?.89:.28)+.125*cos(t*1.84)
  const u=sin(t*1.322)
  crab.position.x=x+.324*u*u*u
  crab.position.y=.379+.027*Math.abs(sin(t*8.1))
  crab.rotation.z=sin(t*6.61)*.079
  crab.rotation.y=.205*cos(t*1.322)
  for(let i=0;i<twinkles.length;i++)twinkles[i].scale.setScalar(.134+.836*Math.max(0,sin(t*3.07+i*2.094))**3+1.282*beam.material.opacity)
 }
}
