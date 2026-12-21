import * as T from 'three'
import {group,box,ball,batch,shade,rod,leaf} from '../island.js'

const {sin,cos,PI} = Math, TAU = PI * 2
const candy='#ff9ebb',pearl='#fff6cc',iris='#9691e4',wood='#935c6e',ink='#4b2e49'
function part(p,geo,col,x=0,y=0,z=0){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col}))
  m.position.set(x,y,z); p.add(m); return m
}
function surface(p,points,n,col){
  return part(p,new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),n),col)
}
function stroke(p,col,points,r,n=9){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  return part(p,new T.TubeGeometry(curve,n,r,6,false),col)
}
function colors(geo,fn){
  const pos=geo.attributes.position,values=[]
  for(let i=0;i<pos.count;i++) values.push(...fn(pos.getX(i),pos.getY(i),pos.getZ(i),i).toArray())
  geo.setAttribute('color',new T.Float32BufferAttribute(values,3))
  return geo
}
// A soft radial falloff shared by the glowing glass, moonlight, and tiny fireflies.
function glowTexture(){
  const n=64, a=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const q=((i+.5-n/2)**2+(j+.5-n/2)**2)/(n*n*.25)
    const k=(i+j*n)*4
    a[k]=a[k+1]=a[k+2]=255
    a[k+3]=255*Math.max(0,Math.exp(-q*5)-.007)
  }
  const tex=new T.DataTexture(a,n,n)
  tex.magFilter=tex.minFilter=T.LinearFilter; tex.needsUpdate=true;return tex
}
function fivePoint(p,x,y,z,r,col){
  const s=new T.Shape()
  for(let i=0;i<10;i++){
    const t=i*PI/5,k=i%2?r*.48:r
    s[i?'lineTo':'moveTo'](sin(t)*k,cos(t)*k)
  }
  s.closePath()
  return part(p,new T.ExtrudeGeometry(s,{depth:r*.24,bevelThickness:r*.11,bevelSize:r*.1,bevelSegments:3}),col,x,y,z)
}

