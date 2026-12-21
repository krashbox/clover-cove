import {arrival,encore,joke,jokes,due,curtain} from './arrival'
import {chart} from './cartography'
import {regions,zones,district,overland,waypoints,caches} from './atlas'
import {posts} from './world'
import {rambles} from './rambles'
import {Scene,names,items,supplies} from './scene'
import {stories,favorites} from './stories'
const $=s=>document.querySelector(s), layer=$('#layer'),hud=$('#hud'),canvas=$('#game'),g=new Scene()
const sound=key=>CoveSound.play(key),icon=window.art
const colors={donnie:'#8fdbcf',porter:'#ffc579',sarah:'#ffb9c2',rob:'#8ed4c3',mom:'#c8df92',sammy:'#8cdbd5',bumi:'#ffbd72',taryn:'#d1bdf6',capy:'#ffca75',bunny:'#f7bccf'}
const material={flower:'Wildflowers',orange:'Mandarin',wood:'Twigs',leaf:'Soft leaves',shell:'Pink shell'}, labels={chair:'Reading chair',pillow:'Porter’s pillow',lamp:'Mushroom lamp',books:'Bookcase',flowers:'Daisy table',bear:'Capy plush'}
const recipes={pillow:{flower:1,leaf:1},lamp:{wood:1,shell:2},books:{wood:3,leaf:1},flowers:{flower:3,wood:1},bear:{orange:2,leaf:2,shell:1}}
const day=()=>{let d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
const key='clover-cove-v1'
const defaults=()=>({stage:0,home:false,donnieArrival:false,dadJokes:0,places:{},secrets:[],seen:['village'],lastArea:'village',stars:0,day:day(),daily:0,bag:{flower:0,wood:0,shell:0,leaf:0,orange:0},picked:{},room:{chair:[-.67,-.86,.07]},made:['chair'],owned:[],found:[],read:[],sound:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,log:[],base:69,letter:false,met:[],last:0})
let stored=true,s=defaults()
try{Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'))}catch{stored=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{if(stored)toast('Storage unavailable. Playing for this visit.');stored=false}
}
const clock=()=>{
 let change=false
 if(s.day!==day()){s.day=day();s.daily=0;s.picked={};change=true}
 for(let i in s.picked)if(Date.now()-s.picked[i]>180000){delete s.picked[i];change=true}
 if(change){save();if(g.nodes){if(g.mode!=='read'&&g.mode!=='decor')g.build();drawHUD()}}
}
const art=(k,n='')=>g.pics[k]?'<img src="'+g.pics[k]+'" alt="'+n+'">':icon(k)
const esc=str=>String(str).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const btn=(action,title,cls='go',extra='')=>'<button type="button" class="'+cls+'" data-act="'+action+'" '+extra+'>'+title+'</button>'
const closeButton=()=>btn('close',icon('close'),'close','aria-label="Close"')
const strip=(act,img,title,desc,end='')=>btn(act,img+'<span><b>'+title+'</b><small>'+desc+'</small></span>'+end,'strip')
const toggleMode=m=>{g.mode=m;document.body.dataset.mode=m;g.stop();resetStick()}
let noteTimer,editing=null,readState,dialogue,markers=[],quest
function toast(msg,what=''){
 clearTimeout(noteTimer);let n=$('#toast');n.innerHTML=(what?icon(what):'')+msg;n.classList.add('on');noteTimer=setTimeout(()=>n.classList.remove('on'),2260)
}
function burst(a='sarah',key='star'){
 const p=g.cast[a].p.position,[x,y]=g.project(p.x,p.y+1.5,p.z)
 if(s.reduce)return
 for(let i=0;i<6;i++){
  let el=document.createElement('span');el.className='spark';el.innerHTML=icon(key)
  el.style.cssText='left:'+(x-24+(Math.random()-.5)*90)+'px;top:'+(y-20+Math.random()*45)+'px;--x:'+(Math.random()*108-54)+'px;animation-delay:'+i*.044+'s'
  document.body.append(el);setTimeout(()=>el.remove(),1600)
 }
}
function grant(n,book=null){
 s.stars+=n;if(book!=null&&!s.owned.includes(book)){s.owned.push(book);toast('On your shelf · '+stories[book][0],'journal')}
 else toast('+'+n+' stars','star')
 sound('complete');burst();g.player.jump=1;save();drawHUD()
}
function advance(stage,reward=0,book=null){s.stage=stage;if(reward)grant(reward,book);else{save();drawHUD()}}
const dailyIds=['mom','capy','rob','taryn','bunny']
function daily(){
 const dayNum=Math.floor(new Date(s.day.replaceAll('-','/')).getTime()/86400000)||0
 const index=(dayNum+s.daily*3)%5
 return [dailyIds[index],['flower','orange','wood','shell','leaf'][index],['Something for the windowsill? I have a little vase here that looks terribly empty.','I was going to eat this one. But what would I wear?','Could you spare a few twigs for the stove? I’m making us cocoa.','I’m saving the pink ones. I can hear the ocean in them. Or the dishwasher.','A few more leaves would be lovely. We press them flat and slip them into the books.'][index]]
}
const need=()=>Object.keys(recipes.pillow).find(k=>s.bag[k]<1)
function objective(){
 const [to,k]=daily()
 switch(s.stage){
 case 0:return ['Early bird','Talk to Porter','porter']
 case 1:return ['Breakfast patrol','Find Rob at the fruit cart','rob']
 case 2:return ['Breakfast patrol','Bring Porter his breakfast','porter']
 case 3:return ['A borrowed book','Meet Clementine','capy']
 case 4:return ['A borrowed book','Meet Mabel in the garden','bunny']
 case 5:return s.made.includes('pillow')?['A spot for two','Place Porter’s pillow','decor']:need()?['A spot for two','Find '+material[need()].toLowerCase(),'find-'+need()]:['A spot for two','Craft Porter’s pillow','craft']
 case 6:return !s.room.pillow?['A spot for two','Place Porter’s pillow','decor']:['Just one chapter','Read a story with Porter','books']
 case 7:return ['Sister’s choice','Visit Taryn in the orchard','taryn']
 case 8:return s.bag.shell?['A seaside bookmark','Take a shell to Lisa','mom']:['A seaside bookmark','Find a pink shell','find-shell']
 case 9:return ['Sister’s choice','Deliver the book to Taryn','taryn']
 case 10:return ['Special delivery','Check your mailbox','mail']
 default: return s.daily>=3?['All caught up','Read with Porter','books']:s.bag[k]?['Today’s errands','Visit '+names[to]+' · '+(s.daily+1)+'/3',to]:['For '+names[to],'Find '+({orange:'a mandarin',shell:'a pink shell'}[k]||material[k].toLowerCase()),'find-'+k]
 }
}
const homeIcon=()=>s.home?'map':'home'
function drawHUD(){
 quest=objective();let [title,hint,to]=quest
 let face=to.startsWith('find-')?to.slice(5):({mail:'heart',decor:'home',books:'journal'}[to]||to)
 const deck=[['bag','Bag','bag'],['craft','Craft','craft'],['books','Books','journal'],[s.home?'outside':'home',s.home?'Cove':'Home',homeIcon()]]
 hud.innerHTML='<div id="marks"></div><div class="topL">'+btn('map',icon('map')+'<span id="where">'+currentName()+'</span>','tag mapTag','aria-label="Island map"')+
 btn('quest','<i class="face">'+art(face)+'</i><span><b>'+title+'</b><small>'+hint+'</small></span>','quest')+
 '</div><div class="topR">'+btn('shop',icon('star')+s.stars,'tag stats','aria-label="Book cart, '+s.stars+' stars"')+btn('sound',icon(s.sound?'sound':'muted'),'circle','aria-label="'+(s.sound?'Mute':'Enable sound')+'"')+btn('settings',icon('settings'),'circle','aria-label="Settings"')+'</div>'+
 '<div id="joystick" aria-label="Drag to walk"><span id="nub"></span></div><div class="dock">'+deck.map(([id,name,img])=>btn(id,'<i>'+icon(img)+'</i><span>'+name+'</span>'+(id==='books'&&s.owned.some(n=>!s.read.includes(n))?'<em class="badge"></em>':''),'')).join('')+'</div>'
 const mk=$('#marks');markers=[]
 const mark=(x,y,z,label=null,i=0)=>{
  let el=document.createElement(label?'button':'i');el.className=label?'bubble':'shine'
  if(label){el.dataset.act='quest';el.textContent='!';el.setAttribute('aria-label',label)}
  mk.append(el);markers.push({el,x,y,z,label,i})
 }
 for(let n of g.nodes)if(!s.home&&!s.picked[n.i])mark(n.x+.22,n.p.position.y+(n.type==='shell'?.55:.84),n.z,null,n.i)
 addTrailMarks(mk)
 let target=g.targets().find(a=>a[0]===to)
 if(target){let [,x,h,z,hh]=target;mark(x,h+hh*.54+.13,z,hint)}
}
let ambience
function update(view){
 const room=s.home?'home':['springs','beach'].includes(s.lastArea)?s.lastArea:'cove'
 if(room!==ambience){CoveSound.room(room);ambience=room}
 if(view.mode==='gig'&&g.shot.kind==='solo'){
  const fraction=CoveSound.elapsed()/g.shot.score.duration
  if(fraction>=1)advanceGig()
  else $('.gigMeter i').style.transform='scaleX('+fraction+')'
 }
 if(view.mode==='play'){
  updateArea()
  for(let {el,x,y,z,label,i,dist,area} of markers){
   if((el.classList.contains('pierGuide')&&(g.pos.z>z-2.82||Math.abs(g.pos.x-x)>3.4))||Math.abs(x-g.pos.x)>23||Math.abs(z-g.pos.z)>13||(dist&&(area!==s.lastArea||Math.hypot(x-g.pos.x,z-g.pos.z)>dist))){
    if(el.style.display!=='none')el.style.display='none'
    continue
   }
   let [px,py]=g.project(x,y,z)
   if(el.classList.contains('lookout')){
    px=Math.max(82,Math.min(g.w-82,px))
    py=Math.max(184,Math.min(g.h*.42,py))
   }
   if(el.classList.contains('pierGuide'))py=Math.min(g.h-152,py)
   let phase=s.reduce?0:Math.sin(i*44.2+g.time*(label?3.3:4))
   if(px<-26||px>g.w+26||py<0||py>g.h+26){el.style.display='none';continue}
   el.style.display='';el.style.transform='translate3d('+px+'px,'+(py+(label?-11:-4)+phase*3)+'px,0) translate(-50%,'+(label?'-100%':'-50%')+')'+(label?'':' scale('+(1+phase*.23)+')')
   if(!label)el.style.opacity=.65+phase*.33
  }
 }
 if(view.mode==='decor'&&editing){
  const a=g.furn[editing.id];a.position.y=.075+Math.sin(g.time*4)*.035
 }
}
function resetStick(){let nub=$('#nub');if(nub)nub.style.transform='';touch=null}
function dismiss(){
 if(g.mode==='gig')return endGig(false)
 if(g.mode==='fetch')g.endFetch()
 if(g.mode==='read')endRead()
 if(g.mode==='decor')g.build()
 if(g.mode==='dialog'&&g.focus)g.cast[g.focus].angle=0
 layer.innerHTML='';g.focus=null;dialogue=null;editing=null;toggleMode('play');drawHUD()
}
function panel(title,image,content){
 const prior=layer.querySelector('.panel')?.getAttribute('aria-label')
 toggleMode('modal')
 layer.innerHTML='<div class="scrim" data-act="close"></div><section role="dialog" aria-label="'+title+'" class="panel"><header>'+icon(image)+'<h1>'+title+'</h1>'+closeButton()+'</header><div class="scroll">'+content+'</div></section>'
 if(prior===title)layer.querySelector('.panel').style.animation='none'
}
function enter(home){
 if(g.mode!=='play')dismiss()
 if(s.home!==home){
  sound('open');g.enter(home)
  if(!s.reduce)canvas.animate([{opacity:.28},{opacity:1}],{duration:380})
 }
 save();drawHUD()
}
function route(id){
 if(g.mode!=='play')dismiss()
 if(id==='decor')return decorate('pillow')
 if(id==='books')return shelf()
 if(id==='craft')return craft('pillow')
 if(id.startsWith('find-'))return find(id.slice(5))
 if(id==='home'||id==='outside')return enter(id==='home')
 if(s.home&&id!=='porter')enter(false)
 visit(id)
}
function find(k){
 if(s.home)enter(false)
 const n=g.nodes.filter(n=>n.type===k&&n.p.visible).sort((a,b)=>Math.hypot(a.x-g.pos.x,a.z-g.pos.z)-Math.hypot(b.x-g.pos.x,b.z-g.pos.z))[0]
 if(n)visit(n.id)
 else {
  const secs=Math.max(1,Math.ceil((Math.min(...g.nodes.filter(n=>n.type===k).map(n=>s.picked[n.i]))+180000-Date.now())/1000))
  toast('More in '+secs+' seconds',k)
 }
}
function collect(i){
 let a=g.nodes[i];if(!a.p.visible)return
 s.bag[a.type]++;s.picked[i]=Date.now();g.build();g.player.jump=.76;sound('collect')
 burst('sarah',a.type);toast('+1 '+material[a.type],a.type);save();drawHUD()
}
function walkPier(){
 if(g.mode!=='play')dismiss()
 if(s.home)enter(false)
 const {x,z}=regions.beach
 g.moveTo(x-.96,z+25.75,watchGulf)
 if(g.goal?.long)toast('Walking to the Island Pier','shell')
}
function watchGulf(){
 toggleMode('vista')
 g.vistaAt=g.time
 g.player.q.rotation.y=g.player.angle=g.player.walk=0
 g.setCamera(10)
 layer.innerHTML='<section class="postcard" aria-label="Dolphin lookout"><div><h1>Fort Walton Beach</h1><p>Okaloosa Island · Florida</p></div>'+btn('close','Back to the pier','pale')+'</section>'
 if(!s.reduce)canvas.animate([{opacity:.3},{opacity:1}],{duration:520})
}
function visit(id){
 if(g.mode!=='play')return
 if(id==='kit')return visit('donnie')
 if(id==='pier'||id==='gulf')return walkPier()
 if(id.startsWith('sign:'))return travel(id.split(':')[2])
 if(id.startsWith('look:')||id.startsWith('hide:'))return g.approach(id,()=>explore(id))
 if(items.includes(id))return id==='chair'||id==='books'?shelf():decorate(id)
 const cb=()=>{
  if(/^s\d+$/.test(id))return collect(+id.slice(1))
  if(id==='door')return enter(true)
  if(id==='library')return s.home?shelf():shop()
  if(id==='mail')return letter()
  if(id==='stall')return market()
  talk(id)
 }
 g.approach(id,cb)
}
// The flag is written on completion or an explicit skip, never on first paint.
let performanceScript=null,cutIndex=0
function dadMenu(){
 panel('Donnie · Dad','heart',
  '<div class="strip">'+art('donnie')+'<span><b>Hey, Sarah!</b><small>Snowy and Ranger are here. They’ve already knocked two cymbals off the stand.</small></span></div>'+
  btn('gig-encore','Play a rock solo')+btn('gig-joke','Tell me a dad joke','pale')+
  btn('gig-replay','Replay Dad’s arrival','pale'))
}
const gigSoundLabel=()=>icon(s.sound?'sound':'muted')+(s.sound?'Sound on':'Sound off')
function beginGig(script){
 if(g.mode!=='play')dismiss()
 performanceScript=script;cutIndex=-1
 toggleMode('gig');CoveSound.solo(true)
 layer.innerHTML='<section class="gig" role="dialog" aria-label="Donnie’s beach gig"><div class="gigBar">'+
 btn('gig-sound',gigSoundLabel(),'pale speaker','id="gigSound" aria-label="'+(s.sound?'Mute':'Enable sound')+'"')+
 btn('gig-skip','Skip','pale')+'</div><div class="gigLine" aria-live="polite"></div></section>'
 advanceGig()
}
function advanceGig(){
 if(!performanceScript||g.mode!=='gig')return
 const shot=performanceScript[++cutIndex]
 if(!shot)return endGig(true)
 g.cut=g.time;g.shot=shot
 if(shot.score)CoveSound.perform(shot.score)
 else if(cutIndex)sound('talk')
 const speaker=shot.who==='donnie'?'Donnie · Dad':'Sarah'
 const text=shot.kind==='solo'?
  '<div class="gigTrack" aria-label="Rock solo"><b>For Sarah</b><div class="gigMeter"><i></i></div></div>':
  '<div class="say" data-act="gig-next"><h2 style="background:'+colors[shot.who]+'">'+speaker+'</h2><p>'+shot.text+'</p><div class="row">'+
  btn('gig-next',shot.next||'Next')+'</div></div>'
 const line=$('.gigLine');line.innerHTML=text
 if(!s.reduce&&cutIndex&&!!shot.score!==!!performanceScript[cutIndex-1].score)canvas.animate([{opacity:.66},{opacity:1}],{duration:184})
}
function endGig(watched,otherTab=false){
 if(!performanceScript)return
 const first=due(s)
 performanceScript=null;g.shot=null
 CoveSound.solo(false);layer.innerHTML='';toggleMode('play')
 if(!otherTab){curtain(s,watched);save()}
 g.r.shadowMap.needsUpdate=true
 g.setCamera(10);drawHUD()
 if(otherTab)return
 if(!stored)toast('Playing without local storage.')
 else if(first&&watched)toast('Visit Dad in Map → Friends.','heart')
}

function say(id,lines,done=()=>{}){
 g.focus=id;g.exchange=null;g.cast[id].jump=.65;g.player.walk=0;toggleMode('dialog');dialogue={id,lines,done,i:0};line()
}
function line(){
 const d=dialogue
 if(d.i===d.lines.length){const done=d.done;dismiss();done();return}
 let [who,text,next,event]=d.lines[d.i++]
 who=who||d.id
 g.cast[who].jump=.55
 sound('talk')
 if(event==='book'||event==='loan')g.handoff('book',event==='loan')
 if(event==='trick'){g.handoff('orange');g.trick=g.time;burst('bumi','orange');sound('jump')}
 if(event==='flop'){if(s.stage===2)g.handoff('breakfast');g.flopUntil=g.time+9;g.cat.jump=0;burst('porter','heart');sound('heart')}
 layer.innerHTML='<div class="say" role="dialog" data-act="next"><h2 style="background:'+colors[who]+'">'+names[who]+'</h2><p>'+text+'</p><div class="row">'+btn('next',next||(d.i===d.lines.length?'See you!':'Next'))+'</div></div>'
}
const casual={
 capy:['If I close my eyes, it’s an audiobook. You’ll do the voices, won’t you?','I’ve been on the same page since Tuesday. The sun hits it just right.'],
 rob:['I saved your spot. And I remembered which mug you like.','Porter’s been fed. I’m saying this in front of a witness.'],
 bunny:['I put the really good books down low. Short people deserve suspense too.','You can return a book with a leaf between the pages. That’s how I know where you went.'],
 mom:['I brought you a sweater. You can give it back when the weather turns. Or keep it.','If you finish that one tonight, call me. I need to talk about the ending.'],
 taryn:['Can we just sit here for a bit? I want to stay in my hoodie all day.','We could start a book club where we just sit together and read different books.'],
 porter:['I’ve left a space for your book. It’s a small space.','If you turn the page, you’ll have to move your hand. And that’s where my head is.']
}
function talk(id){
 const d=(...a)=>say(id,...a)
 if(!s.met.includes(id)){s.met.push(id);save()}
 if(id==='donnie')return dadMenu()
 if(id==='sammy')return d([[0,'I brought you a ball. It’s a little snowy. And I might need you to throw it.','Play fetch']],fetchGame)
 if(id==='bumi'){
  if(!s.bag.orange)return d([[0,'Can you bring me a mandarin? I’ve been practicing a trick.'],['sarah','You’re not going to put it on your head, are you?'],[0,'No. That’s Clementine’s trick.','Find a mandarin']],()=>find('orange'))
  return d([[0,'I call this the mandarin twirl. Ready?','Give mandarin'],[0,'Ta-da!','Next','trick'],[0,'Did you see that? You get the first piece.','Thanks, Bumi']],()=>{
   s.bag.orange--;grant(s.owned.includes(13)?1:4,13)
  })
 }
 if(s.stage===0&&id==='porter')return d([[0,'Sarah. Sarah. Sarah. I have an emergency.'],['sarah','Porter, it’s 5:12 in the morning.'],[0,'Exactly. Breakfast was due twelve minutes ago. Rob took my bowl to the fruit cart.','I’ll get it']],()=>advance(1))
 if(id==='rob'&&s.stage===1)return d([[0,'Oh, he got you up too?'],['sarah','He said it was an emergency.'],[0,'Here’s his breakfast. If he tells you he’s never eaten in his life, I have pictures.','Take the bowl']],()=>{advance(2);sound('gift');toast('Porter’s breakfast is in your bag','bag')})
 if(s.stage===2&&id==='porter')return d([[0,'Is that for me?','Give breakfast'],[0,'I knew I could count on you.','Next','flop'],['sarah','Are you going to stay like that?'],[0,'Until you get your book. Clementine has a good one.','Scratch his chin']],()=>advance(3,5,0))
 if(id==='capy'&&s.stage===3)return d([[0,'I borrowed this book for a week. I spent six days trying to decide where to read it.'],['sarah','And the seventh?'],[0,'Finished it in the bath. Can you take it back to Mabel in the Reading Garden? I’m just getting comfortable.','Take the book','loan']],()=>{advance(4);sound('gift');toast('A slightly damp book','journal')})
 if(id==='bunny'&&s.stage===4)return d([[0,'It smells like mandarins. Must be Clementine’s.','Return the book'],[0,'Here, take my pattern for a reading pillow. Little leaves inside and a flower on top.','Next','book'],['sarah','A pillow for me?'],[0,'I was thinking of the person who sits on you.','Learn the pattern']],()=>advance(5,5,1))
 if(id==='taryn'&&s.stage===7)return d([[0,'Mom’s done with that mystery. Can you grab it for me?'],[0,'Stick a pink shell in as a bookmark. It’s our signal to read it before she gives away the ending.','Find a shell']],()=>advance(8))
 if(id==='mom'&&s.stage===8){
  if(!s.bag.shell)return d([[0,'Taryn’s book? Bring me a shell from the beach. She’ll know what that means.','Look by the shore']],()=>find('shell'))
  return d([[0,'Oh, good, a shell. She’s going to love this one.','Give shell'],[0,'It wasn’t the gardener, by the way.'],['sarah','Mom!'],[0,'What? There’s no gardener.','Take the mystery']],()=>{s.bag.shell--;advance(9);toast('A mystery for Taryn','journal')})
 }
 if(id==='taryn'&&s.stage===9)return d([[0,'A shell already?','Give the mystery'],[0,'Get your blanket. We’re reading this one together. Oh, and Rob slipped something in your mailbox.','Check the mail','book']],()=>advance(10,8,2))
 if(id===daily()[0]&&s.stage>10&&s.daily<3){
  const [,k,str]=daily()
  if(s.bag[k])return d([[0,str,'Give '+material[k].toLowerCase()],[0,'That’s exactly what I was looking for. Thanks, Sarah!','You’re welcome']],()=>{s.bag[k]--;s.daily++;grant(4)})
  return d([[0,str,'Go looking']],()=>find(k))
 }
 if(id==='porter'&&s.stage>=3)return d([[0,casual.porter[Math.floor(g.time)%2],'Pet Porter'],[0,'Prrrrrrr.','Good boy','flop']])
 if(id==='bunny')return d([[0,casual[id][0],'Browse stories']],shop)
 if(id==='rob'&&s.stage===2)return d([[0,'The little guy’s waiting for his breakfast. I’ll see you back home.']])
 return d([[0,casual[id][Math.floor(g.time)%2]]])
}
function fetchGame(){
 toggleMode('fetch');g.beginFetch(()=>{
  g.cast.sammy.jump=1;burst('sammy','heart');sound('heart')
  if(!s.owned.includes(12))grant(4,12)
  else toast('Good dog, Mochi!','heart')
  $('#tossHint').textContent='Tap the ground to throw again.'
 })
 layer.innerHTML='<div class="info back">'+art('sammy')+'<div><b>Fetch with Mochi</b><p class="sub" id="tossHint">Tap the ground to throw the ball.</p></div></div><div class="tools">'+btn('close','All done')+'</div>'
}
const locationId=()=>s.home?'village':district(g.pos.x,g.pos.z).id
const currentName=()=>s.home?'The cottage':regions[locationId()].name
const bookIndex=area=>14+zones.findIndex(r=>r.id===area)
const getNotes=area=>s.places[area]||{}
const journeyTabs=active=>'<div class="tabs">'+[['map','Island'],['friends','Friends'],['album','Finds']].map(([id,name])=>btn(id,name,id===active?'active':'')).join('')+'</div>'
function map(selected=locationId()){
 const at=locationId(),r=regions[selected],here=at===selected,seen=s.seen.includes(selected)
 const go=here&&!s.home?btn('close','Keep exploring'):btn('travel-'+selected,'Walk there')
 panel('Island map','map',journeyTabs('map')+'<div class="chart">'+chart(at,s.seen,selected)+'</div>'+
 '<div class="row"><h2>'+r.name+'</h2><span class="sub">'+s.seen.length+' of 7 visited</span></div>'+
 '<p class="sub">'+r.intro+'</p><div class="row stretch">'+go+(seen&&(!here||s.home)?btn('quick-'+selected,'Quick travel','pale'):'')+'</div>'+
 (selected==='beach'?btn('pier',icon('shell')+' Walk to Island Pier'):'')+
 (selected==='village'?'<p class="sub section">Tap an area to plan a walk. Visit once to unlock quick travel.</p>':btn('notes-'+selected,icon('journal')+' Field notes','pale')))
}
function travel(id,quick=false){
 if(!regions[id])return
 if(g.mode!=='play')dismiss()
 if(s.home)enter(false)
 const r=regions[id]
 if(quick&&s.seen.includes(id)){
  g.warp(id);save();drawHUD();sound('open')
  if(!s.reduce)canvas.animate([{opacity:.16},{opacity:1}],{duration:500})
 }else{
  g.moveTo(r.x,r.z+1.32,()=>{g.player.angle=.08})
  toast('Walking to '+r.name,r.icon)
 }
}
function album(){
 const solved=zones.filter(r=>getNotes(r.id).solved).length
 panel('Field notes','journal',journeyTabs('album')+
 '<p class="sub section">'+solved+' of 6 stories  ·  '+s.secrets.length+' of 12 keepsakes</p>'+
 zones.map(r=>{
   const q=getNotes(r.id),count=s.secrets.filter(k=>k.split(':')[1]===r.id).length
   return strip('notes-'+r.id,icon(r.icon),r.name,!s.seen.includes(r.id)?'Unexplored':count+'/2 keepsakes  ·  '+(q.solved?'Story found':(+!!q.left + +!!q.right)+'/2 clues'),q.solved&&count===2?icon('check'):'')
 }).join('')+(s.secrets.length===12?btn('lastnote',icon('heart')+' One last note','pale'):''))
}
function notes(id){
 const r=regions[id],a=rambles[id],q=getNotes(id)
 let finds=a.finds.map(([title,line],j)=>s.secrets.includes('hide:'+id+':'+j)?'<div class="field"><b>'+title+'</b><p>'+line+'</p></div>':'<p class="sub section">A '+(j?'bottle':'journal')+' is hidden near the '+(caches.find(c=>c.area===id&&c.slot===j).x<r.x?'west':'east')+' shore.</p>').join('')
 panel(r.name,r.icon,journeyTabs('album')+'<h3>'+a.title+'</h3>'+
 (!s.seen.includes(id)?'<p>'+r.intro+'</p>':clues(id,true)+(q.solved?strip('read-'+bookIndex(id),cover(bookIndex(id)),stories[bookIndex(id)][0],'Read with Porter'):strip('visit-look:'+id+':1',icon('map'),'Visit the puzzle','Walk to the middle of the trail'))+'<h3>Keepsakes</h3>'+finds)+
 '<div class="row stretch">'+btn('album','All finds','pale')+btn('area-'+id,'Show on map')+'</div>')
}
function clues(id,guide=false){
 const a=rambles[id],q=getNotes(id)
 return ['left','right'].map((k,i)=>q[k]?'<div class="hint">'+icon('check')+'<span>'+a[k][2]+'</span></div>':
 guide?strip('visit-look:'+id+':'+(2*i),icon('leaf'),a[k][0],'Look along the '+(i?'east':'west')+' path'):'<div class="hint unknown">'+icon('leaf')+'<span>Clue near the '+(i?'east':'west')+' end of the trail</span></div>').join('')
}
let playId='',digits='',mistake=false
function explore(key){
 const [type,id,slot]=key.split(':'),r=regions[id],a=rambles[id]
 if(!a)return
 const q=s.places[id]??={}
 if(!s.seen.includes(id)){s.seen.push(id);s.lastArea=id;save()}
 if(type==='hide'){
  if(s.secrets.includes(key))return
  const [title,line]=a.finds[+slot]
  s.secrets.push(key);grant(2)
  panel(title,slot==='0'?'journal':'shell','<p class="sub">'+(slot==='0'?'Pocket journal':'Message in a bottle')+' · '+r.name+'</p><div class="field"><p>'+line+'</p></div><p class="sub">Saved in field notes · '+s.secrets.length+'/12</p>'+
   (s.secrets.length===12?btn('lastnote','Open one last note'):btn('close','Keep exploring'))+btn('notes-'+id,'Field notes','pale'))
 }else if(slot==='1'){
  playId=id;digits=a.type?'0'.repeat(a.labels.length):'';mistake=false;puzzle()
 }else{
  const side=slot==='0'?'left':'right',[title,line,tip]=a[side]
  if(!q[side]){q[side]=true;save();drawHUD();sound('collect')}
  panel(title,r.icon,'<p>'+line+'</p><div class="hint">'+icon('journal')+'<span>'+tip+'</span></div><p class="sub">Clue saved for “'+a.title+'”</p>'+
   btn('close','Keep exploring')+(!q.solved?btn('visit-look:'+id+':1','Walk to the puzzle','pale'):'')+(id==='garden'&&slot==='0'?btn('nook','Read on the swing'):''))
 }
}
function puzzle(){
 const id=playId,a=rambles[id],q=getNotes(id),r=regions[id],i=bookIndex(id)
 if(q.solved)return panel(a.title,r.icon,'<p>'+a.done+'</p>'+strip('read-'+i,cover(i),stories[i][0],'Read with Porter at home')+(id==='garden'?btn('visit-look:garden:0','Visit the garden swing','pale'):'')+btn('close','Keep exploring')+btn('notes-'+id,'Field notes','pale'))
 const dial=!!a.type,turn=a.type==='turn',items=a.choices.map((k,n)=>{
  const mark=turn?'<span class="compass">'+['↑ N','→ E','↓ S','← W'][+digits[n]]+'</span>':art(k)
  return btn('pick-'+n,mark+'<span>'+a.labels[n]+(a.type==='count'?' × '+digits[n]:'')+'</span>','tile')
 }).join('')
 const slots=dial?'':'<div class="answer">'+Array.from(a.key,(_,i)=>'<div>'+(digits[i]!=null?(id==='peak'?a.labels[digits[i]]:icon(a.choices[digits[i]])):i+1)+'</div>').join('')+'</div>'
 panel(a.title,r.icon,'<p>'+a.intro+'</p>'+slots+'<div class="grid choices" style="grid-template-columns:repeat('+a.labels.length+',1fr)">'+items+'</div>'+
  (mistake?'<p class="sub" role="status">Almost. Try a different '+(dial?'combination':'order')+'.</p>':'')+
  '<div class="row stretch">'+btn('again','Reset','pale')+btn('solve',turn?'Shine':dial?'Float':'Try it','go',digits.length===a.key.length?'':'disabled')+'</div>'+clues(id)+btn('close','Keep exploring','trailBack'))
}
function pick(n){
 const a=rambles[playId]
 if(a.type)digits=digits.slice(0,n)+((+digits[n]+1)%(a.type==='turn'?4:6))+digits.slice(n+1)
 else digits=(digits.length===a.key.length?'':digits)+n
 sound(playId==='marsh'?['low','mid','high'][n]:'place');mistake=false;puzzle()
}
function solve(){
 const id=playId,q=getNotes(id)
 if(q.solved)return
 if(digits!==rambles[id].key){mistake=true;sound('close');return puzzle()}
 q.solved=true;grant(5,bookIndex(id));puzzle()
}
function addTrailMarks(mk){
 if(s.home)return
 const label=(obj,html,cls,desc,dist,h)=>{
  const el=document.createElement('button')
  el.className='trailMark '+cls;el.innerHTML=html;el.style.display='none'
  el.dataset.act='visit-'+obj.id;el.setAttribute('aria-label',desc)
  mk.append(el);markers.push({el,x:obj.x,y:obj.y+h,z:obj.z,label:desc,i:0,dist,area:obj.area})
 }
 const b=regions.beach
 label({area:b.id,id:'pier',x:b.x+.21,z:b.z+6.9,y:b.h},icon('shell')+' Island Pier ↓','guide pierGuide','Walk to Island Pier',7.9,.31)
 label({area:b.id,id:'gulf',x:b.x+1.19,z:b.z+26.7,y:b.h},icon('shell')+' Watch dolphins','guide lookout','Watch dolphins',6.3,3.37)
 for(const p of posts)label(p,icon(regions[p.dest].icon)+' '+regions[p.dest].label,'guide','Walk to '+regions[p.dest].name,7,.39)
 for(const p of waypoints){
  const a=rambles[p.area],k=['left','solved','right'][p.slot]
  const visited=getNotes(p.area)[k]
  label(p,icon(visited?'check':p.slot===1?'journal':'leaf'),'spot '+(visited?'visited':''),p.slot===1?a.title:a[k][0],6.8,p.slot===1?.7:.81)
 }
 for(const c of caches)if(!s.secrets.includes(c.id)){
  label(c,icon('star'),'glimmer',c.slot?'Open bottle':'Open journal',3.1,.39)
 }
}
function updateArea(){
 if(s.home)return
 const r=overland(g.pos.x,g.pos.z)
 if(!r||s.lastArea===r.id)return
 s.lastArea=r.id
 const tag=$('#where')
 if(tag)tag.textContent=r.name
 if(!s.seen.includes(r.id)){
  s.seen.push(r.id);sound('gift');toast(r.name+'  ·  '+s.seen.length+' / 7',r.icon)
 }
 save()
}
function friends(){
 let text={donnie:'Dad · By the cottage drums',rob:'At the fruit cart',porter:'Keeping an eye on Sarah',taryn:'In the orchard',mom:'Mom · Fort Walton Beach',sammy:'Samoyed · Snowdrop Peak',bumi:'Orangutan · Fernwood Forest',bunny:'Reading Garden',capy:'Under the mandarin tree'}
 panel('Island friends','map',journeyTabs('friends')+'<p class="sub section">Choose a neighbor to walk over and say hi.</p>'+
 Object.keys(text).map(id=>strip('go-'+id,art(id),names[id],text[id],s.met.includes(id)?icon('heart'):'')).join('')+
 strip('go-mail',icon('home'),'Your mailbox',s.stage===10?'One new letter':'Outside the cottage')+btn('shop','Visit the book cart','pale'))
}
function bag(){
 let delivery={2:'Porter’s breakfast',4:'Clementine’s book',9:'The borrowed mystery'}[s.stage]
 panel('Sarah’s bag','bag',(delivery?'<div class="strip">'+icon('heart')+'<b>'+delivery+'</b></div>':'')+'<h3>Materials</h3><div class="grid">'+Object.keys(material).map(k=>btn('go-find-'+k,icon(k)+material[k]+'<small>'+s.bag[k]+' · Find</small>','tile')).join('')+'</div><p class="sub">Find takes you to the nearest one. Fresh supplies appear after three minutes.</p><h3>Furniture</h3>'+s.made.map(id=>strip('put-'+id,art(id),labels[id],s.room[id]?'In your cottage · Move':'In your bag · Place')).join('')+btn('craft','Craft something'))
}
function craft(id){
 if(!recipes[id])id=Object.keys(recipes).find(k=>!s.made.includes(k))||'pillow'
 const recipe=recipes[id],first=id==='pillow',made=s.made.includes(id),locked=first&&s.stage<5,missing=Object.keys(recipe).find(k=>s.bag[k]<recipe[k])
 let cards=Object.keys(recipes).map(k=>btn('recipe-'+k,art(k)+labels[k]+'<small>'+(s.made.includes(k)?'Made':k==='pillow'&&s.stage<5?'Pattern needed':Object.keys(recipes[k]).some(j=>s.bag[j]<recipes[k][j])?'Recipe':'Ready!')+'</small>','tile '+(k===id?'selected':''))).join('')
 let details='<h3>'+labels[id]+'</h3>'
 if(locked)details+='<p>Return Clementine’s book to Mabel to learn this pattern.</p>'+btn('quest','Continue your quest')
 else if(made)details+=btn('put-'+id,s.room[id]?'Move in cottage':'Place in cottage')
 else details+='<div class="row center">'+Object.entries(recipe).map(([k,n])=>'<div class="info" style="font-size:1rem;gap:5px">'+icon(k)+' '+s.bag[k]+'/'+n+'</div>').join('')+'</div>'+btn(missing?'go-find-'+missing:'make-'+id,missing?'Find '+material[missing].toLowerCase():'Make '+(id==='pillow'?labels[id]:labels[id].toLowerCase()))
 panel('Crafting','craft','<div class="grid">'+cards+'</div>'+details)
}
function make(id){
 if(s.made.includes(id)||!recipes[id]||id==='pillow'&&s.stage<5)return
 for(const [k,n] of Object.entries(recipes[id]))if(s.bag[k]<n)return
 for(const [k,n] of Object.entries(recipes[id]))s.bag[k]-=n
 s.made.push(id);save();sound('craft');drawHUD()
 panel('Made by Sarah','craft','<img alt="" style="height:165px;margin:auto" src="'+g.pics[id]+'"><h2 style="text-align:center">'+labels[id]+'</h2><p class="sub section" style="text-align:center">Tucked away in your bag.</p>'+btn('put-'+id,'Place in cottage')+btn('close','Later','pale'))
}
function decorate(id){
 if(!s.made.includes(id))return craft(id)
 if(!s.home)enter(true)
 toggleMode('decor');editing={id,coords:[...(s.room[id]||({pillow:[1.04,-.57,-.16],books:[3.79,-1.55,0],lamp:[-2.55,-.84,0],bear:[-3.5,1.1,0],flowers:[3.22,1.46,0]}[id]))]}
 g.player.p.visible=g.cat.p.visible=false
 layer.innerHTML='<div class="info back">'+art(id)+'<div><b>'+labels[id]+'</b><p class="sub">Tap the floor to move it.</p></div></div><div class="tools">'+btn('cancel',icon('close'),'circle','aria-label="Cancel"')+btn('rotate','Turn','pale')+(id!=='chair'&&s.room[id]?btn('store',icon('store'),'circle','aria-label="Store in bag"'):'')+btn('place','Place')+'</div>'
 adjust()
}
function adjust(x,z){
 const e=editing,a=g.furn[e.id],c=e.coords
 if(x!=null){
  c[0]=Math.round(Math.max(-4.59,Math.min(4.59,x))*5)/5
  c[1]=Math.round(Math.max(-2.28,Math.min(3.32,z))*5)/5
 }
 a.visible=true;a.position.set(c[0],.041,c[1]);a.rotation.y=c[2]
}
function place(act){
 const {id,coords:[x,z,yaw]}=editing
 if(act==='place'){
  const collision=Object.entries(s.room).some(([k,p])=>k!==id&&Math.hypot(p[0]-x,p[1]-z)<(id==='chair'||k==='chair'?1.62:1.21))
  if(collision)return toast('Give it a little more room.')
  s.room[id]=[x,z,yaw];sound('place')
 }
 if(act==='store'&&id!=='chair')delete s.room[id]
 g.player.p.visible=g.cat.p.visible=true;save();dismiss()
 if(act==='place'){
  enter(true);toast('Placed '+labels[id].toLowerCase(),'check')
  if(id==='pillow'&&s.stage===5)advance(6,5)
 }
}
function settings(){
 panel('Settings','settings',strip('toggle',icon(s.sound?'sound':'muted'),'Music & sounds',s.sound?'On':'Off')+strip('reduce',icon('leaf'),'Reduce motion',s.reduce?'On':'Off')+
 '<h3>Getting around</h3><p>Tap the ground or drag the thumbstick to walk. Tap a friend to talk, or a sparkling item to pick it up. On a keyboard, use WASD or the arrow keys and E.</p><p>Tap your quest to walk to the next stop. Tap the map in the top left or press M to find friends and plan walks. Tap the signs by bridges to follow a path. Look for little journals and bottles by the shore.</p>'+
 btn('log','Your reading log','pale')+btn('about','About Clover Cove','pale')+'<p class="sub section">'+(stored?'Progress saves automatically in this browser on this device.':'Storage is off. Progress will last for this visit.')+'</p>'+btn('reset','Start over…',''))
}
function letter(){
 const opened=s.stage>=10
 if(s.stage===10){s.letter=true;advance(11,10,3)}
 panel('Your mailbox','heart',opened?
 '<p>Sarah,</p><p>I thought about getting you another book. Then I remembered you’d already read 69 this year, so I got you a whole island to read on.</p><p>I left you the good chair. Porter has his own pillow, which should buy you about five minutes before he’s in your lap.</p><p>Love you,<br>Rob</p>'+btn('books','Read with Porter'):
 '<p>A little envelope is wedged in the back. On the front, someone has written “For Sarah, after book club.”</p>'+btn('quest','Back to your quest'))
}
function market(){
 const k=Object.keys(material)
 panel('Fruit cart','orange','<p class="sub">Trade spare finds for book money. Two of a kind earn one star.</p>'+k.map(i=>strip('sell-'+i,icon(i),material[i],s.bag[i]+' in bag',s.bag[i]>=2?'Trade':'Find')).join(''))
}
function cover(i){const [,k,c]=stories[i];return '<i class="cover" style="background:'+c+'">'+icon(k)+'</i>'}
function shop(){
 let b=stories.map((story,i)=>s.owned.includes(i)?'':i>=14?strip('area-'+zones[i-14].id,cover(i),story[0],'Solve the puzzle in '+zones[i-14].name):i>=12?strip('go-'+(i===12?'sammy':'bumi'),cover(i),story[0],i===12?'Play fetch with Mochi':'Share a mandarin with Bumi'):i<4?'<div class="strip">'+cover(i)+'<span><b>'+story[0]+'</b><small>'+['A gift from Porter','Return a library book','Help Taryn','A letter from Rob'][i]+'</small></span></div>':strip('buy-'+i,cover(i),story[0],story[3],icon('star')+' 5')).join('')
 panel('Book cart','journal','<div class="row"><span>'+icon('star')+' '+s.stars+' stars</span>'+btn('books','My shelf','pale')+'</div>'+(b||'<p>Your collection is complete. Mabel looks very proud.</p>')+btn('go-stall','Trade spare materials','pale'))
}
function fiveStars(){
 const complete=s.found.length===6
 const intro=complete?'All six favorites are home. You earned a little gold star for the cottage.':'Six books you gave five stars in 2026. Six neighbors are looking after them. Tap a clue to visit them.'
 let cards=favorites.map(([title,author,id,,color,k],i)=>{
  const found=s.found.includes(i)
  if(!found)return strip('favorite-'+i,art(id),['Check the library','Ask Mom','Look in the orchard','Look under the orange tree','Ask Rob','Wake the little librarian'][i],names[id]+' has a book for you.')
  return '<div class="strip"><i class="cover" style="background:'+color+'">'+icon(k)+'</i><span><b>'+title+'</b><small>'+author+'</small></span>'+icon('star')+'</div>'
 }).join('')
 panel('Sarah’s books','journal',tabs('stars')+'<h3>Your five-star shelf · '+s.found.length+'/6</h3><p class="sub">'+intro+'</p>'+cards)
}
function recover(i){
 const [title,author,id,quote]=favorites[i]
 dismiss();if(s.home&&id!=='porter')enter(false)
 g.approach(id,()=>say(id,[[0,'I’ve got one of your five-star books, Sarah. '+title+', by '+author+'.'],[0,quote,'Add to shelf','loan']],()=>{
  if(s.found.includes(i))return fiveStars()
  s.found.push(i);g.build();grant(2);fiveStars()
 }))
}
function tabs(a){return '<div class="tabs">'+btn('books','Stories',a==='books'?'active':'')+btn('stars','Five stars',a==='stars'?'active':'')+btn('log','Reading log',a==='log'?'active':'')+'</div>'}
function shelf(){
 const list=s.owned.map(i=>strip('read-'+i,cover(i),stories[i][0],s.read.includes(i)?'Read again':stories[i][3],s.read.includes(i)?icon('check'):'Read')).join('')
 panel('Sarah’s books','journal',tabs('books')+(list?'<p class="sub section">Choose a story to read at home with Porter.</p>'+list:'<p>Porter has a story for you. First, he’d like to discuss breakfast.</p>'+btn('quest','Visit Porter'))+btn('shop','Visit the book cart','pale'))
}
function log(){
 const total=s.base+s.log.length
 panel('Sarah’s books','journal',tabs('log')+'<div class="strip">'+icon('star')+'<span><h2>'+total+' books finished</h2><small>'+s.base+' before Clover Cove · '+s.log.length+' added here</small></span></div>'+
 '<form id="logform"><input required maxlength="100" name="title" placeholder="Book title" aria-label="Book title" autocomplete="off" style="user-select:text;-webkit-user-select:text;width:100%;font:inherit;padding:12px;border:2px solid #e6ba88;border-radius:14px;color:inherit;margin-bottom:9px"><button class="go" style="width:100%">Log a finished book</button></form>'+
 s.log.map((name,i)=>'<div class="strip"><span>'+esc(name)+'</span>'+btn('remove-'+i,icon('close'),'close','aria-label="Remove book"')+'</div>').reverse().join('')+btn('editbase','Update starting count','pale'))
}
layer.addEventListener('submit',e=>{
 e.preventDefault();let form=e.target
 if(form.id==='logform'){let val=form.elements.title.value.trim();if(!val)return;s.log.push(val);sound('heart');toast('Book '+(s.base+s.log.length)+' finished!','heart')}
 if(form.id==='baseform')s.base=Math.min(99999,Math.max(0,Math.floor(+form.elements.base.value)))
 save();log()
})
function readingNook(){
  const list=s.owned.map(i=>strip('swing-'+i,cover(i),stories[i][0],stories[i][3],s.read.includes(i)?icon('check'):'Read')).join('')
  panel('The garden swing','leaf','<p class="sub">Pick a story to read here under the roses.</p>'+list+
   (s.owned.includes(17)?'':strip('visit-look:garden:1',icon('journal'),'The empty shelf','Find a story in the outdoor library')))
}
function swing(i){
 if(!s.owned.includes(i)||s.home||locationId()!=='garden')return
 dismiss();toggleMode('read');readState={i,page:0,nook:true}
 g.nook=true;g.player.walk=0;g.player.angle=.04
 const r=regions.garden;g.pos.set(r.x-12.222,r.h+.64,r.z-4.12)
 g.setCamera(10);sound('open');readPage()
}
function read(i){
 if(!s.owned.includes(i))return
 enter(true);toggleMode('read');g.focus='porter';readState={i,page:0}
 const [x,z]=s.room.chair
 g.player.p.position.set(x,.296,z+.17);g.player.angle=0;g.player.walk=0
 g.furn.chair.rotation.y=0
 const other=x>2.9?-1:1,px=x+other*1.91,pz=z+.68
 g.cat.p.position.set(px,s.room.pillow ? .213 : .042,pz);g.cat.angle=-.04
 if(s.room.pillow){let a=g.furn.pillow;a.position.set(px,.041,pz);a.rotation.y=.03}
 for(let id of items)if(id!=='chair'&&id!=='pillow')g.furn[id].visible=false
 sound('open');readPage()
}
function endRead(){
 if(g.nook){
  g.nook=false;const r=regions.garden
  g.pos.set(r.x-12.1,r.h,r.z-1.37);g.player.angle=.1;g.build();readState=null;g.setCamera(10);return
 }
 g.player.p.position.set(0,.041,1.46);g.player.angle=0;g.cat.p.position.set(1.66,.041,1.37);g.cat.angle=-.35;g.build();readState=null
}
function readPage(){
 const {i,page}=readState,story=stories[i],pages=story.slice(4)
 if(page>=pages.length){
  const first=!s.read.includes(i)
  if(first)s.read.push(i)
  const atHome=!readState.nook;dismiss();if(atHome&&s.stage===6&&s.room.pillow)advance(7,5);else if(first)grant(2);else sound('close')
  save();drawHUD();return
 }
 layer.innerHTML='<article class="paper"><header><h2>'+story[0]+'</h2>'+closeButton()+'</header><p>'+pages[page]+'</p><div class="row">'+(page?btn('prev','Back','pale'):'<span></span>')+'<span>'+(page+1)+' / '+pages.length+'</span>'+btn('page',page===pages.length-1?'Finish':'Turn page')+'</div></article>'
}
let touch=null
function act(action){
 const [a,...more]=action.split('-'),id=more.join('-')
 if(!['sound','toggle','gig','next','pick'].includes(a))sound('tap')
 switch(a){
 case 'gig':
  if(id==='sound'){
   const enable=!s.sound
   s.sound=CoveSound.set(enable);save()
   const b=$('#gigSound')
   if(b){b.innerHTML=gigSoundLabel();b.setAttribute('aria-label',s.sound?'Mute':'Enable sound')}
   if(enable&&!s.sound)toast('Sound unavailable.')
   return
  }
  if(id==='skip')return endGig(false)
  if(id==='next')return advanceGig()
  if(id==='joke'){
   const script=joke(s.dadJokes)
   s.dadJokes=(s.dadJokes+1)%jokes.length;save()
   return beginGig(script)
  }
  return beginGig(id==='encore'?encore:arrival)
 case 'go':return route(id)
 case 'next':return dialogue&&line()
 case 'quest':return route(objective()[2])
 case 'map':return map()
 case 'pier':return walkPier()
 case 'area':return map(id)
 case 'visit':if(g.mode!=='play')dismiss();if(s.home)enter(false);return visit(id)
 case 'friends':return friends()
 case 'album':return album()
 case 'notes':return notes(id)
 case 'lastnote':return panel('The long way home','heart','<p>Sarah,</p><p>I like how long it takes to get anywhere with you. We go out for one thing, and by the time we get home we’ve found three places we want to go back to.</p><p>Of all the places on this island, my favorite is still the spot next to you on the couch.</p><p>Love, Rob</p>'+btn('close','Keep exploring'))
 case 'travel':return travel(id)
 case 'quick':return travel(id,true)
 case 'pick':return pick(+id)
 case 'again':return explore('look:'+playId+':1')
 case 'solve':return solve()
 case 'home':return enter(true)
 case 'outside':return enter(false)
 case 'shop':return shop()
 case 'sell':
  if(s.bag[id]<2)return route('find-'+id)
  s.bag[id]-=2;s.stars++;save();drawHUD();sound('collect');return market()
 case 'buy':
  if(s.stars<5)return toast('Earn stars from errands or the fruit cart.','star')
  if(!s.owned.includes(+id)){s.stars-=5;grant(0,+id)}return shelf()
 case 'log':return log()
 case 'stars':return fiveStars()
 case 'favorite':return recover(+id)
 case 'editbase':return panel('Books finished','journal','<form id="baseform"><p>Books you finished before starting this log</p><input type="number" min="0" max="99999" step="1" required name="base" aria-label="Starting count" style="width:100%;padding:11px;font:inherit;margin:10px 0 14px;border-radius:15px;border:2px solid #e4b47e" value="'+s.base+'"><button class="go">Save count</button></form>')
 case 'remove':return panel('Remove this book?','journal','<p>'+esc(s.log[+id])+'</p>'+btn('log','Keep it','pale')+btn('confirmremove-'+id,'Remove'))
 case 'confirmremove':s.log.splice(+id,1);save();return log()
 case 'bag':return bag()
 case 'craft':return craft(s.stage===5?'pillow':null)
 case 'recipe':return craft(id)
 case 'make':return make(id)
 case 'put':return decorate(id)
 case 'rotate':editing.coords[2]+=.3926991;return adjust()
 case 'place':case 'store':case 'cancel':return place(a)
 case 'settings':return settings()
 case 'about':return panel('Clover Cove','clover','<p>A little island for Sarah and Porter, with love from Rob.</p><p>Meet the family and find all '+stories.length+' stories. After the family quests, there are three small deliveries each day.</p>'+btn('map','Find the family'))
 case 'reset':return panel('Start over?','settings','<p>This clears your island progress in this browser. Your personal reading log will stay.</p>'+btn('close','Keep playing')+btn('restart','Reset my island','pale'))
 case 'restart':Object.assign(s,defaults(),{log:s.log,base:s.base,sound:s.sound,reduce:s.reduce});g.flopUntil=0;g.enter(false);save();return dismiss()
 case 'books':return shelf()
 case 'nook':return readingNook()
 case 'swing':return swing(+id)
 case 'read':return read(+id)
 case 'page':readState.page++;sound('open');return readPage()
 case 'prev':readState.page=Math.max(0,readState.page-1);sound('open');return readPage()
 case 'close':sound('close');return dismiss()
 case 'reduce':s.reduce=!s.reduce;save();return settings()
 case 'toggle':case 'sound':
  s.sound=CoveSound.set(!s.sound);sound('tap');save();drawHUD();if(a==='toggle')settings();return
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act)})
function walk(dx,dz){
 const radius=($('#joystick')?.offsetWidth||100)*.28,n=Math.max(radius,Math.hypot(dx,dz))
 g.stick=[dx/n,dz/n];let nub=$('#nub');if(nub)nub.style.transform='translate('+dx/n*radius+'px,'+dz/n*radius+'px)'
}
document.addEventListener('pointerdown',e=>{
 if(!g.player||!e.isPrimary||e.button!==0)return
 let stick=e.target.closest('#joystick')
 if(e.target!==canvas&&!stick)return
 let [x,y]=[e.clientX,e.clientY]
 if(g.mode==='fetch'){
  if(g.toss(...g.unproject(x,y)))$('#tossHint').textContent='Go get it, Mochi!'
  return
 }
 if(g.mode==='decor'){adjust(...g.unproject(x,y));return}
 if(g.mode!=='play')return
 g.stop()
 touch={x,y,id:e.pointerId,stick:!!stick,drag:false}
 if(stick){const b=stick.getBoundingClientRect();touch.x=b.x+b.width/2;touch.y=b.y+b.height/2;walk(x-touch.x,y-touch.y)}
 e.target.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!touch||e.pointerId!==touch.id||g.mode!=='play')return
 let dx=e.clientX-touch.x,dy=e.clientY-touch.y
 if(Math.hypot(dx,dy)>10)touch.drag=true
 if(touch.drag||touch.stick)walk(dx,dy)
})
document.addEventListener('pointerup',e=>{
 if(!touch||touch.id!==e.pointerId)return
 const tap=!touch.drag&&!touch.stick;resetStick();g.stick=[0,0]
 if(!tap||g.mode!=='play')return
 const {clientX:x,clientY:y}=e,id=g.hit(x,y)
 if(id)visit(id)
 else{g.moveTo(...g.unproject(x,y));sound('tap')}
})
const keyMap={arrowup:'w',arrowdown:'s',arrowright:'d',arrowleft:'a'}
addEventListener('keydown',e=>{
 if(!g.player||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input'))return
 let k=e.key.toLowerCase();k=keyMap[k]||k
 if(g.mode==='gig'){
  if(k==='escape')endGig(false)
  else if((k==='enter'||k===' ')&&!e.repeat&&!e.target.matches('button')){e.preventDefault();advanceGig()}
  return
 }
 if(k==='escape'){
  if(g.mode==='dialog')return
  if(g.mode==='decor')return place('cancel')
  if(g.mode!=='play')dismiss();else settings()
  return
 }
 if((k==='enter'||k===' ')&&!e.repeat&&!e.target.matches('button')){
  if(g.mode==='dialog'){e.preventDefault();line();return}
  if(g.mode==='read'){e.preventDefault();act('page');return}
 }
 if(g.mode!=='play')return
 if(['w','a','s','d'].includes(k)){e.preventDefault();g.keys[k]=1}
 if(e.repeat)return
 if(k==='e'){
  let d=2.51,hit
  for(let [id,x,,z] of g.targets()){let r=Math.hypot(g.pos.x-x,g.pos.z-z);if(r<d){d=r;hit=id}}
  if(hit)visit(hit);else toast('Move closer to interact.')
 }
 if(k==='m')map()
 if(k==='b')bag()
 if(k==='c')craft()
})
addEventListener('keyup',e=>{let k=e.key.toLowerCase();if(g.keys)g.keys[keyMap[k]||k]=0})
function pause(){if(g.player){g.stop();resetStick()}}
addEventListener('blur',pause);addEventListener('pointercancel',pause)
addEventListener('storage',e=>{if(e.key===key&&e.newValue&&g.player){try{Object.assign(s,JSON.parse(e.newValue));if(g.mode==='gig')endGig(false,true);else dismiss();g.player.p.visible=g.cat.p.visible=true;g.enter(s.home,true);g.setCamera(10);drawHUD()}catch{}}})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else clock()})
$('#load').insertAdjacentHTML('afterbegin',icon('clover'))
clock()
g.init(canvas,s,visit,update).then(()=>{
 $('#load').remove();drawHUD()
 if(s.sound)document.addEventListener('pointerdown',()=>CoveSound.set(s.sound),{once:true})
 if(due(s))beginGig(arrival)
 else if(!stored)toast('Playing without local storage.')
 else if(!s.home&&!s.sawGulf){
  s.sawGulf=true;save();toast('Open the map for Fort Walton Beach.','map')
 }
 setInterval(clock,15000)
}).catch(err=>{
 console.error(err)
 $('#load').innerHTML='<b>Clover Cove</b><p>We couldn’t open the 3D village. Try reloading in a browser with WebGL 2 enabled.</p><button class="go" id="retry">Try again</button>'
 $('#retry').onclick=()=>location.reload()
})
