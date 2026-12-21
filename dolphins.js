import * as T from 'three'
import {ball,batch} from './island.js'

const {PI,sin,cos,sqrt}=Math
const tau=2*PI,turn=2.8,speed=3.54,gravity=6.12
const ink='#212342',blue='#537eae',sky='#7cb9d9',milk='#fff8eb'

// Cross sections run along the spine from flukes to rostrum.
// Each row sets the station, midline and the two radii of its oval.
function shape(parent,axis,rows,sides,paint){
 const positions=[],colors=[],indices=[],c=new T.Color()
 for(let i=0;i<rows.length;i++){
  const [x,y,z,a,b]=rows[i]
  for(let j=0;j<sides;j++){
   const r=tau*j/sides,u=cos(r),v=sin(r)
   if(axis==='back')positions.push(x,y+a*u,z+b*v)
   else if(axis==='up')positions.push(x+a*u,y,z-b*v)
   else positions.push(x+a*u,y+axis*b*v,z)
   c.set(paint(u,v,x));colors.push(c.r,c.g,c.b)
   if(i){
    const l=(i-1)*sides+j,h=(i-1)*sides+(j+1)%sides
    indices.push(l,h,l+sides,h,h+sides,l+sides)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}))
 parent.add(mesh)
}

function makeDolphin(){
 const clay=new T.Group()
 const body=[
  [-.943,-.198,.001,.001],[-.87,-.18,.059,.051],[-.78,-.154,.082,.065],
  [-.66,-.11,.103,.091],[-.52,-.065,.144,.137],[-.37,-.023,.203,.185],
  [-.23,.002,.25,.22],[-.06,.02,.303,.274],[.13,.026,.34,.313],
  [.32,.026,.351,.337],[.46,.028,.341,.33],[.56,.026,.318,.312],
  [.637,.014,.282,.28],[.709,-.008,.226,.234],[.75,-.04,.162,.196],
  [.774,-.079,.105,.177],[.817,-.099,.082,.156],[.91,-.109,.077,.14],
  [1,-.115,.068,.122],[1.055,-.11,.055,.085],[1.081,-.106,.034,.057],[1.095,-.105,.001,.001]
 ]
 shape(clay,'back',body.map(([x,y,a,b])=>[x,y,0,a,b]),24,(u,v,x)=>{
  if(x>.72)return u<-.1?milk:sky
  return u<-.31?milk:u<-.01?'#a0d4e6':u<.4?sky:u<.75?'#699fca':'#5b91c0'
 })
 shape(clay,'up',[
  [-.05,.244,0,.205,.099],[-.05,.31,0,.156,.071],[-.051,.369,0,.119,.054],
  [-.083,.444,0,.085,.042],[-.138,.506,0,.063,.031],[-.188,.54,0,.046,.02],
  [-.21,.557,0,.018,.012],[-.216,.559,0,.001,.001]
 ],12,()=>blue)
 for(const k of [-1,1]){
  shape(clay,k,[
   [.22,-.085,.202*k,.145,.081],[.183,-.103,.296*k,.138,.068],
   [.139,-.14,.372*k,.112,.053],[.087,-.2,.44*k,.089,.042],
   [.02,-.256,.494*k,.066,.031],[-.052,-.289,.535*k,.039,.022],
   [-.069,-.297,.548*k,.001,.001]
  ],12,(u,v)=>v*k<-.25?'#91bfdb':blue)
  shape(clay,k,[
   [-.911,-.19,0,.092,.052],[-.94,-.185,.067*k,.126,.052],
   [-.965,-.166,.146*k,.135,.047],[-.993,-.145,.246*k,.111,.039],
   [-1.042,-.127,.335*k,.079,.029],[-1.101,-.12,.403*k,.046,.018],
   [-1.131,-.116,.427*k,.013,.011],[-1.135,-.116,.43*k,.001,.001]
  ],12,()=>blue)
  ball(clay,ink,.577,.043,.304*k,.145,.152,.078,12).rotation.y=.42*k
  ball(clay,'#ffffff',.592,.073,.337*k,.045,.046,.029,8)
  ball(clay,'#ffbdb5',.478,-.047,.321*k,.112,.057,.021,8)
  const smile=body.slice(13).map(([x,y,a,b],i)=>{
   const level=i===0?-.215:i===1?-.394:i===2?-.324:i===3?-.225:-.179
   return new T.Vector3(x,y+a*level,k*b*sqrt(1-level*level))
  })
  const mouth=new T.TubeGeometry(new T.CatmullRomCurve3(smile),16,.011,6,false)
  clay.add(new T.Mesh(mouth,new T.MeshStandardMaterial({color:ink})))
 }
 // Bend the peduncle and flukes together about a curved centerline.
 // The two poses share topology so all per-frame blending happens on the GPU.
 const fish=batch(clay).children[0],g=fish.geometry
 fish.material.roughness=.54;fish.castShadow=fish.receiveShadow=false
 g.morphAttributes.position=[];g.morphAttributes.normal=[]
 for(const direction of [1,-1]){
  const pose=g.clone(),p=pose.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),w=Math.max(0,-x-.24)
   if(!w)continue
   const bend=direction*.81*w
   p.setXYZ(i,x+(1-cos(bend))*w*.36+(y+.18*w)*sin(bend),
    y+.4*direction*w*w+(y+.18*w)*(cos(bend)-1),p.getZ(i))
  }
  pose.computeVertexNormals()
  g.morphAttributes.position.push(p);g.morphAttributes.normal.push(pose.attributes.normal)
 }
 fish.updateMorphTargets()
 return fish
}

