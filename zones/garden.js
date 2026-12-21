import * as T from 'three'
import {group,box,ball,bloom,batch,shade,rod,leaf,sprig} from '../island.js'

const tau=2*Math.PI
const honey='#e8a95a', oak='#ac5e39', bark='#804329', cream='#fff1cd', jade='#40aa99',
  mint='#87dbc0', violet='#9c7dca', peach='#ffa887', berry='#df4567', rose='#ff798d',
  gold='#ffbc2d', butter='#ffed86', green='#31864c', glass='#60dbea', foam='#cdfbff'
const colors=[berry,honey,'#5da19e',violet,peach,'#5184ae','#ea795d','#90be64',rose]
function shape(g,geom,c,x,y,z){
  const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:c}))
  m.position.set(x,y,z);g.add(m);return m
}
function curve(g,c,points,r,segments=16,sides=7){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return shape(g,new T.TubeGeometry(path,segments,r,sides),c,0,0,0)
}
function star(g,x,y,z,r,c=gold){
  const path=new T.Shape()
  for(let i=0;i<10;i++){
    let a=i*tau/10, b=i%2?r*.527:r
    path[i?'lineTo':'moveTo'](b*Math.sin(a),b*Math.cos(a))
  }
  path.closePath()
  const geometry=new T.ExtrudeGeometry(path,{depth:r*.29,bevelEnabled:true,bevelSize:r*.107,bevelThickness:r*.106,bevelSegments:2})
  return shape(g,geometry,c,x,y,z-r*.145)
}
function openBook(p,x,y,z,size){
  const g=group(p,x,y,z)
  g.scale.setScalar(size)
  g.rotation.x=.55
  for(const s of [-1,1]){
    const page=group(g);page.rotation.z=.24*s
    box(page,berry,.45*s,0,0,.928,.1,1.16,.038)
    box(page,cream,.439*s,.129,0,.85,.18,1.072,.074)
    box(page,'#fffbde',.431*s,.221,0,.828,.023,1.052,.01)
    for(let i=0;i<4;i++)box(page,i?'#c69368':oak,.43*s,.24,-.318+.162*i,i?.52:.31,.01,.052,0)
  }
  box(g,rose,.08,.2,.482,.121,.033,.56,.01)
  return g
}
function hedge(g,x,z,k,col){
  const a=group(g,x,0,z);a.scale.setScalar(k)
  for(let i=-1;i<=1;i++)ball(a,['#5cbe71','#79cc66','#44ac6c'][i+1],i*.492,i?.358:.42,0,.981,i?.789:1.109,.96,10)
  for(let i=-1;i<=1;i++)bloom(a,i*.51,i?.631:.831,.368,.97,i?col:cream)
}
function blossomTree(g,x,z,s){
  const t=group(g,x,0,z)
  rod(t,oak,0,1.5,0,.194,.325,2.98)
  for(const side of [-1,1]){
    rod(t,oak,side*.36,1.995,.01,.108,.157,1.39,9).rotation.z=-side*.665
    ball(t,oak,side*.25,.125,0,.253,.711,.39,8).rotation.z=side*1.14
  }
  const canopy=group(t,0,0,0,s*.146)
  for(const [c,a,y,b,w,h] of [
    ['#ea7f9a',0,3.3,0,2.87,2.74],['#ff9eb1',-.733,3.24,.162,1.66,1.87],
    ['#ffabb7',.821,3.47,0,1.48,1.71],['#ffbdd1',.156,4.13,0,2.238,1.972],
    ['#ffacbf',-.078,3.014,.71,1.86,1.564]
  ]) ball(canopy,c,a,y,b,w,h,w*.969,14)
  for(const [x,y,z] of [[-.628,3.66,1.15],[.396,3.136,1.504],[.442,4.45,1.031]])bloom(canopy,x,y,z,1.19,cream)
}
function posy(g,x,y,z,size,c){
  const p=group(g,x,y,z)
  p.scale.setScalar(size)
  leaf(p,-.271,-.067,-.056,.634,1.031,green)
  leaf(p,.271,.088,-.056,.64,-1.079,'#57b157')
  for(let j=0;j<5;j++){
    const a=j*tau/5
    ball(p,c,.137*Math.sin(a),.137*Math.cos(a),0,.289,.287,.206,7)
  }
  ball(p,gold,0,0,.09,.211,.205,.114,7)
}
function rack(g,i){
  const p=group(g,i*1.785,.178,-5.91+Math.abs(i)*.162,-i*.167)
  box(p,bark,0,1.522,-.405,1.751,3.01,.176)
  for(const s of [-1,1])box(p,oak,s*.833,1.564,0,.148,3.062,.865)
  for(let j=0;j<4;j++){
    box(p,honey,0,j*.943+.235,.02,1.775,.15,.981)
    if(j===3) continue
    for(let k=0;k<6;k++){
      const n=19+3*i+7*j+k, h=.527+.05*((n*3)%5)
      const x=(k-2.5)*.24,y=j*.943+.311,z=.301+(n%3)*.028
      box(p,colors[(n*5)%colors.length],x,y+h*.5,z-.275,.231,h,.55,.029)
      box(p,cream,x,y+h-.007,z-.273,.17,.016,.426,0)
      box(p,n%3?butter:cream,x,y+h*.704,z,.186,n%3?.057:.142,.013,0)
      if(n%2)box(p,butter,x,y+h*.235,z,.213,.038,.013,0)
    }
  }
  box(p,oak,0,.134,.021,1.689,.238,.9)
  box(p,jade,0,3.209,.022,1.792,.163,1.076)
}
function pergola(g){
  for(const s of [-1,1]){
    for(const z of [-3.62,-6.26]){
      const x=2.78*s
      box(g,cream,x,1.869,z,.339,3.512,.365)
      for(const h of [.345,3.35]){
        box(g,jade,x,h,z,.538,.397,.554,.073)
        box(g,mint,x,h+.19,z,.59,.133,.61,.054)
      }
    }
    box(g,jade,2.782*s,3.574,-4.925,.377,.256,3.513,.098)
  }
  const arch=(a,y,z)=>[2.777*Math.sin(a),3.605+y+1.276*Math.cos(a),z]
  for(const z of [-3.413,-6.44]){
    for(const [h,c,r] of [[0,jade,.207],[.167,mint,.085]]){
      curve(g,c,Array.from({length:25},(_,j)=>arch((j/24-.5)*Math.PI,h,z)),r,28,10)
    }
  }
  for(let j=-4;j<=4;j++){
    const [x,y]=arch(.289*j,.071,0)
    box(g,cream,x,y,-4.931,.245,.22,3.157)
  }
  for(const s of [-1,1]){
    const vine=Array.from({length:24},(_,i)=>{
      const a=s*(1.571-.063*i)
      return arch(a,.102*Math.sin(4*a),-3.206)
    })
    curve(g,green,vine,.066,20)
    curve(g,green,[[s*2.74,.293,-3.385],[s*2.53,1.188,-3.509],[s*2.946,2.51,-3.372],[s*2.788,3.602,-3.223]],.056)
    for(const [i,c] of [rose,cream,berry,peach].entries()){
      const [x,y]=arch((1.416-i*.381)*s,.061*(i%2),-3.131)
      posy(g,x,y,-3.129,1.121-(i%2)*.23,c)
    }
    posy(g,s*2.913,2.639,-3.263,.944,peach)
    posy(g,s*2.611,1.511,-3.301,1.024,rose)
    // Two little lanterns hang from the lattice.
    const x=s*1.899
    rod(g,oak,x,3.888,-3.711,.021,.021,1.04,6)
    ball(g,butter,x,3.325,-3.711,.385,.531,.385)
    rod(g,gold,x,3.554,-3.711,.081,.181,.132,10)
    rod(g,gold,x,3.081,-3.711,.073,.041,.092,8)
  }
  star(g,0,4.971,-3.133,.468).rotation.z=.06
  star(g,0,4.971,-3.001,.271,butter).rotation.z=.06
}
function library(g){
  box(g,honey,0,.115,-4.892,6.197,.229,3.86,.098)
  box(g,cream,0,.227,-4.892,6.268,.107,3.905,.05)
  box(g,honey,0,.116,-2.83,2.981,.232,.71,.075)
  for(const s of [-1,1]){
    blossomTree(g,s*4.174,-6.517,s)
    hedge(g,s*4.593,-4.501,1.154,rose)
    hedge(g,s*3.718,-3.274,.894,violet)
    // Books stacked outside the shelves.
    for(let i=0;i<4;i++){
      const b=group(g,s*1.967,.381+i*.239,-3.564,.296*Math.sin(i*7+s))
      box(b,colors[(i*2+(s+1))%9],0,0,0,.88,.229,.713,.044)
      box(b,cream,.035,.012,.353,.782,.131,.045,.017)
    }
  }
  for(let i=-1;i<=1;i++)rack(g,i)
  pergola(g)
  // The lectern sits in front of the stacks so it's visible over the player.
  rod(g,oak,0,.349,-3.636,.624,.737,.177,8)
  rod(g,jade,0,.903,-3.636,.292,.437,1.131,8)
  rod(g,gold,0,1.314,-3.636,.393,.379,.136,8)
  box(g,honey,0,1.456,-3.636,1.937,.174,1.119,.074).rotation.x=.317
  star(g,0,.896,-3.271,.215)
}
function swingSet(g,motion){
  const frame=group(g,-12.222,0,-4.247)
  for(const s of [-1,1]){
    const x=1.584*s
    for(const k of [-1,1])rod(frame,oak,x,1.69,.55*k,.101,.144,3.557,10).rotation.x=-k*.317
    hedge(frame,1.196*s,-.81,.792,s===1?peach:rose)
    sprig(frame,s*1.517,.112,.791,.69)
    posy(frame,x,3.436,.132,.89,s===1?rose:cream)
  }
  rod(frame,honey,0,3.366,0,.146,.146,3.821).rotation.z=Math.PI*.5
  // An arch of foliage wraps around the book swing.
  for(let i=-2;i<=2;i++)ball(frame,i%2?'#49a671':'#6cbd69',i*.675,2.029-1.627*Math.abs(i/2)**2*.481,-1.333,1.282,3.986-1.364*Math.abs(i/2),1.341,10)
  for(let i=-1;i<=1;i++)posy(frame,i*.862,3.486,.181,.931,i?peach:rose)
  for(const s of [-1,1]){
    curve(motion,honey,[[s*1.117,-.012,0],[s*1.101,-1.213,0],[s*1.114,-2.626,.532]],.032,9,6)
    curve(motion,honey,[[s*1.111,-1.206,0],[s*1.117,-2.679,-.489]],.034,4,6)
  }
  box(motion,oak,0,-2.725,0,2.476,.162,1.144,.07)
  box(motion,rose,0,-2.54,0,2.286,.29,1.12,.141)
  box(motion,honey,0,-2.313,-.492,2.397,.817,.185,.089).rotation.x=-.203
  box(motion,cream,0,-2.231,-.348,2.186,.716,.243,.113).rotation.x=-.205
  for(const s of [-1,1]){
    const pillow=box(motion,s===1?violet:mint,s*.691,-2.186,-.048,.579,.596,.343,.162)
    pillow.rotation.z=s*.303
    star(motion,s*.691,-2.144,.147,.15,butter)
  }
  const book=openBook(motion,0,-2.319,.321,.502)
  book.rotation.x=.355;return book
}
function fountain(g,rise,jets){
  const a=group(g,12.152,0,-4.64)
  for(const [y,rt,rb,h,c] of [
    [.129,1.515,1.711,.258,'#b495bc'],[.445,1.742,1.482,.523,cream],
    [.684,1.819,1.796,.177,'#f8c57b'],[.799,1.824,1.849,.129,cream],
    [.844,1.635,1.635,.063,glass],[1.29,.27,.519,.895,jade],
    [1.706,.414,.38,.173,gold],[1.959,.98,.48,.443,cream],
    [2.179,1.042,1.013,.145,'#f8c57b'],[2.263,.94,.94,.074,glass],
    [2.43,.209,.32,.391,mint]
  ])rod(a,c,0,y,0,rt,rb,h,32)
  for(let j=0;j<10;j++){
    const t=tau*j/10
    ball(a,mint,Math.sin(t)*1.606,.479,Math.cos(t)*1.606,.211,.222,.216,8)
  }
  for(let i=0;i<6;i++){
    const b=group(a,0,0,0,i*tau/6+.24)
    curve(b,'#91ecf9',[[0,2.26,.856],[0,2.292,1.071],[0,2.026,1.215],[0,1.623,1.291],[0,.858,1.338]],.066,11)
    ball(b,foam,0,.861,1.337,.44,.112,.33,8)
    ball(b,foam,.114,.91,1.439,.186,.121,.166,8)
  }
  for(const s of [-1,1])hedge(a,s*1.107,-1.559,.825,violet)
  star(rise,0,0,0,.621)
  star(rise,0,0,.169,.412,butter)
  star(rise,0,0,-.169,.412,butter)
  // Specks of spray rotate together in a single draw call.
  for(let i=0;i<17;i++){
    const a=i*2.4,r=1.311+.158*Math.sin(i*1.28)
    ball(jets,i%2?foam:glass,Math.sin(a)*r,1.031+.164*Math.sin(i*1.732),Math.cos(a)*r,.092,.148,.092,7)
  }
}
export default function build(parent){
  const g=group(parent), swing=group(parent,-12.222,3.366,-4.247),
    crown=group(parent,12.152,3.314,-4.64), drops=group(parent,12.152,0,-4.64),
    folio=group(parent,0,1.759,-3.513)
  library(g)
  const smallBook=swingSet(g,swing)
  swing.remove(smallBook)
  const rest=group(swing);rest.add(smallBook);batch(rest);swing.remove(rest)
  fountain(g,crown,drops)
  openBook(folio,0,0,0,1.145)
  for(const [x,z] of [[-4.552,2.579],[-11.409,3.279],[4.223,4.05],[5.634,3.914],[12.489,2.59],[1.928,6.817],[-2.079,7.156]]){
    sprig(g,x-.189,.023,z,.34)
    bloom(g,x+.083,.144,z,.949,cream)
    bloom(g,x-.324,.111,z+.207,.722,rose)
  }
  for(const item of [g,swing,crown,drops,folio])batch(item)
  drops.children[0].castShadow=false
  for(const [x,z,w,d] of [[0,-4.88,9.43,7.012],[-4.3,-5.38,4.54,5.513],[4.3,-5.38,4.54,5.513],[-12.222,-4.23,5.561,4.717],[12.152,-4.64,5.76,5.76]])shade(parent,x,z,w,d,.299)
  swing.add(rest)
  return (t,active,reading=false)=>{
    rest.visible=!reading
    swing.rotation.x=reading?0:.09*Math.sin(t*1.237)
    crown.rotation.y=.763*Math.sin(t*.907)
    crown.position.y=3.342+.071*Math.sin(t*1.91)
    drops.position.y=.103*Math.cos(t*5.28)
    drops.rotation.y=.396*t
    folio.position.y=1.758+.054*Math.cos(t*1.66)+.021*active
    folio.rotation.y=.083*Math.sin(t*1.698)
  }
}
