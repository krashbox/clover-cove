// The beach widens along the Gulf side. The sand, shore break and water all
// use the same curve, so the tide can move without moving the footpath.
import * as T from 'three'
import {all} from './atlas'

const TAU=2*Math.PI
const south=r=>r.id==='beach'?13.4:9.34
const surfLevel=-.74
const radius=3.3
const isBeach=r=>r.id==='beach'

// A soft scalloped edge of white quartz on the grass, with sandy paths into town.
export function paintSand(ctx,r,random){
 const beach=isBeach(r),deep=south(r)
 ctx.save()
 if(!beach){
  const v=r.id==='village',high=r.id==='peak',night=r.id==='marsh'
  // Break up the grassy interior with little lobes of sand at the shoreline.
  const path=new Path2D()
  const zOf=x=>(v?4.46:r.id==='springs'?4.93:night?6.2:6.04)+.71*Math.sin(.59*x+.37*r.x)+.35*Math.sin(1.16*x)+.16*Math.cos(2.97*x)
  const side=z=>13.83+.51*Math.sin(z*.85+r.z)+.3*Math.cos(z*1.7)
  path.moveTo(-16,-10);path.lineTo(16,-10);path.lineTo(16,deep+.26);path.lineTo(-16,deep+.26);path.closePath()
  path.moveTo(-side(-8),-8.2)
  for(let i=0;i<=100;i++){let x=-14+28*i/100;path.lineTo(x,-7.67+Math.sin(x*.69)*.29)}
  for(let z=-7.5;z<zOf(14);z+=.1)path.lineTo(side(z),z)
  for(let x=14;x>=-14;x-=.1)path.lineTo(x,zOf(x))
  for(let z=zOf(-14);z>-8;z-=.1)path.lineTo(-side(z),z)
  path.closePath()
  ctx.lineJoin='round'
  ctx.strokeStyle=night?'#ada9c8':high?'#eef8ff':'#e5e9b8';ctx.lineWidth=.41;ctx.stroke(path)
  ctx.fillStyle=night?'#e4ddf2':high?'#f6fbff':'#fffdfa';ctx.fill(path,'evenodd')
  for(let i=0;i<200;i++){
   const x=random()*28-14,z=zOf(x)+random()*.75-.49
   ctx.fillStyle=i%3?'#ffffff90':r.land+'74'
   ctx.beginPath();ctx.ellipse(x,z,.024+random()*.11,.018+random()*.04,0,0,TAU);ctx.fill()
  }
 }
 // Dune ripples break up the big light areas. A very subtle cool shadow
 // keeps the sunlit white here distinct from the blue snow at the peak.
 for(let i=0;i<(beach?380:94);i++){
  const x=random()*31-15.5,z=beach?random()*(deep+9)-9:random()*3.45+5.8
  ctx.beginPath();ctx.ellipse(x,z,.083+random()*.52,.014+random()*.073,.1*Math.sin(x),0,TAU)
  ctx.fillStyle=i%3?'#c8d7de32':'#eed7b545';ctx.fill()
 }
 ctx.restore()
}
export function sandCanvas(r){
 const c=document.createElement('canvas');c.width=1280;c.height=isBeach(r)?928:768
 const ctx=c.getContext('2d')
 ctx.translate(640,384);ctx.scale(40,40)
 return [c,ctx]
}
function coastPoints(r){
 const edge=[],s=south(r),east=15.6-radius,north=radius-9.34,bottom=s-radius
 // Clockwise as seen from above. Down the straights as well as around the bends.
 const centers=[[east,bottom],[-east,bottom],[-east,north],[east,north]]
 let dist=0
 function add(x,z,nx,nz){
  if(edge.length){const last=edge.at(-1);dist+=Math.hypot(x-last[0],z-last[1])}
  edge.push([x,z,nx,nz,dist])
 }
 for(let j=0;j<4;j++){
  const [x,z]=centers[j],[xx,zz]=centers[(j+1)%4]
  for(let i=0;i<15;i++){
   const a=(j+i/15)*TAU/4,c=Math.cos(a),v=Math.sin(a)
   add(x+c*radius,z+v*radius,c,v)
  }
  const a=(j+1)*TAU/4,c=Math.cos(a),v=Math.sin(a),n=Math.ceil(Math.hypot(xx-x,zz-z)/.29)
  for(let k=0;k<n;k++)add(x+(xx-x)*k/n+c*radius,z+(zz-z)*k/n+v*radius,c,v)
 }
 const total=dist+Math.hypot(edge.at(-1)[0]-edge[0][0],edge.at(-1)[1]-edge[0][1])
 return edge.map(([x,z,nx,nz,t])=>{
  const u=TAU*t/total,phase=r.x*.16-r.z*.3
  const indent=.19*Math.sin(u*5+phase)+.09*Math.sin(u*11)+.065*Math.cos(u*17+phase)
  // Wider, gentler swash zone on the seaward side of the barrier island.
  const wide=isBeach(r)&&z>10?Math.min(1,(z-10)/2.3):0
  return [x,z,nx,nz,t,1.07+indent+.12*Math.cos(u*8)+wide*(.95+.32*Math.cos(u*7))]
 })
}
function geom(pts,idx){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setIndex(idx);return g
}
export function shoreMesh(r,p,map){
 const edge=coastPoints(r),n=edge.length,beach=isBeach(r)
 let pts=[0,0,0],uv=[.5,1-384/map.image.height],idx=[]
 for(let [i,[x,z]] of edge.entries()){
  pts.push(x,0,z);uv.push((x+16)/32,1-(z+9.6)*40/map.image.height)
  idx.push(0,(i+1)%n+1,i+1)
 }
 let top=geom(pts,idx);top.setAttribute('uv',new T.Float32BufferAttribute(uv,2));top.computeVertexNormals()
 const land=new T.Mesh(top,new T.MeshStandardMaterial({map,color:beach?'#e1efff':'#e9eefc',roughness:1}));land.receiveShadow=true;p.add(land)
 const floor=surfLevel-r.h
 const cols=[],tall=r.h>1
 // Sculpt the dry dune lip, damp sand and submerged shelf as a single slope.
 const levels=[
  [0,0,r.id==='marsh'?'#e4ddf2':'#e3effe'],
  [.15,-.023,'#e7f0fd'],
  [.44,floor*.27,tall?'#e7dcd0':'#f2f5ff'],
  [.69,floor*.68,tall?'#cbbcae':'#f4efe9'],
  [.83,floor+.087,'#e1e3d9'],
  [1,floor+.001,'#a3e5d4'],
  [1.12,floor-.09,'#72dfc8']]
 pts=[];idx=[]
 for(const [j,[d,y,col]] of levels.entries()){
  let c=new T.Color(col)
  for(const [i,[x,z,nx,nz,u,w]] of edge.entries()){
   pts.push(x+d*w*nx,y,z+d*w*nz);cols.push(c.r,c.g,c.b)
   if(j){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
  }
 }
 const slope=geom(pts,idx)
 slope.setAttribute('color',new T.Float32BufferAttribute(cols,3));slope.computeVertexNormals()
 const bank=new T.Mesh(slope,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}))
 bank.receiveShadow=true;p.add(bank)
}

