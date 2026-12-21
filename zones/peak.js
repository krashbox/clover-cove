import * as T from 'three'
import {group,box,ball,batch,shade,rod,leaf} from '../island.js'

const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos
const snow='#f2fbff', ice='#bcdef8', fir='#197e7d', spruce='#275a62',
  cocoa='#753d37', chestnut='#a64c37', toffee='#cd7046', butter='#ffda9b',
  red='#ef4249', berry='#b9273e', cream='#fff1ca', gold='#ffb536', navy='#333044'
function piece(p,geo,color,x,y,z){
  const a=new T.Mesh(geo,new T.MeshStandardMaterial({color}));p.add(a);a.position.set(x,y,z);return a
}
function tubing(p,points,r,c,n=14){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  return piece(p,new T.TubeGeometry(curve,n,r,7,false),c,0,0,0)
}
function star(p,x,y,z,r,c=gold,points=5){
  const outline=new T.Shape()
  for(let i=0;i<2*points;i++){
    const a=pi*i/points,k=r*(i%2?.46:.91)
    outline[i?'lineTo':'moveTo'](sin(a)*k,cos(a)*k)
  }
  outline.closePath()
  return piece(p,new T.ExtrudeGeometry(outline,{depth:.16*r,bevelThickness:.065*r,bevelSize:.065*r,bevelSegments:2}),c,x,y,z)
}
// Turn a rounded profile, then drape the skirt over each branch in soft scallops.
function tier(p,x,y,z,w,h,c,drape=0,n=20){
  const profile=[[0,0],[.77,0],[.96,.045],[1,.135],[.91,.27],[.63,.58],[.26,.925],[.14,.99],[0,1]]
  const geom=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(w*a,h*b)),n)
  if(drape){
    const attr=geom.attributes.position
    for(let i=0;i<attr.count;i++){
      const a=tau*Math.floor(i/profile.length)/n, b=i%profile.length
      const dip=(.65*cos(5*a)+.25*sin(3*a)+.21*sin(a))*drape
      attr.setY(i,attr.getY(i)+dip*profile[b][0]**3)
    }
    geom.computeVertexNormals()
  }
  return piece(p,geom,c,x,y,z)
}
function pine(p,x,z,k,phase){
  const tree=group(p,x,0,z,phase);tree.scale.setScalar(k)
  rod(tree,chestnut,0,.51,0,.17,.22,1,9)
  ball(tree,ice,0,.03,0,1.41,.28,1.19,10)
  for(let i=0;i<3;i++){
    const y=.49+i*.84,r=1.12-i*.19
    tier(tree,0,y,0,r,1.53,i?fir:spruce,.092)
    tier(tree,0,y+.283,0,r*.956,1.426,i===2?snow:'#dfedff',.135)
  }
}
function mountain(p,x,z,h,w,c){
  const base=group(p,x,0,z)
  base.scale.z=.46
  tier(base,0,-.1,0,w,h,c,0,12)
  tier(base,0,h*.60,0,w*.686,h*.401,'#d7eaff',.18,18)
}
function drifts(p,x,z,k){
  for(const [dx,h,r] of [[-.46,.42,.95],[.035,.78,1.03],[.46,.52,.87]])
    ball(p,'#e5f4ff',x+dx*k,.005,z+.12*h,r*k,h*k,r*k,10)
}
function chalet(p){
  const house=group(p,0,0,-5.04)
  box(house,cocoa,0,.24,0,5.82,.49,3.68,.14)
  box(house,chestnut,0,1.67,0,5.48,2.69,3.44,.09)
  for(let j=0;j<7;j++){
    const h=.59+j*.356
    box(house,j%2?'#c77043':'#d98150',0,h,0,5.78,.395,3.61,.13)
    for(let s of [-1,1]){
      const z=1.965+.035*(j%2)
      rod(house,cocoa,s*2.685,h,0,.231,.231,2*z,12).rotation.x=pi/2
      rod(house,'#eea262',s*2.685,h,z,.175,.175,.024,12).rotation.x=pi/2
      rod(house,'#cf7444',s*2.685,h,z+.016,.103,.103,.014,10).rotation.x=pi/2
    }
  }
  // Tapered logs in the gable, a ridge beam and snow rolled over the eaves.
  for(let j=0;j<5;j++)
    box(house,j%2?'#ba5b3d':'#c86943',0,3.01+.317*j,0,5.74-j*1.058,.35,3.61,.108)
  const a=Math.atan(.576)
  for(let s of [-1,1]){
    const side=group(house,s*1.69,3.655,0);side.rotation.z=-s*a
    box(side,berry,0,.04,0,4.2,.397,4.53,.13)
    box(side,'#df3845',0,.026,2.195,4.28,.372,.228,.11)
    box(side,cream,0,-.056,2.283,4.06,.092,.102,.042)
    box(side,ice,0,.268,0,4.34,.32,4.611,.149)
    box(side,snow,0,.398,0,4.37,.345,4.64,.168)
    for(let j=0;j<7;j++){
      const xx=s*(-1.63+.572*j),d=.174+.055*sin(j*4+s)
      ball(side,snow,xx,.328,2.21,.817,.306+d,.33,10)
      if(j%3!==0){
        rod(side,'#acf0ff',xx,-.134,2.224,.113,.018,.51+.19*sin(j*7-s),8).rotation.z=s*a
      }
    }
    for(let j=-2;j<=2;j++)
      ball(side,snow,s*2.035,.336,j*.83, .504,.42+.15*cos(j),1.06,10)
    // Soft snow banks against the sill.
    drifts(house,s*2.18,2.053,.97)
  }
  box(house,snow,0,5.04,0,.7,.409,4.61,.2)
  box(house,berry,0,4.58,2.185,.36,.299,.2,.085).rotation.z=pi/4
  const chimney=group(house,-1.918,0,-.395)
  box(chimney,'#a44138',0,4.219,0,.78,2.133,.76,.092)
  for(let i=0;i<4;i++)
    box(chimney,i%2?'#d45d42':'#eb835c',(i%2-.5)*.32,4.168+i*.264,.376,.352,.143,.069,.028)
  box(chimney,berry,0,5.273,0,.99,.278,.969,.098)
  box(chimney,snow,0,5.436,0,1.025,.241,1,.12)
  box(chimney,cocoa,0,5.556,0,.643,.03,.646,.014)
  // Door and recessed golden star window.
  const door=group(house,0,0,1.847)
  box(door,cocoa,0,1.414,0,1.79,2.595,.27,.134)
  box(door,butter,0,1.432,.099,1.628,2.53,.211,.101)
  box(door,berry,0,1.411,.184,1.427,2.377,.105,.047)
  for(let i=-2;i<=2;i++)
    box(door,i%2?'#e63846':red,i*.265,1.436,.237,.252,2.253,.062,.029)
  for(let [r,z,c] of [[.469,.291,berry],[.414,.321,cream],[.345,.362,'#377c80']])
    rod(door,c,0,1.984,z,r,r,.073,28).rotation.x=pi/2
  star(door,0,1.995,.409,.284,'#ffdf58')
  ball(door,gold,.449,1.089,.341,.198,.198,.155,12)
  box(door,'#a9543a',0,.092,.527,2.221,.193,.679,.073)
  box(door,'#dc904f',0,.199,.343,2.044,.215,.523,.068)
  for(let s of [-1,1]){
    const window=group(house,s*1.701,1.644,1.879)
    box(window,cocoa,0,0,0,1.297,1.355,.225,.094)
    box(window,cream,0,0,.103,1.177,1.235,.142,.062)
    box(window,'#f57d29',0,0,.156,1.027,1.102,.097,.045)
    box(window,'#ffd061',0,.031,.207,.962,1.014,.07,.035)
    box(window,butter,0,0,.256,.082,1.164,.084,.04)
    box(window,butter,0,0,.258,1.102,.092,.082,.041)
    box(window,fir,0,-.653,.166,1.411,.173,.406,.06)
    ball(window,snow,0,-.568,.272,1.433,.197,.337,12)
    box(window,chestnut,0,.692,.123,1.371,.173,.382,.077)
    ball(window,snow,0,.765,.167,1.379,.218,.398,12)
    for(let j=0;j<3;j++){
      leaf(window,-.18+.159*j,-.536,.388,.347,(1-j)*1.19,spruce)
      ball(window,red,.12*j-.118,-.526+.086*(j%2),.449,.134,.137,.137,8)
    }
  }
  // Small hanging evergreen garland with enamel lights.
  for(let s of [-1,1]){
    const arc=t=>[s*(.417+t*2.153),3.442-.646*t-.328*sin(pi*t),1.999]
    tubing(house,[0,.25,.5,.75,1].map(arc),.092,spruce)
    for(let j=0;j<6;j++){
      const [x,y,z]=arc((j+.43)/6)
      ball(house,[red,'#ffcd34','#79e2cb'][j%3],x,y-.044,z+.061,.187,.224,.185,10)
    }
  }
  // North star framed in the center gable.
  for(let [r,c,z] of [[.501,cocoa,1.893],[.461,cream,1.964],[.369,'#29697a',2.03]])
    rod(house,c,0,3.481,z,r,r,.115,30).rotation.x=pi/2
  star(house,0,3.481,2.101,.337,'#ffe06e',4)
}
// Bent ash runners, red boards, brass tacks, and a folded plaid scarf.
function sleigh(p){
  const sleigh=group(p,-12.174,0,-3.821,-.298)
  for(let s of [-1,1]){
    const z=s*.563
    const arc=[[-1.483,.189,z],[-1.277,.114,z],[.941,.114,z],[1.37,.213,z],[1.597,.524,z],[1.528,.853,z],[1.26,.963,z],[1.123,.811,z]]
    tubing(sleigh,arc,.106,berry,28)
    tubing(sleigh,arc.map(([x,y,z])=>[x,y,z+.079*s]),.034,0xffbe57,28)
    for(let i of [-1,1]){
      box(sleigh,chestnut,.77*i-.087,.391,z,.147,.582,.172,.054).rotation.z=-.222*i
      ball(sleigh,gold,.793*i-.087,.456,z+.076*s,.103,.106,.064,8)
    }
    ball(sleigh,gold,1.122,.817,z,.214,.217,.223,10)
    box(sleigh,toffee,-.088,.583,z,2.464,.235,.14,.053)
  }
  for(let j=-2;j<=2;j++){
    box(sleigh,j%2?'#f04940':'#fc7652',-.131,.742,j*.305,2.496,.157,.289,.064)
    for(let i of [-1,1])ball(sleigh,gold,.956*i-.11,.82,j*.305,.084,.037,.085,7)
  }
  box(sleigh,butter,1.125,.77,0,.168,.174,1.27,.079)
  tubing(sleigh,[[1.304,.924,-.562],[1.55,.454,-.109],[1.665,.279,.427],[1.466,.39,.59],[1.304,.924,.562]],.034,butter,16)
  const knit=group(sleigh,-.497,.875,.258,.088)
  box(knit,'#31b6b2',0,0,-.111,.741,.131,1.296,.057)
  const fold=group(knit,0,-.25,.527)
  fold.rotation.x=-.176
  box(fold,'#259b9e',0,0,0,.741,.62,.133,.063)
  for(const x of [-.254,.121,.226]){
    const w=x<.2?.053:.028
    box(knit,'#f8ddab',x,.061,-.098,w,.012,1.167,0)
    box(fold,'#ffe6c8',x,0,.064,w,.523,.012,0)
  }
  for(const z of [-.523,-.455,.041,.38])
    box(knit,'#ffeeba',0,.061,z,.691,.018,.041,0)
  for(const y of [-.181,-.089,.183])
    box(fold,cream,0,y,.068,.708,.015+.022,.009,0)
  for(let j=-3;j<=3;j++)
    box(fold,j%2?'#38c7b6':cream,j*.098,-.34,.009,.069,.197,.08,.03)
  ball(sleigh,snow,-1.133,.825,-.308,.44,.146,.552,9)
}
function snowPal(p){
  const man=group(p,12.208,0,-3.762,-.162)
  const raspberry='#eb375e',blue='#36859c'
  ball(man,'#e2f4ff',0,.828,0,1.919,1.809,1.779,24)
  ball(man,snow,0,2.008,.025,1.654,1.492,1.539,24)
  for(let j=0;j<2;j++){
    const y=.612+j*.415
    ball(man,navy,0,y,.892,.173,.177,.096,12)
  }
  const face=group(man,0,2.008,.022)
  face.rotation.x=-.16
  for(let s of [-1,1]){
    ball(face,navy,.321*s,.077,.709,.147,.194,.091,14)
    ball(face,'#ffffff',.321*s-.017,.115,.749,.056,.056,.039,8)
    ball(face,'#ff96a4',.477*s,-.079,.621,.242,.133,.073,11).rotation.y=.538*s
  }
  const carrot=group(face,0,-.034,.916,-.159)
  rod(carrot,'#ff8727',0,0,0,.023,.125,.404,13).rotation.x=pi/2
  ball(carrot,'#ff962b',0,0,.185,.079,.076,.092,8)
  for(let j=-2;j<=2;j++)
    ball(face,cocoa,j*.099,-.273+.019*j*j,.719,.066,.066,.063,8)
  const cap=group(man,.061,2.49,0)
  cap.rotation.z=-.15
  ball(cap,raspberry,0,0,0,1.594,1.15,1.542,20)
  ball(cap,cream,0,.594,0,.468,.457,.478,14)
  rod(cap,'#be2349',0,.023,0,.79,.827,.193,27)
  for(let j=0;j<22;j++){
    const a=tau*j/22
    ball(cap,'#df2d52',.796*sin(a),.029,.785*cos(a),.248,.283,.156,8).rotation.y=a
  }
  star(cap,-.183,.074,.845,.191,'#ffe281')
  ball(man,blue,0,1.431,.027,1.655,.446,1.474,20)
  for(let j of [-1,1]){
    const strip=group(man,.44+(j*.143),1.145,.809)
    strip.rotation.x=-.375
    strip.rotation.z=j*.214+.17
    const h=.751+j*.119
    box(strip,'#38a9ad',0,0,0,.267,h,.168,.074)
    for(let k=0;k<2;k++)
      box(strip,cream,0,-h*.5+.126+.088*k,0,.279,.039,.174,.018)
  }
  for(let s of [-1,1]){
    const arm=group(man,s*.75,1.058,.104)
    arm.rotation.z=-s*(s<0?.852:1.864)
    rod(arm,cocoa,0,.409,0,.066,.085,.941,9)
    rod(arm,cream,0,.789,0,.156,.163,.15,12)
    ball(arm,raspberry,0,1.034,0,.41,.513,.339,13)
    ball(arm,raspberry,.176*s,.97,.024,.189,.238,.221,10)
    if(s<0){
      const wand=group(arm,0,1.021,.129)
      wand.rotation.z=-.711
      rod(wand,'#be793e',0,.283,0,.045,.047,.704,8)
      star(wand,0,.732,.017,.42,gold,4)
      star(wand,0,.732,.102,.245,'#fff2a5',4)
    }
  }
  for(let [x,z,r] of [[1.184,.749,.278],[.822,.89,.18],[1.421,.382,.23],[-1.313,.474,.207],[-.996,.632,.262]])
    ball(man,'#e8f6ff',x,r*.89,z,r*2,r*2,r*2,12)
}
export default function build(parent){
  const solid=group(parent)
  for(const [x,z,h,w,c] of [
    [-3.84,-7.535,5.09,1.96,'#81badf'],[-2.36,-7.519,5.745,2.022,'#aed9ee'],
    [3.565,-7.541,5.642,2.06,'#92bddf'],[4.81,-7.612,3.649,1.032,'#76aace'],
    [-12.189,-6.812,4.021,2.021,'#93c5e9'],[12.217,-6.798,4.445,2.028,'#96c4e7']
  ])mountain(solid,x,z,h,w,c)
  for(const [x,z,k] of [
    [-4.54,-5.652,1.192],[4.638,-5.357,1.091],[-4.704,-3.809,.717],[4.073,-3.409,.602],
    [-13.173,-5.924,1.064],[-10.986,-5.62,.746],[13.37,-5.946,.847],[11.081,-5.862,.778]
  ])pine(solid,x,z,k,x*.913)
  chalet(solid)
  sleigh(solid)
  snowPal(solid)
  for(const [x,z,k] of [[-4.53,-3.1,.92],[4.64,-3.02,1.08],[-11.24,-4.94,.96],[13.58,-4.771,.803]])
    drifts(solid,x,z,k)
  // Little bobbles of snow and pale snowdrops leave both paths entirely clear.
  for(const [x,z] of [[-12.496,3.985],[-3.29,3.391],[5.61,2.994],[3.85,5.939],[13.477,6.451],[-2.716,6.468]]){
    const clump=group(solid,x,0,z,.452*sin(x))
    ball(clump,'#e9f5ff',0,0,0,1.096,.221,.531,10)
    for(let j of [-1,1]){
      leaf(clump,j*.214,.118,-.085,.391,-.762*j,'#65b6b6')
      ball(clump,snow,j*.141,.245,.021,.186,.311,.181,9).rotation.z=j*.271
    }
  }
  for(const [x,z,dx] of [[12.928,-3.064,.226],[-13.169,-3.084,-.191]]){
    for(let i=0;i<4;i++){
      const foot=ball(solid,'#abcfec',x+i*dx,.007,z+i*.162+(i%2)*.104,.142,.018,.269,8)
      foot.rotation.y=dx*4
    }
  }
  batch(solid)
  for(const params of [
    [0,-4.769,9.49,6.91,.50],[-4.606,-4.217,3.179,4.62,.23],[4.395,-4.229,3.084,4.603,.25],
    [-12.064,-5.942,6.114,3.441,.29],[12.111,-6.012,6.156,3.802,.28],
    [-12.154,-3.821,4.722,2.821,.42],[12.208,-3.761,3.934,2.961,.37]
  ]) shade(parent,...params)
  // Warm reflected light on the porch and a matching bloom over each lit pane.
  const glow=new T.SpriteMaterial({map:shade.map,transparent:true,color:0xffab41,opacity:.31,blending:T.AdditiveBlending,depthWrite:false})
  for(const s of [-1,1]){
    const a=new T.Sprite(glow)
    a.position.set(s*1.701,1.644,-2.798);a.scale.setScalar(2.32);parent.add(a)
  }
  const steam=Array.from({length:4},()=>{
    const puff=ball(parent,snow,0,0,0,1,1,1,9)
    puff.material=new T.MeshBasicMaterial({color:'#fffaff',transparent:true,depthWrite:false})
    puff.castShadow=puff.receiveShadow=false
    return puff
  })
  return (t,active)=>{
    glow.opacity=.278+.024*sin(t*1.297)+(active===3?.112:0)
    for(let j=0;j<steam.length;j++){
      const a=steam[j],q=(t*.304+j*.25)%1
      a.position.set(-1.914+q*q*.941+.118*sin(q*7+t*.87),5.573+1.988*q,-5.435+.193*sin(q*4+t*.72))
      a.scale.setScalar(.272+.866*q)
      a.material.opacity=.615*sin(pi*q)
    }
  }
}
