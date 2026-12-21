// The same sunset stays out over the Gulf as we cut between the two cameras.
// Sky and sea colours are independent of the stage lights.
import * as T from 'three'

const sunX=.45, skyZ=-70
function sky(){
 const canvas=document.createElement('canvas')
 canvas.width=3440;canvas.height=520
 const c=canvas.getContext('2d')
 c.translate(1720,520);c.scale(20,-20)
 const gradient=c.createLinearGradient(0,0,0,26)
 for(const [h,col] of [[0,'#ffbf87'],[2,'#ffce99'],[5,'#ffaf91'],[7,'#f58da5'],[11,'#b68aca'],[17,'#787ec1'],[26,'#4561a3']])
  gradient.addColorStop(h/26,col)
 c.fillStyle=gradient;c.fillRect(-86,0,172,26)
 const y=3.83,r=2.81
 function glow(radius,center){
  const g=c.createRadialGradient(sunX,y,r,sunX,y,radius)
  g.addColorStop(0,center);g.addColorStop(1,'#ffdf8700')
  c.fillStyle=g;c.fillRect(sunX-radius,0,radius*2,26)
 }
 glow(18,'#ffe07e92');glow(9,'#fff9ac83')
 function oval(x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 // Thin layers of light, puffs of cumulus, and the golden edges at their feet.
 function cloud(x,y,s,h,lit,shadow){
  c.save();c.translate(x,y);c.scale(s,h)
  const lumps=[[-3.88,.1,1.44,.47],[-2.31,.41,1.24,.84],[-.88,.76,1.36,1.58],[.86,.57,1.2,1.22],[2.33,.2,1.08,.73],[3.7,.07,1.62,.3],[0,-.13,5.38,.33]]
  const g=c.createLinearGradient(0,-.46,0,2.34)
  g.addColorStop(0,lit);g.addColorStop(.54,shadow);g.addColorStop(1,shadow)
  for(const [x,y,w,h] of lumps)oval(x,y,w,h,g)
  oval(.34,-.38,4.2,.085,lit);oval(3.5,-.67,2.31,.055,lit)
  c.restore()
 }
 for(const [x,z,w,h] of [[-38,9,-2.5,2.4],[-19,8.79,2.12,1.51],[-8.37,7.58,.55,.51],[15.26,9.21,-1.64,1.12],[34,8.01,1.84,2.55]])
  cloud(x,z,w,h,'#ffc5a7','#da81a1')
 for(const [x,z,w,h] of [[-42,3.8,2.24,1.46],[-25,3.19,-.91,.76],[-13.6,2.55,-1.45,1.32],[-4.98,3.9,.46,.23],[7.8,4.78,.76,.63],[15.8,2.61,-.77,.47],[28,2.15,1.6,1.2]])
  cloud(x,z,w,h,'#ffe5ac','#ffac93')
 glow(9,'#ffe29392')
 oval(sunX,y,r+.21,r+.21,'#fff6bb55')
 const disc=c.createLinearGradient(0,y-r,0,y+r)
 disc.addColorStop(0,'#fff3aa');disc.addColorStop(.58,'#ffffcd');disc.addColorStop(1,'#ffffe7')
 oval(sunX,y,r,r,disc)
 oval(-4,2.68,3.68,.085,'#ffe3a4')
 oval(3.28,1.86,4.9,.083,'#ffdc94')
 oval(-2.1,1.37,3.6,.054,'#ffdc94')
 for(let i=-7;i<=7;i++){
  const side=i<0?-1:1
  cloud(i*6.3+side*2,.37+.16*Math.sin(8*i),(.81+.19*Math.sin(i*11))*side,.20+.36*Math.sin(i*4)**2,'#ffdbac','#f69b90')
 }
 glow(10,'#ffe27821')
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const wall=new T.Mesh(new T.PlaneGeometry(172,26),new T.MeshBasicMaterial({map,fog:false,toneMapped:false}))
 wall.position.set(0,12.94,skyZ)
 return wall
}

function ocean(){
 const mat=new T.ShaderMaterial({
  fog:false,toneMapped:false,
  uniforms:{time:{value:0},sun:{value:new T.Vector2(sunX,skyZ)}},
  vertexShader:`
  varying vec2 p;
  void main(){
    p=position.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  uniform float time;
  uniform vec2 sun;
  varying vec2 p;
  float hash(vec2 v){
   vec3 q=fract(v.xyx*vec3(.1031,.103,.0973));
   q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 a){
   vec2 b=floor(a),f=fract(a);f=f*f*(3.-2.*f);
   return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),mix(hash(b+vec2(0,1)),hash(b+vec2(1)),f.x),f.y);
  }
  void main(){
   float t=time;
   float d=max(-p.y-4.,0.);
   // Thin horizontal strokes widen in the distance to avoid shimmer.
   float z=log(1.+.19*d)*6.;
   float drift=noise(vec2(.53*p.x+.15*t,z*1.4+.5*t));
   float ripple=noise(vec2(.95*p.x-.23*t,4.5*z+.47*drift-1.3*t));
   float grain=noise(vec2(p.x*2.+.11*t,9.2*z+.44*drift-1.72*t));
   float crest=.48*grain+.52*ripple;
   float blur=min(1.,fwidth(z)*3.);
   float depth=z+.91*(drift-.5);
   vec3 col=mix(vec3(.64,.96,.88),vec3(.10,.77,.74),smoothstep(0.,2.4,depth));
   col=mix(col,vec3(.12,.53,.68),smoothstep(2.,9.,depth));
   col=mix(col,vec3(.78,.51,.65),smoothstep(6.,15.3,depth));
   col+=.14*(ripple-.5)+.055*(drift-.5);
   col=mix(col,vec3(.85,1.,1.),smoothstep(.7,.89,crest)*(.68-.54*blur));
   float dist=cameraPosition.z-p.y;
   float offset=(p.x-cameraPosition.x)/dist-(sun.x-cameraPosition.x)/(cameraPosition.z-sun.y);
   float x=abs(offset+.026*(drift-.5));
   float gold=1.-smoothstep(.011,.121,x);
   float light=gold*(.24+.76*smoothstep(0.,8.,z));
   col=mix(col,vec3(1.,.62,.53),light*.86);
   float glints=smoothstep(.69-.34*gold,.78-.34*gold,crest);
   col=mix(col,vec3(1.,.9,.58),glints*light);
   col=mix(col,vec3(1.,1.,.86),smoothstep(.54,.74,crest)*gold);
   // The wash on the last few feet of sand and two lines of breaking waves.
   float edge=d+.27*(drift-.5)+.065*sin(2.*p.x+1.61*t);
   float foam=1.-smoothstep(.05,.31,edge+.09*sin(t*2.22));
   float line=abs(fract(.5+.4*edge+.13*t)-.5);
   foam+= (1.-smoothstep(.009,.058,line))*smoothstep(.1,.8,drift)*(1.-smoothstep(3.,6.,d));
   gl_FragColor=vec4(mix(col,vec3(.99,1.,.96),clamp(foam,0.,1.)),1.);
  }`
 })
 const plane=new T.PlaneGeometry(172,66)
 plane.rotateX(-Math.PI/2);plane.translate(0,-.02,-37)
 return new T.Mesh(plane,mat)
}

export default function sunset(scene){
 const water=ocean()
 scene.add(sky(),water)
 return t=>{water.material.uniforms.time.value=t}
}