// Low-frequency water depth is baked into the grid once. At runtime the
// fragment shader moves sun glints, foam and bands of clear water over it.
function depthAt(x,z,r){
 const offset=(south(r)-9.34)/2
 const dx=Math.abs(x-r.x)-12.3,dz=Math.abs(z-r.z-offset)-(6.04+offset)
 return Math.hypot(Math.max(dx,0),Math.max(dz,0))+Math.min(Math.max(dx,dz),0)-radius
}
export function gulfWater(world){
 const field=new T.PlaneGeometry(192,224,192,224);field.rotateX(-Math.PI*.5);field.translate(0,surfLevel,14)
 const pos=field.getAttribute('position'),a=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  let d=100
  for(const r of all){
   const wide=isBeach(r)?Math.min(1,Math.max(0,(z-r.z-10)/2.6)):0
   d=Math.min(d,depthAt(x,z,r)-1.01-wide*.96)
  }
  a.push(d)
 }
 field.setAttribute('shoal',new T.Float32BufferAttribute(a,1))
 const uniforms={time:{value:0},night:{value:0},vista:{value:0},fogStart:{value:26},fogEnd:{value:44}}
 const material=new T.ShaderMaterial({
  uniforms,vertexShader:`
  attribute float shoal;
  varying vec2 p;
  varying float depth,dist;
  void main(){
    p=position.xz;
    depth=shoal;
    vec4 mv=modelViewMatrix*vec4(position,1.);
    dist=-mv.z;gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`
  varying vec2 p;
  varying float depth,dist;
  uniform float time,night,vista,fogStart,fogEnd;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 a){
    vec2 b=floor(a),f=fract(a);f=f*f*(3.-2.*f);
    return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),mix(hash(b+vec2(0,1)),hash(b+vec2(1)),f.x),f.y);
  }
  void main(){
    float t=time;
    vec2 v=p*vec2(.86,1.44);
    float n=noise(v*.73+vec2(.13*t,.22*t));
    float c=noise(v*vec2(1.2,2.9)+vec2(.21*t,-.5*t));
    float drift=sin(p.x*1.16+t*.67+2.*n);
    float d=depth+.53*(n-.5)+.16*drift;
    vec3 color=mix(vec3(.64,.94,.86),vec3(.15,.82,.73),smoothstep(.0,2.2,d));
    color=mix(color,vec3(.02,.675,.68),smoothstep(1.8,6.,d+1.3*sin(p.x*.32)));
    color=mix(color,vec3(.04,.46,.655),smoothstep(5.,26.,d+2.5*drift));
    color+=.061*(n-.46)+.052*(c-.45);
    float sweep=fract((d+.17*c)*.42+t*.205+.07*sin(v.x*.4));
    float comb=(1.-smoothstep(.05,.16,abs(sweep-.22)))*smoothstep(.15,.9,n);
    color=mix(color,vec3(.86,1.,.97),.29*comb*(1.-smoothstep(3.,8.,d)));
    float foam=1.-smoothstep(.14,.25,d+.13*sin(t*1.9)+c*.24-.22);
    color=mix(color,vec3(.97,1.,.99),foam*.95);
    float speck=noise(v*vec2(1.42,7.4)+vec2(.1*t,-.43*t)+.36*drift);
    color=mix(color,vec3(.95,1.,.99),smoothstep(.79,.91,speck)*(.2+.7*n));
    color=mix(color,color*vec3(.38,.32,.5)+vec3(.146,.077,.225),night);
    vec3 sky=mix(vec3(.74,.914,.96),vec3(.373,.341,.573),night);
    float fog=smoothstep(fogStart,fogEnd,dist);
    color=mix(color,sky,fog*(1.-vista));
    color=mix(color,vec3(.46,.84,.89),vista*smoothstep(33.,75.,dist)*.52);
    gl_FragColor=vec4(color,1.);
  }`
 })
 const mesh=new T.Mesh(field,material);world.add(mesh)
 return (t,dark,view,fog)=>{
  uniforms.time.value=t;uniforms.night.value=dark;uniforms.vista.value=view?1:0;uniforms.fogStart.value=fog.near;uniforms.fogEnd.value=fog.far
 }
}

// Alternating shoe prints interrupt the quartz sand, then disappear.
// One dynamic draw call, no saved state or particles to accumulate.
export function footprints(parent){
 const stone=new T.CircleGeometry(1,10)
 stone.rotateX(-Math.PI/2)
 const mat=new T.MeshBasicMaterial({color:'#a98261',transparent:true,opacity:.27,depthWrite:false})
 const trail=new T.InstancedMesh(stone,mat,32),mark=new T.Object3D()
 trail.frustumCulled=false;trail.instanceMatrix.setUsage(T.DynamicDrawUsage)
 parent.add(trail)
 let next=0,lastX=0,lastZ=0,steps=[]
 return (t,x,z,height,angle,moving)=>{
  if(!moving||Math.abs(height)>.01)lastX=x,lastZ=z
  if(Math.hypot(lastX-x,lastZ-z)>.63){
   const offset=next++%2?.17:-.17
   steps.push([t,x+Math.cos(angle)*offset,z-Math.sin(angle)*offset,angle])
   lastX=x;lastZ=z
  }
  while(steps.length>16||steps.length&&t-steps[0][0]>5)steps.shift()
  let n=0
  for(let [at,u,v,a] of steps){
   const scale=Math.min(1,5-t+at)
   mark.rotation.y=a
   for(let i of [-1,1]){
    mark.position.set(u+.08*i*Math.sin(a),.014,v+.08*i*Math.cos(a))
    mark.scale.set((.086+i*.017)*scale,1,(.099+i*.019)*scale)
    mark.updateMatrix();trail.setMatrixAt(n++,mark.matrix)
   }
  }
  trail.count=n;trail.visible=!!n;trail.instanceMatrix.needsUpdate=true
 }
}
