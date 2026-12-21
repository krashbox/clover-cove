import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Everything lives in room units with +Z toward the player. Local coordinates
// let the same pieces work on the floor, in the craft preview and in cutscenes.
const cream=0xffefd0, paper=0xffedc4, brass=0xffbd51, rose=0xe26972,
      oak=0xb46039, caramel=0xd9894f, bark=0x78412b, ink=0x392635,
      teal=0x5aab95, mint=0x96c9aa, wool=0xfff5df, fire=0xff8440
const TAU=Math.PI*2, up=new T.Vector3(0,1,0)
const srgb=new Map()
function put(root,o,x=0,y=0,z=0){
  root.add(o)
  o.position.set(x,y,z)
  return o
}
function group(root,x,y,z){
  return put(root,new T.Group(),x,y,z)
}
function mesh(p,geo,c,x,y,z,cast=true){
  if(!srgb.has(c)) srgb.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}))
  const o=put(p,new T.Mesh(geo,srgb.get(c)),x,y,z)
  o.receiveShadow=true
  o.castShadow=cast
  return o
}
function rect(p,c,x,y,z,w,h,d,r=0,n=1,cast=true){
  return mesh(p,r ? new RoundedBoxGeometry(w,h,d,n,r) : new T.BoxGeometry(w,h,d),c,x,y,z,cast)
}
function oval(p,c,x,y,z,rx,ry,rz,n=12){
  const o=mesh(p,new T.SphereGeometry(1,n,Math.ceil(n*.666)),c,x,y,z)
  o.scale.set(rx,ry,rz)
  return o
}
function disk(p,c,x,y,z,rt,rb,h,n=16){
  return mesh(p,new T.CylinderGeometry(rt,rb,h,n),c,x,y,z)
}
function rod(p,c,start,end,r,rb=r,n=8){
  const a=new T.Vector3(...start), b=new T.Vector3(...end), m=a.clone().lerp(b,.5)
  const o=disk(p,c,m.x,m.y,m.z,r,rb,b.distanceTo(a),n)
  o.quaternion.setFromUnitVectors(up,b.sub(a).normalize())
  return o
}
function thread(p,c,points,r=.015,loop=false,n=16){
  const curve=new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt)),loop)
  return mesh(p,new T.TubeGeometry(curve,n,r,5,loop),c)
}
function lathe(p,c,x,y,z,points,n=20){
  return mesh(p,new T.LatheGeometry(points.map(pt=>new T.Vector2(...pt)),n),c,x,y,z)
}
function arch(p,c,x,y,z,w,h,d,r=.04){
  const s=new T.Shape(), a=w/2
  s.moveTo(-a,0); s.lineTo(a,0); s.lineTo(a,h-a)
  s.absarc(0,h-a,a,0,Math.PI,false); s.lineTo(-a,0)
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!r,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:16})
  return mesh(p,g,c,x,y,z)
}
function star(p,c,x,y,z,r){
  const s=new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5, rad=i%2 ? .49*r : r
    s[i?'lineTo':'moveTo'](Math.sin(a)*rad,Math.cos(a)*rad)
  }
  s.closePath()
  return mesh(p,new T.ExtrudeGeometry(s,{depth:.009,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1}),c,x,y,z)
}
function daisy(p,x,y,z,sz,petals=6){
  const bloom=group(p,x,y,z)
  for(let i=0;i<petals;i++){
    const a=TAU*i/petals
    oval(bloom,wool,Math.sin(a)*.54*sz,Math.cos(a)*.54*sz,0,.29*sz,.52*sz,.17*sz,8).rotation.z=-a
  }
  oval(bloom,brass,0,0,.12*sz,.38*sz,.38*sz,.24*sz,9)
  return bloom
}
function plant(p,x,y,z,s=1,c=teal){
  const g=group(p,x,y,z); g.scale.setScalar(s)
  lathe(g,c,0,0,0,[[0,0],[.17,0],[.195,.02],[.24,.28],[.265,.29],[.27,.36],[.23,.36],[.23,.31],[0,.31]],16)
  disk(g,bark,0,.337,0,.233,.23,.025)
  for(let i=0;i<9;i++){
    const a=i*2.4,f=.31-i*.02
    const top=.6+i*.041
    const leaf=oval(g,[0x6ba457,0xa3c96b,0x388471][i%3],Math.sin(a)*f*.5,(.34+top)*.5,Math.cos(a)*f*.5,.09,.219,.062,9)
    leaf.rotation.order='YXZ'; leaf.rotation.y=a; leaf.rotation.x=1.12-i*.121
  }
}
function carpet(p){
  const g=group(p,0,0,.23)
  const ring=(c,a,b,y)=>{
    const t=disk(g,c,0,y-.005,0,1,1,.01,80)
    t.scale.set(a,1,b)
  }
  ring(0xc66552,3.84,2.65,.011)
  ring(0xf59b81,3.81,2.62,.015)
  ring(0xffe0ad,3.61,2.42,.019)
  ring(0xd0755a,3.55,2.36,.023)
  ring(0xffecbc,3.49,2.3,.027)
  ring(0xffdaa3,3.19,2,.031)
  ring(0xffe2b3,3.11,1.92,.035)
  for(let i=0;i<40;i++){
    const a=TAU*i/40
    oval(g,i%2 ? 0xf19677 : 0xe87669,3.34*Math.sin(a),.027,2.15*Math.cos(a),.095,.008,.073,6)
  }
}
// Color-coded cloth bindings, gilt bands and a few illustrated spine labels.
const bindings=[0xa9434b,0xd66e57,0xe89c46,0x68aaa0,0x3e7580,0x718d66,0xffd393,0x755072,0xc66565,0x9ca8bf]
function row(p,left,y,z,length,scale,seed){
  let cursor=left+.012
  for(let i=0;i<36;i++){
    const k=i+seed, h=scale*(.47+(k*11%9)*.021),w=scale*(.125+(k*7%6)*.018)
    if(cursor+w>left+length) break
    const x=cursor+w/2, front=z+(k*7%5)*.008
    rect(p,bindings[(k*7+Math.floor(k/5))%10],x,y+h/2,front-.17*scale,w,h,.34*scale,.026)
    rect(p,paper,x,y+h-.01,front-.183*scale,w*.67,.018,.22*scale)
    for(const v of k%3===0 ? [.19,.78,.87] : k%3===1 ? [.24,.31] : [.78])
      rect(p,k%3===1?0xffdbaf:brass,x,y+h*v,front,w*.92,.021*scale,.007)
    if(k%3===2) rect(p,paper,x,y+h*.54,front,w*.57,h*.24,.009)
    cursor+=w+.005
  }
}
function library(p){
  const g=group(p,-3.98,0,-3.96)
  rect(g,bark,0,1.72,-.34,2.98,3.26,.18,.055)
  for(const s of [-1,1]){
    rect(g,oak,s*1.45,1.72,0,.16,3.38,.75,.055)
    rect(g,caramel,s*1.45,1.85,.36,.12,3.09,.085,.031)
    rect(g,0xca7441,s*.675,.495,.12,1.32,.59,.57,.054)
    rect(g,0xea9c5c,s*.675,.5,.414,1.16,.43,.042,.022)
    oval(g,brass,s*.262,.51,.477,.078,.078,.055)
  }
  for(const y of [.15,.84,1.68,2.53,3.39]) rect(g,y===3.39?caramel:oak,0,y,0,3.16,.136,.84,.046)
  for(let j=0;j<3;j++) row(g,-1.34,.916+j*.843,.281,2.68,1.05,13*j+3)
  rect(g,0xe89556,0,3.5,0,3.32,.112,.91,.042)
  plant(g,-1.01,3.56,0,1.14,0xffbb68)
  // A framed pressed daisy and a stack of read books.
  const frame=group(g,.03,3.57,.14)
  frame.rotation.x=-.14; frame.rotation.y=.17
  rect(frame,0x904a32,0,.329,0,.58,.658,.07,.032)
  rect(frame,0xa3cbab,0,.329,.037,.48,.55,.028,.012)
  daisy(frame,0,.329,.086,.193)
  for(let i=0;i<3;i++) rect(g,bindings[i+3],.97,3.635+.142*i,.03,.69,.143,.43,.035).rotation.y=(i-1)*.16
}
function curtains(p,s){
  const g=group(p,0,0,.837)
  // Gathered drapes with a softly fluted rolled hem, wider at the top and bottom.
  const xs=28,ys=16, data=[],indices=[]
  for(let j=0;j<=ys;j++)for(let i=0;i<=xs;i++){
    const f=i/xs,t=j/ys,wave=Math.cos(f*TAU*3)
    const amp=t<.33 ? Math.pow(1-t/.33,.7) : Math.pow((t-.33)/.67,1.66)
    const w=.35+.59*amp
    const center=s*(2.04-amp*.31)
    data.push(center+(f-.5)*w,.76+t*3.49+(1-t)**9*.055*wave,.04+(.028+.044*amp)*wave+Math.sin(t*Math.PI*2)*.04)
    if(i>0&&j>0){
      const a=j*(xs+1)+i
      indices.push(a-xs-2,a-xs-1,a, a,a-1,a-xs-2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(data.length/3*2),2))
  geo.setIndex(indices); geo.computeVertexNormals()
  mesh(g,geo,rose,0,0,0,false)
  for(let i=0;i<3;i++) oval(g,0xffac95,s*1.73+(i-1)*.3,.77,.081,.157,.093,.063)
  oval(g,brass,s*2.03,1.915,.05,.229,.096,.125)
  daisy(g,s*1.94,1.926,.164,.127,5)
}
function windowSeat(p){
  const g=group(p,0,0,-4.39)
  arch(g,oak,0,1.15,.01,4.14,3.34,.1,.056).castShadow=false
  arch(g,cream,0,1.19,.115,3.96,3.2,.076,.027).castShadow=false
  arch(g,0x93dff8,0,1.27,.201,3.69,2.978,.018,.019).castShadow=false
  // Miniature landscape captured behind the muntins.
  oval(g,0xffdf82,.77,3.45,.229,.347,.347,.05,20)
  for(const [x,y,s] of [[-.79,3.18,1],[1.05,2.73,.67]]){
    for(const [u,v,w,h] of [[0,0,.68,.145],[-.21,.075,.276,.25],[.125,.09,.245,.197]])
      oval(g,0xfffdf3,x+u*s,y+v*s,.238,w*s,h*s,.04)
  }
  for(const [x,r,h,c] of [[-.796,1.04,.895,0x84b890],[.83,1.012,.76,0x82c6a9],[.12,1.22,.58,0xa6da7a]]){
    const hill=mesh(g,new T.SphereGeometry(1,32,8,0,TAU,0,Math.PI*.5),c,x,1.268,.24+(1-h)*.144,false)
    hill.scale.set(r,h,.012)
  }
  rect(g,caramel,0,2.745,.328,.114,3.02,.138,.033)
  rect(g,caramel,0,2.639,.332,3.72,.113,.132,.03)
  rect(g,oak,0,1.194,.308,4.62,.176,.618,.065)
  rect(g,caramel,0,1.274,.368,4.68,.115,.699,.044)
  rod(g,oak,[-2.32,4.26,.864],[2.32,4.26,.864],.049,.049,12)
  for(const s of [-1,1]){
    oval(g,brass,2.365*s,4.26,.864,.12,.12,.12)
    curtains(g,s)
  }
}
function stove(p){
  const g=group(p,3.83,0,-3.94)
  const iron=0x4d4853,porcelain=0x498b83
  rect(g,0xbc8767,0,.059,0,2.32,.118,1.46,.06)
  for(const s of [-1,1])for(const k of [-1,1])
    rod(g,iron,[s*.63,.1,k*.36],[s*.57,.497,k*.32],.097)
  disk(g,iron,0,3.154,-.21,.234,.234,3.47,24)
  for(const y of [2.12,3.89,4.678])disk(g,0x675964,0,y,-.21,.277,.277,.109,24)
  rect(g,porcelain,0,1.082,0,1.63,1.47,1.028,.189,3)
  rect(g,iron,0,1.827,0,1.862,.17,1.182,.082,2)
  rect(g,iron,0,.382,0,1.786,.166,1.108,.073)
  arch(g,0xd79655,0,.55,.492,1.275,1.123,.093,.037)
  arch(g,0x58343c,0,.63,.594,1.094,.95,.027,.029)
  for(const [x,h] of [[-.276,.217],[.222,.241],[-.04,.396]]){
    oval(g,fire,x,.721+h*.53,.643,.162,h,.055).rotation.z=-x
    oval(g,0xffcd5f,x,.718+h*.26,.699,.091,h*.604,.032)
  }
  for(let i=0;i<2;i++) rect(g,bark,i*.043,.722+i*.077,.719,.808,.108,.115,.052).rotation.z=i*.27-.15
  oval(g,brass,.652,.971,.629,.086,.086,.079)
  // Glazed kettle.
  const kettle=group(g,.404,1.916,.13)
  thread(kettle,iron,[[-.179,.22,0],[-.172,.5,0],[0,.579,0],[.169,.507,0],[.183,.24,0]],.028)
  lathe(kettle,rose,0,0,0,[[0,0],[.206,0],[.254,.078],[.245,.206],[.157,.299],[0,.299]])
  rod(kettle,rose,[-.177,.101,0],[-.414,.301,0],.066,.102)
  disk(kettle,cream,0,.319,0,.127,.189,.058)
  oval(kettle,brass,0,.348,0,.052,.052,.052)
  // Sunbeam wall medallion and hanging ceramic bells.
  for(const s of [-1,1]){
    const h=s===1 ? 1.44 : .904
    const x=s===1 ? 1.019 : -.911
    rod(g,oak,[x,4.8,-.258],[x,4.8-h,-.258],.017)
    star(g,brass,x,4.782-h,-.258,.212).rotation.z=s*.178
  }
}
export function room(){
  const g=new T.Group()
  g.name='Reading room'
  rect(g,bark,0,-.194,0,12.07,.248,9.09,.069)
  const planks=[0xeeba7f,0xf6c58b,0xeeb277,0xf1bb7e,0xefbc81]
  for(let j=0;j<12;j++){
    let x=-6
    for(let i=0;x<5.99;i++){
      const width=Math.min(6-x,i ? 4.216 : 1.96+((j*7)%5)*.63)
      rect(g,planks[(i*3+j*4)%5],x+width*.5,-.057,j*.75-4.125,width-.009,.114,.741,.018)
      x+=width
    }
  }
  for(const s of [-1,0,1]){
    const side=group(g,s*6,0,s===0?-4.5:0)
    side.rotation.y=-s*Math.PI*.5
    const w=s ? 9.1 : 12.19
    rect(side,0xffe8c2,0,2.4,0,w,4.8,.22,.07,1,false)
    rect(side,0x79a58f,0,.569,.126,w,1.138,.044,0,1,false)
    const count=s ? 16 : 21
    for(let i=0;i<count;i++) rect(side,0xa6c9a5,w*((i+.5)/count-.5),.553,.16,w/count-.018,1.091,.05,.02,1,false)
    for(const [y,h,c] of [[.098,.196,oak],[1.112,.14,caramel],[4.7,.208,caramel]])
      rect(side,c,0,y,.094,w+.048,h,.343,.046,1,false)
    if(s)for(const q of [-1,1])rect(side,oak,q*(w/2-.092),2.4,.084,.269,4.82,.372,.062,1,false)
  }
  carpet(g)
  library(g)
  windowSeat(g)
  stove(g)
  plant(g,5.362,0,-3.35,1.66,0xe18867)
  return g
}
function chair(g){
  const upholstery=0xeb7776, cord=0xbf5158
  for(const s of [-1,1])for(const t of [-1,1])
    rod(g,oak,[s*.777,0,t*.626],[s*.72,.308,t*.57],.102,.075,10)
  rect(g,cord,0,.279,0,1.957,.292,1.606,.132,3)
  rect(g,upholstery,0,.326,0,2.029,.316,1.621,.152,3)
  // The shell leans back to leave room for Sarah's hair.
  const back=group(g,0,.352,-.571)
  back.rotation.x=-.167
  rect(back,cord,0,.528,-.092,1.856,1.218,.432,.209,3)
  for(const s of [-1,0,1]){
    const h=s ? 1.104 : 1.217
    oval(back,upholstery,s*.533,h-.146,-.052,.432,.531,.256,18)
    rect(back,upholstery,s*.526,.601,.023,.775,1.214,.307,.15,2)
    oval(back,cord,s*.518,h-.242,.191,.057,.056,.029)
  }
  rect(g,0xffa097,0,.479,.122,1.427,.207,1.408,.102,3)
  for(const s of [-1,1]){
    rect(g,upholstery,s*.841,.6,.038,.383,.682,1.51,.178,3)
    rect(g,0xf48481,s*.841,.833,.02,.418,.421,1.642,.205,3)
    oval(g,cord,s*.841,.828,.825,.161,.16,.029)
    oval(g,0xffa490,s*.841,.828,.842,.137,.137,.023)
    oval(g,brass,s*.841,.828,.861,.043,.042,.021)
  }
}
function shelf(g){
  rect(g,0x774431,0,.689,-.265,1.52,1.17,.083,.029)
  for(const s of [-1,1]){
    rect(g,oak,s*.749,.718,0,.104,1.32,.58,.039)
    for(const t of [-1,1])disk(g,oak,s*.669,.09,t*.202,.067,.05,.18,10)
  }
  for(const y of [.162,.777,1.382])rect(g,caramel,0,y,0,1.697,.113,.668,.036)
  for(let j=0;j<2;j++)row(g,-.69,.22+j*.612,.208,1.38,.774,4+j*9)
  plant(g,.456,1.44,0,.773,0xffc15e)
}
function table(g){
  for(let j=0;j<3;j++){
    const a=j*TAU/3
    const x=Math.sin(a),z=Math.cos(a)
    rod(g,oak,[x*.416,.02,z*.416],[x*.271,.638,z*.271],.066,.047,10)
  }
  lathe(g,caramel,0,0,0,[[0,.568],[.472,.568],[.565,.615],[.576,.692],[.535,.727],[0,.727]],24)
}
function mushroom(g){
  table(g)
  const cap=group(g,0,.727,0)
  lathe(cap,brass,0,0,0,[[0,0],[.253,0],[.284,.033],[.258,.079],[0,.079]])
  lathe(cap,0xffe39b,0,0,0,[[0,.065],[.226,.065],[.22,.221],[.159,.415],[.163,.532],[0,.54]])
  // The lamp has a face and a porcelain bell-shaped spotted shade.
  for(const s of [-1,1]){
    oval(cap,ink,s*.079,.224,.195,.023,.037,.019)
    oval(cap,0xff9b77,s*.135,.179,.17,.038,.02,.025)
  }
  thread(cap,bark,[[-.027,.193,.212],[0,.177,.218],[.027,.193,.212]],.007,false,5)
  oval(cap,0xffdd83,0,.478,0,.463,.081,.463,18)
  lathe(cap,0xef6355,0,0,0,[[0,.47],[.464,.453],[.53,.492],[.53,.549],[.466,.698],[.343,.834],[.206,.916],[.085,.949],[0,.954]],28)
  for(let i=0;i<8;i++){
    const a=i*TAU/8,l=i%2
    const spot=oval(cap,cream,Math.sin(a)*(l?.456:.334),l?.696:.836,Math.cos(a)*(l?.456:.334),l?.068:.09,.025,l?.065:.083)
    spot.rotation.order='YXZ'; spot.rotation.y=a; spot.rotation.x=l? .99:.67
  }
  oval(cap,cream,0,.943,0,.115,.021,.115)
}
function pillow(g){
  const sage=0x78c2a4
  // Piped oval cushion with a little embroidered paw on the front.
  oval(g,0x418b78,0,.107,0,.746,.109,.6,24)
  oval(g,0xa7dfb7,0,.118,0,.753,.057,.611,24)
  oval(g,sage,0,.132,0,.737,.098,.594,24)
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    if(i<2||i>22)continue
    oval(g,paper,.648*Math.sin(a),.177,.522*Math.cos(a),.041,.009,.012,7).rotation.y=a
  }
  oval(g,paper,0,.193,.456,.081,.013,.046)
  for(let i=-1;i<=1;i++)oval(g,paper,i*.066,.202,.365+Math.abs(i)*.025,.025,.014,.029,8)
}
function flowers(g){
  table(g)
  const pot=group(g,0,.727,0)
  lathe(pot,teal,0,0,0,[[0,0],[.185,0],[.269,.09],[.297,.204],[.251,.317],[.153,.391],[.147,.488],[.165,.491],[.168,.543],[.122,.543],[.125,.485],[0,.484]])
  disk(pot,cream,0,.187,0,.302,.298,.048,20)
  for(const [x,y,z,sz] of [[-.332,.847,.025,.198],[.29,.932,-.045,.178],[-.111,1.057,-.107,.165],[.059,.803,.145,.206],[.313,.734,.086,.12]]){
    rod(pot,0x447c44,[x*.12,.487,0],[x,y,z],.018)
    oval(pot,0x82b552,x*.891,.622,z*.47,.068,.16,.043,9).rotation.z=-Math.sign(x)*1.083
    const f=daisy(pot,x,y,z,sz,7); f.rotation.x=-.38; f.rotation.y=x
  }
}
function capyToy(g){
  const toast=0xc78750, fur=0xe6a968, cocoa=0x74402e
  oval(g,toast,0,.368,-.083,.47,.384,.473,18)
  oval(g,fur,0,.712,.028,.531,.457,.454,24)
  oval(g,0xae653b,0,.641,.405,.332,.19,.126,16)
  oval(g,cocoa,0,.694,.523,.074,.042,.023,10)
  for(const s of [-1,1]){
    oval(g,cocoa,s*.361,1.069,0,.124,.126,.104)
    oval(g,toast,s*.361,1.069,.068,.071,.071,.05)
    oval(g,ink,s*.276,.778,.415,.035,.047,.029)
    oval(g,0xf68966,s*.345,.69,.369,.061,.036,.018)
    oval(g,0x914d2b,s*.263,.141,.295,.148,.14,.149)
    oval(g,toast,s*.422,.396,.206,.112,.162,.111).rotation.z=-s*.41
    thread(g,cocoa,[[0,.688,.543],[0,.62,.538],[s*.063,.603,.528],[s*.104,.626,.521]],.011,false,8)
  }
  // Tiny fruit balanced on a plush head.
  oval(g,0xff902b,0,1.237,.069,.143,.117,.143,14)
  oval(g,0x679548,.104,1.363,.067,.112,.043,.052,10).rotation.z=.34
}
export function furniture(id){
  const g=new T.Group()
  g.name=id
  const build={chair,books:shelf,lamp:mushroom,pillow,flowers,bear:capyToy}[id]
  if(build)build(g)
  return g
}
export function book(open=false){
  const g=new T.Group(), cloth=0xad3449
  g.name=open?'Open book':'Hardback'
  if(!open){
    for(const s of [-1,1])rect(g,cloth,0,s*.066,0,.55,.031,.62,.015)
    rect(g,paper,.006,0,0,.496,.108,.58,.012)
    rect(g,cloth,-.248,0,0,.068,.155,.619,.031,2)
    for(const s of [-1,1]){
      rect(g,brass,.016,.085,s*.257,.408,.007,.01)
      rect(g,brass,.016+s*.204,.085,0,.01,.007,.518)
      rect(g,brass,-.25,0,s*.198,.078,.159,.036,.013)
    }
    star(g,brass,.016,.087,0,.122).rotation.x=-Math.PI/2
  }else{
    for(const s of [-1,1]){
      const leaf=group(g,0,-.063,0)
      leaf.rotation.z=s*.18
      rect(leaf,cloth,.263*s,0,0,.526,.028,.622,.012)
      rect(leaf,paper,.253*s,.047,0,.482,.072,.586,.023)
      rect(leaf,wool,.253*s,.083,0,.473,.011,.586,.005)
      for(let i=0;i<7;i++){
        const width=i===0 ? .157 : (i===6?.225:.33+(i%3)*.013)
        rect(leaf,i===0?rose:0xb87d60,.251*s-(i===6?.041:0),.09,-.196+i*.063,width,.003,i===0?.019:.011)
      }
    }
    rect(g,0xd75449,.024,.029,.186,.04,.008,.394,.003)
  }
  return g
}

export function award(){ const a=new T.Group();star(a,0xffc246,0,0,0,.44);return a }
