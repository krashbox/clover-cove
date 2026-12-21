// Each cat gets its own coat geometry and bow so Porter's model stays intact.
import * as T from 'three'
import {group,shade} from './island.js'
const outfits=[
 ['#fff9ef','#ebe0dc','#42afad','#49a6c5'],
 ['#969399','#575362','#f78c21','#9fcb67']
]
function cat(model,i){
 const p=model.clone(),[main,low,bow,eyes]=outfits[i].map(c=>new T.Color(c))
 const col=new T.Color()
 p.traverse(m=>{
  if(!m.isMesh)return
  const geo=m.geometry=m.geometry.clone(),tint=geo.attributes.color,pos=geo.attributes.position
  for(let k=0;k<tint.count;k++){
   col.fromBufferAttribute(tint,k)
   const {r,g,b}=col,x=Math.abs(pos.getX(k)),y=pos.getY(k)
   if(b>r&&b>g&&b>.021&&b<.1){
    const stripes=i===1&&(m.name==='tail'||m.name==='head'&&y>.388&&x<.179)
    const pattern=stripes?.3+.28*Math.cos((m.name==='head'?x:y)*65):.09
    col.copy(main).lerp(low,Math.min(1,pattern+.22*(1-Math.min(1,b*16))))
   }else if(m.name==='body'&&r>.25&&g<.24)col.copy(bow)
   else if(m.name==='head'&&r>.39&&g>.24&&b<.285)col.copy(eyes)
   tint.setXYZ(k,col.r,col.g,col.b)
  }
 })
 return p
}
export function makeCats(porter){
 return outfits.map((_,i)=>cat(porter,i))
}
export function placeCat(parent,model,scale=1){
 const p=group(parent),body=model.clone()
 const head=body.getObjectByName('head'),tail=body.getObjectByName('tail')
 const shadow=shade(p,0,0,1.3,.86,.38)
 p.add(body);p.scale.setScalar(scale)
 return (t,x,z,angle,bounce=0,nod=0)=>{
  p.position.set(x,0,z);p.rotation.y=angle
  body.position.y=bounce
  body.rotation.z=bounce*.29
  head.rotation.y=.174*Math.sin(1.8*t)
  head.rotation.z=.103*Math.cos(t*1.42)
  head.rotation.x=.068*Math.sin(2*t)+nod*.145
  tail.rotation.y=.39*Math.sin(3.2*t)
  shadow.material.opacity=.4-bounce
 }
}