export default function build(parent){
  let seed=70931
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const grove=group(parent),lights=group(parent),ponds=group(parent),hats=group(parent)
  const lanterns=[],ripples=[]
  // Concentric coloured rings make each pool deepen from its turquoise shore.
  function pond(x,z,w,d){
    const m=group(ponds,x,.046,z), n=76
    const rings=[[0,'#493b91'],[.31,'#5445a6'],[.6,'#615fbf'],[.82,'#4c82be'],[.94,'#51c9cf'],[.967,'#abf5e2'],[.987,'#85bdcb'],[1,'#566098']]
    const pos=[],c=[],idx=[]
    for(let j=0;j<rings.length;j++)for(let i=0;i<n;i++){
      const t=i*TAU/n,k=rings[j][0]*(.96+.019*sin(5*t)+.021*cos(3*t))
      pos.push(w*k*sin(t),j===7?-.029:0,d*k*cos(t))
      c.push(...new T.Color(rings[j][1]).toArray())
      if(j){
        const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
        idx.push(a,a+n,b,b,a+n,b+n)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setIndex(idx);g.computeVertexNormals()
    part(m,g,'#ffffff')
    for(let i=0;i<Math.floor(w*9);i++){
      const a=rand()*TAU,r=.2+rand()*.62
      ripples.push([x+sin(a)*w*r,z+cos(a)*d*r,.14+.53*rand(),i%4?'#a4deff':'#f8f5ff'])
    }
  }
  pond(0,-5.37,5.57,3.04)
  pond(12.22,-4.83,2.09,2.36)
  batch(ponds)
  const water=ponds.children[0]
  water.castShadow=false;water.material.roughness=.46
  water.material.emissive.set('#453b82'); water.material.emissiveIntensity=.34
  for(let i=0;i<8;i++) ripples.push([.46*sin(i*4.1),-5.98+i*.22,1.18-i*.082,'#ffdfa0'])

  // A deeply notched pad supports a two-tier lotus. All petals curve up from the water.
  const padGeo=new T.CylinderGeometry(1,.94,.095,28,1,false,.21,TAU-.42)
  const petalGeo=new T.SphereGeometry(.5,8,5)
  const petals=petalGeo.attributes.position
  for(let i=0;i<petals.count;i++){
    const z=petals.getZ(i)
    petals.setX(i,petals.getX(i)*(1-z*.69))
    petals.setY(i,petals.getY(i)+z*z*.67)
  }
  petalGeo.computeVertexNormals()
  function lotus(p,x,y,z,k,col){
    const a=group(p,x,y,z,rand()*3)
    a.scale.setScalar(k)
    for(let i=0;i<12;i++){
      const inside=i>=7,t=inside?(i-7)*TAU/5+.18:i*TAU/7
      const q=group(a,0,0,0,t)
      const petal=part(q,petalGeo,inside?'#fff2d7':col,0,inside?.25:.18,inside?.19:.33)
      petal.scale.set(inside?.31:.42,.24,inside?.58:.73)
      petal.rotation.x=inside?-.91:-.38
    }
    ball(a,'#ffc154',0,.39,0,.4,.36,.4,9)
  }
  function pad(x,z,r,a,flower=0,col=candy){
    const p=group(grove,x,.113+(1.69-r)*.022,z,a)
    const plate=part(p,padGeo,rand()<.5?'#49bca2':'#74d796')
    plate.scale.set(r,1,r*.91)
    for(let j=0;j<4;j++){
      const t=.72+j*1.6
      const v=ball(p,'#92e7a4',sin(t)*r*.53,.048,cos(t)*r*.48,r*.047,.016,r*.71,6)
      v.rotation.y=t
    }
    if(flower)lotus(p,0,.049,0,flower,col)
  }
  pad(-2,-4.18,.97,.65,1.16)
  pad(-3.19,-4.92,.62,-.38)
  pad(-2.48,-6.34,.78,1.44,.74,'#caa4ff')
  pad(-1.65,-6.95,.39,-1.01)
  pad(1.68,-4.13,.56,-.47)
  pad(2.94,-4.85,.93,.55,.93,'#ff94c9')
  pad(2.14,-6.48,.85,1.22,.71,'#c9afff')
  pad(3.03,-6.14,.4,-.67)
  pad(12.21,-4.96,1.69,-.92)
  pad(10.94,-3.82,.68,-.39,.89)
  pad(13.6,-3.69,.58,.66,.62,'#ffe491')
  pad(12.82,-3.15,.45,.55)

  // Planks, cut-log posts, and a matched pair of brass-bound, amber glass lamps.
  for(let i=0;i<7;i++){
    const z=-2.52-.325*i,w=2.16+rand()*.08
    box(grove,i%3?'#d4896d':'#f2aa76',0,.166,z,w,.209,.326,.046).rotation.y=(rand()-.5)*.022
    for(let sign of [-1,1])rod(grove,wood,sign*.754,.272,z,.033,.033,.016,6)
  }
  for(let sign of [-1,1])for(let z of [-2.83,-4.35]){
    const x=sign*1.031
    rod(grove,wood,x,.342,z,.16,.186,.69,12)
    rod(grove,'#f7bd80',x,.69,z,.154,.154,.032,12)
    rod(grove,'#765063',x,.486,z,.178,.178,.094,12)
    if(z>-3)continue
    rod(grove,'#efbc4b',x,.74,z,.24,.19,.104,8)
    rod(lights,pearl,x,1.042,z,.174,.197,.504,8)
    for(let a=0;a<4;a++)rod(grove,wood,x+.183*sin(.78+a*1.571),1.05,z+.183*cos(.78+a*1.571),.022,.024,.49,6)
    rod(grove,'#77557d',x,1.36,z,.064,.303,.198,8)
    ball(grove,'#ffd369',x,1.47,z,.138,.168,.138,8)
    lanterns.push([x,1.075,z+.23,1.8,'#ffac59',.46])
  }

  // A sleepily smiling, bevelled crescent with a little star in its hollow.
  const moon=group(parent,-.02,2.087,-5.99)
  moon.rotation.x=-.154
  const crescent=new T.Shape()
  crescent.moveTo(.52,1.36)
  crescent.bezierCurveTo(-.47,1.76,-1.53,.99,-1.53,0)
  crescent.bezierCurveTo(-1.53,-.9,-.85,-1.52,.02,-1.52)
  crescent.bezierCurveTo(.71,-1.52,1.21,-1.07,1.4,-.54)
  crescent.quadraticCurveTo(1.445,-.362,1.29,-.422)
  crescent.bezierCurveTo(.484,-.908,-.296,-.337,-.296,.38)
  crescent.bezierCurveTo(-.296,.853,.05,1.12,.5,1.224)
  crescent.quadraticCurveTo(.65,1.27,.52,1.36)
  const bodyGeo=new T.ExtrudeGeometry(crescent,{depth:.301,bevelThickness:.136,bevelSize:.113,bevelSegments:4,curveSegments:12})
  const gold=new T.Color('#ffb345'),cream=new T.Color('#fffabe')
  colors(bodyGeo,(x,y,z)=>gold.clone().lerp(cream,T.MathUtils.clamp((y+1.67)*.254+z*.46-.13,0,1)))
  const body=part(moon,bodyGeo,'#ffffff',0,0,-.15)
  body.material.vertexColors=true;body.material.roughness=.59
  body.material.emissive.set('#ffbe3a');body.material.emissiveIntensity=.47
  const face=group(moon,-.94,-.148,.302)
  for(let sign of [-1,1]){
    const x=sign*.281
    stroke(face,'#995538',[[x-.112,.032,0],[x,-.044,0],[x+.112,.032,0]],.03,8)
    ball(face,'#ff906b',sign*.388,-.144,.005,.212,.117,.042,9)
  }
  stroke(face,'#995538',[[-.068,-.155,0],[0,-.192,0],[.068,-.155,0]],.021,6)
  batch(face)
  const star=fivePoint(moon,.684,.4,.046,.585,'#fff6a6')
  star.material.emissive.set('#ffd269');star.material.emissiveIntensity=.69
  lanterns.push([-.05,2.084,-6.37,6.6,'#ffb658',.36],[.64,.37,-5.79,2.97,'#ffd28d',.16])
  for(let i=0;i<3;i++)fivePoint(lights,[-1.94,1.77,1.967][i],[2.14,3.19,1.55][i],-6.34,[.202,.233,.13][i],pearl).rotation.z=i-.73

  // Framing willows. The long strands all swing about their shared high pivot.
  const vines=group(parent,0,3.54,0)
  const budGeo=new T.SphereGeometry(.5,6,4),blade=budGeo.attributes.position
  for(let i=0;i<blade.count;i++){
    blade.setX(i,blade.getX(i)*(1+blade.getY(i)))
    blade.setZ(i,blade.getZ(i)*(1+blade.getY(i)))
  }
  budGeo.computeVertexNormals()
  function willow(x,z,k,hand){
    const a=group(grove,x,0,z);a.scale.setScalar(k)
    const h=group(vines,x,-3.54,z);h.scale.setScalar(k)
    const bark='#775678'
    stroke(a,bark,[[0,0,0],[.12*hand,1.11,0],[-.2*hand,2.7,0],[-.09,3.66,.03]],.31)
    for(let s of [-1,1]){
      stroke(a,bark,[[0,1.42,0],[.74*s,2.2,.068],[.98*s,3.39,0]],.154,6)
      ball(a,bark,s*.311,.155,0,1.143,.412,.54,10).rotation.z=-s*.25
    }
    const parts=[
      [0,3.63,-.184,2.66,2.38,2.32,'#439fa8'],[-.93,3.139,.08,1.63,2.34,2.02,'#4ab9b4'],
      [.96,3.26,.064,1.51,2.22,1.96,'#54c2b4'],[0,4.306,-.098,2.55,1.826,2.39,'#79daba'],
      [-.08,3.45,.823,1.96,2.04,1.47,'#61cec0'],[-.888,4.043,.393,1.548,1.46,1.61,'#72d8bb'],
      [.886,3.932,.454,1.473,1.561,1.46,'#65d5b1'],[.137,4.249,.712,1.593,1.328,1.525,'#89dfb1']
    ]
    for(let [xx,y,zz,w,b,d,col] of parts)ball(a,col,xx,y,zz,w,b,d,14)
    for(let i=0;i<13;i++){
      const t=(i/12-.5)*PI*1.13
      const xx=sin(t)*1.536,zz=cos(t)*1.38
      const low=.56+rand()*1.59,high=3.71+rand()*.39
      const pts=[[xx*.79,high,zz*.76],[xx,(high*2+low)/3,zz],[xx+.047,low+.67,zz+.105],[xx-.09,low,zz+.143]]
      stroke(h,'#428f99',pts,.026,6)
      const col=['#a9eca9','#75dcc1','#90e6be'][i%3]
      for(let j=0;j<8;j++){
        const s=j%2?1:-1,u=j/7
        const b=part(h,budGeo,col,xx+(u<=.3?u-.3:0)*xx*.52+s*.062,high-.54-(high-low-.54)*u,zz+u*.163)
        b.scale.set(.202,.468,.149)
        b.rotation.z=s*.395
      }
    }
    for(let j=0;j<3;j++){
      const u=hand*(.22+j*.31),d=1.84+j*.382
      rod(a,'#cf9578',-u,d+.586,.78,.018,.018,1.23,5)
      ball(lights,'#ffdf83',x-u*k,d*k,z+.78*k,.218,.294,.218,8)
      lanterns.push([x-u*k,d*k,z+.78*k+.15,1.14,'#ffb35e',.42])
    }
  }
  willow(-4.1,-6.67,1,1)
  willow(4.08,-6.73,.942,-1)
  batch(vines)
  vines.children[0].castShadow=false

  // The mushroom gills are fluted and lit from within. The white spots follow
  // the slope of the caps, so they read as markings from above and at eye height.
  const capCurve=[[0,-.021],[.52,-.1],[.871,-.057],[.982,.014],[1,.119],[.939,.267],[.772,.51],[.56,.679],[.317,.785],[.107,.82],[0,.823]]
  function mushroom(x,z,r,height,angle,col1,col2){
    const stem=group(grove,x,0,z)
    const scale=height*.37
    surface(stem,[[0,0],[r*.42,0],[r*.384,height*.21],[r*.276,height*.57],[r*.219,height*.87],[r*.316,height]],14,'#f2deee')
    ball(stem,'#e4b1dc',0,height-scale*.58,0,r*.79,r*.157,r*.79,12)
    const a=group(hats,x,height,z),b=group(lights,x,height,z)
    for(const g of [a,b]){g.rotation.z=angle;g.scale.setScalar(r)}
    const cap=surface(a,capCurve,28,'#ffffff')
    const baseCol=new T.Color(col1),tipCol=new T.Color(col2)
    colors(cap.geometry,(x,y,z,i)=>{
      const j=i%capCurve.length
      if(j<4)return new T.Color(j===3?'#ffefdd':'#ffe4b3')
      return baseCol.clone().lerp(tipCol,(j-4)/6)
    })
    for(let j=0;j<12;j++){
      const t=j*TAU/12
      const gill=ball(b,pearl,.62*sin(t),-.08,.62*cos(t),.139,.131,.662,6)
      gill.rotation.y=t
    }
    for(let j=0;j<11;j++){
      const t=j*TAU/11+.08,d=j%3?.127:.213
      const g=group(b,.888*sin(t),.341,.888*cos(t),t)
      ball(g,'#fff4cf',0,0,0,d,d*.9,.045,7).rotation.x=-.606
    }
    for(let j=0;j<6;j++){
      const t=j*TAU/6-.32
      const g=group(b,.563*sin(t),.678,.563*cos(t),t)
      ball(g,pearl,0,0,0,.15,.135,.049,7).rotation.x=-1.04
    }
    lanterns.push([x,height-r*.06,z+r*.39,3.2*r,col2,.49])
  }
  mushroom(-12.32,-5.78,1.54,2.665,.096,'#9861df','#ffb7ed')
  mushroom(-10.99,-4.574,.86,1.72,-.21,'#2774c4','#79fff7')
  mushroom(-13.32,-4.183,.89,1.32,.209,'#347cc6','#75ffdc')
  mushroom(-11.96,-3.675,.61,.888,-.117,'#d765bb','#ffc991')
  mushroom(-10.978,-3.316,.388,.5,-.275,'#866acb','#efb0fc')
  batch(hats)
  hats.children[0].material.emissive.set('#bc71cd')
  shade(parent,-12.22,-4.705,4.19,4.64,.38)

  // A soft, wide-mouthed frog prince. Eye highlights and pupils blink together.
  const frog=group(parent,12.234,.155,-4.824,-.134)
  const skin='#70d784',limbs='#65c287',lime='#9ce887',cheek='#ff9b9c'
  const faceRoot=group(frog),eyes=group(frog,0,2.319,0)
  ball(faceRoot,skin,0,.945,0,2.17,1.87,1.79,20)
  ball(faceRoot,'#fff2b9',0,.899,.29,1.844,1.596,1.482,18)
  ball(faceRoot,lime,0,1.759,-.015,2.842,1.512,1.99,24)
  for(let s of [-1,1]){
    const x=.879*s
    ball(faceRoot,skin,x,2.268,.09,1.046,1.052,1.186,16)
    ball(eyes,'#fffadf',x,0,.296,.872,.884,.843,17)
    ball(eyes,ink,x-.035*s,.111,.557,.625,.685,.47,16)
    ball(eyes,'#fffef1',x-.106-.031*s,.258,.767,.174,.177,.068,10)
    ball(eyes,'#f8e0e5',x+.078-.031*s,.021,.779,.089,.1,.044,8)
    ball(faceRoot,'#5d855b',s*.116,1.925,.969,.068,.072,.04,8)
    ball(faceRoot,cheek,s*.936,1.664,.744,.43,.228,.078,14).rotation.y=s*.561
    ball(faceRoot,limbs,s*1.017,.501,-.098,.905,.981,1.169,15).rotation.z=-s*.496
    ball(faceRoot,skin,s*.975,.182,.573,.955,.343,.652,12)
    ball(faceRoot,limbs,s*.739,.749,.643,.415,1.009,.527,14).rotation.z=-s*.31
    for(let i=0;i<3;i++){
      ball(faceRoot,lime,s*(.445+i*.153),.351,.937-(i-1)**2*.055,.221,.244,.372,9)
      ball(faceRoot,skin,s*(.96+i*.175),.141,.765-i*.11,.273,.226,.44,9)
    }
  }
  stroke(faceRoot,ink,[[-.66,1.78,.872],[-.38,1.653,.949],[0,1.605,.971],[.38,1.653,.949],[.66,1.78,.872]],.034,12)
  // A scalloped circlet with five bead-tipped points, and a coral jewel.
  const crown=group(faceRoot,0,2.391,-.057,-.12)
  crown.rotation.z=-.091
  const crownGeo=new T.CylinderGeometry(.554,.4,.62,50,1,true)
  const pos=crownGeo.attributes.position
  for(let i=0;i<pos.count;i++){
    const t=Math.atan2(pos.getX(i),pos.getZ(i))
    if(pos.getY(i)>0)pos.setY(i,.132+.289*((1+cos(t*5))*.5)**2)
  }
  crownGeo.computeVertexNormals()
  part(crown,crownGeo,'#ffd15c',0,.31,0)
  const inner=crownGeo.clone(),idx=inner.index
  for(let i=0;i<idx.count;i+=3){const a=idx.getX(i);idx.setX(i,idx.getX(i+1));idx.setX(i+1,a)}
  inner.computeVertexNormals()
  part(crown,inner,'#efa043',0,.31,0).scale.set(.95,1,.95)
  rod(crown,'#ffb43e',0,.123,0,.469,.46,.135,28)
  ball(crown,'#ff7282',0,.303,.466,.213,.256,.128,10)
  for(let j=0;j<5;j++){
    const t=TAU*j/5
    ball(crown,'#ffe78a',.545*sin(t),.74,.545*cos(t),.172,.177,.172,9)
  }
  batch(faceRoot);batch(eyes)
  shade(parent,12.245,-4.794,3.574,2.861,.31,.17)

  // Water-worn stone, velvet rushes and low pockets of marsh flowers.
  function rush(x,z,k){
    const a=group(grove,x,0,z,rand()-.5)
    a.scale.setScalar(k)
    for(let j=0;j<4;j++)leaf(a,(j-1.5)*.12,.346+rand()*.146,rand()*.16,.78+rand()*.3,(1.5-j)*.48,j%2?'#69c3aa':'#70c98c')
    for(let j of [-1,1]){
      const h=1.04+.16*j
      rod(a,'#87c89e',.143*j,h*.48,-.077,.019,.029,h,6)
      ball(a,'#b47978',.143*j,h,-.077,.165,.448,.16,7)
    }
  }
  for(const [x,z,k] of [[-5,-4.75,1.07],[-3.49,-3.62,.88],[3.67,-3.54,.821],[4.91,-4.736,.98],[-13.826,-5.012,.99],[-10.713,-5.84,1.1],[13.69,-6.093,1.182],[10.836,-6.032,1.08]])rush(x,z,k)
  for(let [x,z,k] of [[-4.549,-3.77,.83],[4.41,-3.871,.78],[-13.28,-3.245,.69],[-10.57,-5.371,.553],[13.736,-5.725,.57],[10.726,-5.474,.574]]){
    for(let i=-1;i<2;i++)ball(grove,['#a399cf','#bfa8d7','#8183c5'][i+1],x+.479*k*i,.221*k,z+.202*i,k*(i?.64:.9),k*(i?.581:.813),.85*k,10)
  }
  for(const [x,z,k] of [[-13.72,-3.682,.81],[-12.81,-3.805,.63],[-12.357,-3.345,.618],[-11.635,-3.677,.807],[-10.667,-3.363,.538]]){
    for(let j=-1;j<2;j++)leaf(grove,x+j*.142*k,.235*k,z,.647*k,-j*.813,j?'#64bad4':'#8fe1b6')
    ball(lights,'#a5fff2',x+.182*k,.489*k,z,.14*k,.186*k,.14*k,8)
  }
  for(let [x,z] of [[-13.25,2.49],[-10.57,4.97],[-5.26,2.27],[-2.34,5.18],[3.37,4.41],[5.38,2.67],[10.59,2.817],[13.9,5.125]]){
    for(let j=-1;j<2;j++){
      const xo=x+j*.347,zo=z+rand()*.387
      leaf(grove,xo,.127,zo,.388,j*.71,'#70caa0')
      if(j!==0)ball(grove,j<0?iris:candy,xo-j*.115,.267,zo,.149,.224,.164,8).rotation.z=j*.48
    }
  }
  batch(grove)
  batch(lights)
  const luminous=lights.children[0]
  luminous.material=new T.MeshBasicMaterial({vertexColors:true})
  luminous.castShadow=luminous.receiveShadow=false

  // One instanced layer for travelling glints, another for all the soft light.
  const texture=glowTexture(),matrix=new T.Object3D()
  const shimmer=new T.InstancedMesh(new T.CircleGeometry(1,9),new T.MeshBasicMaterial({transparent:true,opacity:.81,depthWrite:false}),ripples.length)
  shimmer.frustumCulled=false; parent.add(shimmer)
  ripples.forEach((r,i)=>shimmer.setColorAt(i,new T.Color(r[3])))
  const insects=[]
  for(let i=0;i<51;i++){
    const side=i%4, x=side===0?-12.21:side===1?12.19:0
    insects.push([x+(rand()-.5)*(side<2?3.31:9.85),.59+rand()*2.81,-5.065+(rand()-.5)*3.429,rand()*TAU,i%5===0?'#a2fff5':'#fff28a'])
  }
  const halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),lanterns.length+insects.length)
  const motes=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial(),insects.length)
  halo.frustumCulled=motes.frustumCulled=false
  parent.add(halo,motes)
  lanterns.forEach((v,i)=>halo.setColorAt(i,new T.Color(v[4]).multiplyScalar(v[5])))
  insects.forEach((v,i)=>{
    halo.setColorAt(i+lanterns.length,new T.Color(v[4]).multiplyScalar(.64))
    motes.setColorAt(i,new T.Color(i%5?'#fffed0':'#dcfffa'))
  })
  const instance=(mesh,i,x,y,z,w,h,d=1)=>{
    matrix.position.set(x,y,z)
    matrix.scale.set(w,h,d)
    matrix.updateMatrix()
    mesh.setMatrixAt(i,matrix.matrix)
  }
  function animate(t,active){
    const magic=active===3
    body.material.emissiveIntensity=(magic?.86:.46)+.063*sin(t*1.75)
    star.material.emissiveIntensity=magic?1.1:.63
    moon.position.y=2.087+.102*sin(t*1.24)
    moon.rotation.z=.041*sin(t*.733)
    star.rotation.z=.196*sin(t*1.38)
    star.position.y=.391+.078*sin(t*1.936)
    vines.rotation.z=.031*sin(t*.955)
    hats.children[0].material.emissiveIntensity=.25+.092*sin(t*1.42)
    frog.scale.y=1+.024*sin(t*2.073)
    eyes.scale.y=1-.955*Math.max(0,cos(t*1.505+2.15))**164
    matrix.rotation.x=-PI/2
    ripples.forEach(([x,z,w],i)=>{
      const k=.7+.293*sin(t*1.734+4.719*i)
      instance(shimmer,i,x+.114*sin(t*1.112+i),.054,z+.049*cos(t*.91+i),w*k*.54,.036*k)
    })
    matrix.rotation.x=-.404
    lanterns.forEach(([x,y,z,w],i)=>{
      const k=w*(1+.049*sin(t*2.63+i))*(magic?1.12:1)
      instance(halo,i,x,y,z,k,k)
    })
    insects.forEach(([x,y,z,a],i)=>{
      const u=t*(.682+.119*cos(a))+a
      const xx=x+.27*sin(u*1.73), yy=y+.241*sin(u*2.2)+.081*cos(u*4.17),zz=z+.27*sin(u*1.035)
      const s=(.59+.411*cos(a+t*2.11))*(magic?1.43:1)
      instance(halo,i+lanterns.length,xx,yy,zz,.744*s,.744*s)
      instance(motes,i,xx,yy,zz,.045*s,.045*s,.045*s)
    })
    halo.instanceMatrix.needsUpdate=motes.instanceMatrix.needsUpdate=shimmer.instanceMatrix.needsUpdate=true
  }
  animate(0,0)
  return animate
}