// The parent sits on the waterline. Both arcs and splash ages are sampled
// from absolute time, so pausing or skipping a frame never drifts the pair.
export default function dolphins(parent){
 const adult=makeDolphin(),calf=adult.clone()
 const pair=[adult,calf]
 const pearl=new T.MeshBasicMaterial({color:'#eaffff'})
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,5),pearl,36)
 const ripples=new T.InstancedMesh(new T.TorusGeometry(1,.031,4,30),pearl,8)
 const helper=new T.Object3D()
 for(const m of [drops,ripples]){
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false
 }
 parent.add(adult,calf,drops,ripples)
 calf.scale.setScalar(.766)
 function sample(t){
  let spray=0,rings=0
  for(let i=0;i<2;i++){
   const fish=pair[i],s=fish.scale.x,peak=i?1.21:1.60
   const clock=t+(i?-.224:.224),cycle=Math.floor(clock/turn+.5)
   const a=clock-cycle*turn,heading=cycle%2?-1:1
   const lead=i?-.33:.33,z=i?-.51:.47
   fish.position.set(heading*(speed*a+lead),peak-.5*gravity*a*a,z)
   fish.rotation.set(.08*sin(5*a)-heading*.18,heading<0?PI:0,Math.atan2(-gravity*a,speed),'YZX')
   fish.visible=fish.position.y>-1.24
   const kick=Math.sin(10*a+.4)*(.35+.65*Math.min(1,Math.abs(a)*1.6))
   fish.morphTargetInfluences[0]=Math.max(0,kick)
   fish.morphTargetInfluences[1]=Math.max(0,-kick)
   for(const sign of [-1,1]){
    const hit=sign*sqrt(2*peak/gravity)
    const lap=Math.floor((clock-hit)/turn),age=clock-hit-lap*turn
    if(age>1.22)continue
    const dir=lap%2?-1:1
    const x=dir*(speed*hit+lead)
    for(let j=0;j<2;j++){
     const f=(age-j*.174)/1.04
     if(f<=0||f>=1)continue
     const radius=s*(.16+1.09*f)
     helper.position.set(x+.11*dir*f,.016-.046*f**4,z)
     helper.rotation.set(-PI/2,0,0)
     helper.scale.set(radius*1.19,radius,.68)
     helper.updateMatrix();ripples.setMatrixAt(rings++,helper.matrix)
    }
    if(age>.93)continue
    for(let j=0;j<9;j++){
     const f=(age-j%3*.059)/(.54+.115*(j%3))
     if(f<=0||f>=1)continue
     const ang=j*2.4,rad=s*(.17+.65*f)
     const y=s*f*(1-f)*(2.08+1.12*cos(j*5))
     const radius=s*(.034+.02*(j%3))*sin(PI*f)
     helper.position.set(x+rad*cos(ang)+dir*f*.23,y,z+rad*sin(ang))
     helper.rotation.set(0,0,-.38*cos(ang))
     helper.scale.set(radius,radius*1.49,radius)
     helper.updateMatrix();drops.setMatrixAt(spray++,helper.matrix)
    }
   }
  }
  drops.count=spray;ripples.count=rings
  drops.instanceMatrix.needsUpdate=ripples.instanceMatrix.needsUpdate=true
 }
 sample(0)
 return sample
}
