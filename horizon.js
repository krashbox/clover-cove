// The seaward view from the end of the Island Pier.
import * as T from 'three'
import {group,ball,rod,batch} from './island'
import dolphins from './dolphins'

function summerSky(parent){
 const canvas=document.createElement('canvas')
 canvas.width=3456;canvas.height=648
 const c=canvas.getContext('2d')
 const sky=c.createLinearGradient(0,0,0,648)
 sky.addColorStop(0,'#2398e1');sky.addColorStop(.57,'#61caf5');sky.addColorStop(1,'#dff7f6')
 c.fillStyle=sky;c.fillRect(0,0,3456,648)
 function cloud(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  const p=new Path2D(),shapes=[[-94,0,34],[-68,-8,45],[-24,-32,63],[24,-18,44],[62,-7,36],[96,1,24]]
  for(let [u,v,r] of shapes){p.moveTo(u+r,v);p.ellipse(u,v,r,r*.81,0,0,Math.PI*2)}
  p.moveTo(126,12);p.ellipse(0,12,126,16,0,0,Math.PI*2)
  const shades=c.createLinearGradient(0,-84,0,24)
  shades.addColorStop(0,'#fffefa');shades.addColorStop(.72,'#fffef4f0');shades.addColorStop(1,'#d6f5ffbc')
  c.fillStyle=shades;c.fill(p)
  c.restore()
 }
 for(let i=0;i<36;i++)cloud(86*i+162,639-9*Math.cos(i*3),.18+.44*Math.sin(i*2.3)**2)
 for(const args of [[625,445,1.2],[886,559,.6],[1135,386,1.6],[1350,508,.64],[1512,455,.87],[1688,548,.32],[1946,371,1.08],[2041,476,.4],[2281,515,1.13],[2478,339,.96],[2680,462,.61]])cloud(...args)
 const skyMap=new T.CanvasTexture(canvas);skyMap.colorSpace=T.SRGBColorSpace
 const skyWall=new T.Mesh(new T.PlaneGeometry(96,18),new T.MeshBasicMaterial({map:skyMap,fog:false}))
 skyWall.position.set(0,8.99,62);skyWall.rotation.y=Math.PI;parent.add(skyWall)
}
function boat(parent){
 const q=group(parent,-2.8,.05,48)
 const p=group(q)
 ball(p,'#2c7b93',0,.09,0,2.48,.41,.69)
 ball(p,'#fff9e6',0,.18,0,2.55,.31,.77)
 rod(p,'#bf805e',.11,1.47,0,.03,.04,2.6,7)
 for(let side of [-1,1]){
  const sail=new T.Shape(),x=.11+side*.096,h=side<0?2.25:2.75
  sail.moveTo(x,.44);sail.lineTo(x,h)
  sail.quadraticCurveTo(x+side*.66,h*.66,x+side*.91,.48)
  sail.quadraticCurveTo(x+side*.51,.38,x,.44)
  p.add(new T.Mesh(new T.ExtrudeGeometry(sail,{depth:.025,bevelEnabled:false}),new T.MeshBasicMaterial({color:side<0?'#ff7856':'#fff9e5'})))
 }
 batch(p)
 // Keep the white sail visible against the horizon.
 p.children[0].material.fog=false
 return q
}
export default function horizon(parent){
 const view=group(parent,0,-.58,0)
 summerSky(view)
 const sail=boat(view),leap=dolphins(group(view,0,0,40.8))
 return (show,t)=>{
  view.visible=show
  if(!show)return
  leap(t)
  sail.position.x=-2.8+.64*Math.sin(.21*t)
  sail.position.y=.064+.045*Math.sin(1.84*t)
  sail.rotation.z=.049*Math.sin(1.3*t)
 }
}
