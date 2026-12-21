// A pair of canvas deck chairs and a small Gulf rescue stand. Local +Z faces the sea.
import * as T from 'three'
import {group,box,ball,rod,batch,shade} from './island.js'

const ivory='#fff9e6',paint='#fffdf5',cedar='#c78448',honey='#edba73',rope='#966143'
const lagoon='#15acb9',teal='#107c8b',coral='#fa5942',sun='#ffb735'
const pi=Math.PI, sin=Math.sin,cos=Math.cos
const up=new T.Vector3(0,1,0)
function bar(parent,c,a,b,r=.03){
 const pos=new T.Vector3(...a),ax=new T.Vector3(...b).sub(pos)
 const o=rod(parent,c,pos.x+ax.x*.5,pos.y+ax.y*.5,pos.z+ax.z*.5,r,r,ax.length(),9)
 o.quaternion.setFromUnitVectors(up,ax.normalize())
 return o
}
function fabric(p,color,geometry){
 // The final material and vertex colors are applied by batch().
 p.add(new T.Mesh(geometry,{color:new T.Color(color)}))
}
// Double skin so the fabric reads both from the beach and from underneath.
function cloth(p,c,n,m,point){
 let pos=[],ix=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const a=j*(n+1)+i,b=a-n-1
  pos.push(...point(i/n,j/m))
  if(i&&j)ix.push(b-1,b,a,b-1,a,a-1)
 }
 const offset=pos.length/3
 for(let i=ix.length-3;i>=0;i-=3)ix.push(offset+ix[i+2],offset+ix[i+1],offset+ix[i])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos.concat(pos),3))
 geo.setIndex(ix);geo.computeVertexNormals()
 fabric(p,c,geo)
}
function umbrella(p,accent){
 const a=group(p,0,0,-.015)
 rod(a,honey,0,1.119,0,.044,.059,2.238,12)
 rod(a,ivory,0,1.385,0,.075,.075,.171,12)
 rod(a,cedar,0,1.57,0,.094,.051,.154,12)
 const sectors=12
 for(let i=0;i<sectors;i++){
  const color=i%2?ivory:accent
  function curve(u,v,skirt){
   const theta=2*pi*(i+u-.5)/sectors
   const arc=sin(u*pi),s=skirt?1:v,drop=skirt?v:0
   const rad=s*(1-.022*arc*s+.02*drop)
   const y=2.316-.136*s-.398*s*s-.036*arc*s-.01*drop-(.075+.115*arc)*drop
   return [1.327*rad*sin(theta),y,1.067*rad*cos(theta)]
  }
  cloth(a,color,6,6,(u,v)=>curve(u,v,false))
  cloth(a,color,6,2,(u,v)=>curve(u,v,true))
  const end=curve(0,1,false)
  bar(a,honey,[0,1.63,0],end,.016)
  ball(a,ivory,...curve(0,1,true),.063,.069,.063,7)
 }
 rod(a,ivory,0,2.313,0,.078,.138,.07,14)
 ball(a,sun,0,2.355,0,.121,.137,.121,10)
}

function deckChair(p,side,accent){
 const a=group(p,.647*side,0,.012,-side*.152)
 // Crossed beech frame, axle pins and a slightly slack sling.
 for(const k of [-1,1]){
  const x=k*.385
  bar(a,cedar,[x,.027,.419],[x,1.184,-.484],.036)
  bar(a,honey,[x*1.11,.027,-.388],[x*1.11,.472,.397],.033)
  bar(a,cedar,[x*1.11,.385,.236],[x*1.11,.645,.222],.028)
  box(a,honey,x*1.064,.646,-.007,.114,.063,.623,.025).rotation.x=.061
  bar(a,teal,[x,.278,.224],[x*1.239,.278,.224],.046)
 }
 for(const [y,z] of [[1.165,-.467],[.457,.364],[.083,-.299]])
  bar(a,honey,[-.435,y,z],[.435,y,z],.032)
 // The stripes follow a single continuous folded curve over both crossbars.
 const sling=new T.CatmullRomCurve3([[.391,.407],[.376,.475],[.164,.418],[-.08,.366],[-.18,.46],[-.318,.79],[-.437,1.099],[-.463,1.181],[-.514,1.146]].map(([z,y])=>new T.Vector3(0,y,z)))
 for(let i=0;i<7;i++)cloth(a,i%2?ivory:accent,1,16,(u,v)=>{
  const at=sling.getPoint(v)
  return [((u+i)/7-.5)*.721,at.y,at.z]
 })
 const cushion=box(a,ivory,0,.993,-.332,.543,.168,.13,.062)
 cushion.rotation.x=-.37
 for(const k of [-1,1])box(a,sun,k*.185,.993,-.332,.032,.17,.133,.014).rotation.x=-.37

 const mat=group(p,side*.657,0,.62,-side*.14)
 box(mat,accent,0,.025,0,.729,.034,.901,.017)
 for(const i of [-1,1]){
  box(mat,ivory,0,.044,.33*i,.727,.008,.071,0)
  box(mat,ivory,0,.044,.404*i,.727,.008,.022,0)
 }
}
export function parasol(parent,x,z,angle=0,accent='#24adbe'){
 const set=group(parent,x,0,z,angle),p=group(set)
 umbrella(p,accent)
 deckChair(p,-1,accent);deckChair(p,1,accent)
 // Hard-sided cooler with a downturned carry handle, plus two sandals.
 const ice=group(p,1.446,0,.169,-.23)
 box(ice,coral,0,.198,0,.538,.389,.42,.079)
 box(ice,ivory,0,.397,0,.572,.117,.467,.049)
 box(ice,sun,0,.28,.218,.131,.138,.043,.02)
 box(ice,ivory,0,.117,.246,.573,.05,.04,.018)
 for(let k of [-1,1]){
  bar(ice,ivory,[k*.28,.31,.035],[k*.28,.117,.246],.021)
  ball(ice,teal,k*.28,.31,.035,.05,.084,.084,8)
  const shoe=group(p,-1.378+k*.102,0,.429-k*.023,-.17+k*.21)
  ball(shoe,coral,0,.033,0,.176,.054,.346,9)
  for(let side of [-1,1])bar(shoe,ivory,[0,.093,-.089],[.072*side,.042,.023],.017)
  ball(shoe,sun,0,.095,-.089,.054,.049,.055,7)
 }
 batch(p)
 shade(set,0,.018,3.59,2.24,.29)
 shade(set,1.444,.17,.73,.63,.35)
 return set
}

function rescueRing(p){
 const base=group(p,.818,1.545,.224,-.14)
 fabric(base,coral,new T.TorusGeometry(.291,.097,8,28))
 for(let i=0;i<4;i++){
  const band=group(base);band.rotation.z=i*pi/2+.49
  fabric(band,ivory,new T.TorusGeometry(.291,.102,8,5,.46))
 }
}
function canopy(p){
 const roof=group(p,0,2.877,-.37)
 box(roof,teal,0,0,0,2.154,.123,1.357,.051)
 // Tiny striped hipped awning, with rounded hand-cut tabs on both eaves.
 for(let k of [-1,1]){
  const face=group(roof,0,0,0,k===1?0:pi)
  for(let i=-3;i<=3;i++){
   const c=(i%2)?'#50d8cb':lagoon
   cloth(face,c,3,5,(u,v)=>[(i+u-.5)*.316,.289-.25*v*v-.025*sin(pi*u)*v,v*.724])
   cloth(face,c,8,1,(u,v)=>[(i+u-.5)*.316,.039-.025*sin(pi*u)-v*(.105+.089*sin(pi*u)),.724+.02*v])
  }
  bar(face,ivory,[-1.114,.036,.722],[1.114,.036,.722],.024)
  cloth(face,teal,1,10,(u,v)=>[1.096,.035+.246*(1-(2*v-1)**2)*u,.722*(2*v-1)])
 }
 bar(roof,ivory,[-1.128,.289,0],[1.128,.289,0],.036)
}
export function lifeguard(parent,x,z,angle=0){
 const stand=group(parent,x,0,z,angle),p=group(stand)
 for(const k of [-1,1]){
  for(const j of [-1,1]){
   const xx=k*.786,zz=-.369+j*.438
   bar(p,paint,[k*.93,.02,-.369+j*.604],[xx,1.23,zz],.076)
   bar(p,ivory,[xx,1.171,zz],[xx,2.91,zz],.051)
   rod(p,lagoon,xx,1.781,zz,.067,.067,.092,9)
  }
  bar(p,ivory,[k*.803,1.116,.095],[-k*.918,.106,.209],.051)
  box(p,paint,k*.799,1.749,-.364,.112,.109,1.004,.041)
  bar(p,ivory,[k*.474,.082,1.14],[k*.474,1.163,.122],.061)
  bar(p,paint,[k*.495,.748,.843],[k*.495,1.734,.123],.039)
  bar(p,paint,[k*.495,.748,.843],[k*.495,.392,.843],.039)
  bar(p,paint,[k*.495,1.734,.123],[k*.495,1.168,.123],.039)
  box(p,paint,k*.678,1.739,.097,.435,.091,.101,.039)
 }
 box(p,lagoon,0,1.096,-.354,1.974,.086,1.154,.032)
 box(p,paint,0,1.166,-.354,2.013,.096,1.207,.04)
 for(let i=0;i<4;i++){
  const y=.235+i*.234,z=1.017-i*.224
  box(p,paint,0,y,z,1.05,.09,.288,.037)
  box(p,lagoon,0,y,z+.145,.972,.039,.016,.007)
 }
 box(p,ivory,0,1.433,-.475,.839,.407,.46,.059)
 box(p,sun,0,1.656,-.438,1.077,.116,.614,.053)
 for(let i=-1;i<=1;i++)box(p,paint,0,1.918+i*.185,-.688-(i+1)*.029,1.12,.159,.101,.042).rotation.x=-.159
 for(let k of [-1,1])bar(p,teal,[k*.396,1.587,-.7],[k*.396,2.185,-.795],.051)
 rescueRing(p)
 canopy(p)
 // Green pennant curled by the Gulf breeze.
 const flag=group(p,-.7,2.603,.018)
 rod(flag,honey,0,0,0,.026,.032,1.855,9)
 ball(flag,sun,0,.923,0,.119,.119,.119,8)
 cloth(flag,'#18aa68',12,3,(u,v)=>[-u*.6,.819-.086*sin(pi*u)-.257*v-.058*u,.033*sin(2*pi*u)])
 batch(p)
 shade(stand,0,-.019,2.65,2.404,.34)
 shade(stand,0,.712,1.461,.94,.22)
 return stand
}
