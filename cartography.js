// The pocket chart uses the same coordinates and bridge endpoints as the walking map.
import {all,links} from './atlas.js'
const cream='#fff8e6', ink='#593830', white='#fffefa', teal='#1b8576', brown='#995b42'
const path=(d,f,stroke='none',w=1.4)=>'<path d="'+d+'" fill="'+f+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const line=(d,c,w)=>path(d,'none',c,w)
const dot=(x,y,r,f,s='none',w=1.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const oval=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>'
const group=(x,y,g,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+g+'</g>'
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const pos=r=>[170+r.x*3.2,113+r.z*72/26]
const shine=(x,y,k=1,c=white)=>group(x,y,path('M0 -5Q.6 -1 4 0Q.5 .8 0 5Q-.6 1 -4 0Q-.5 -.7 0 -5Z',c),k)
function tree(x,y,k=1,pink=false){
 return group(x,y,line('M0 0V-9',brown,3)+path('M-8 -7C-14 -12 -10 -20 -6 -20C-3 -29 7 -26 8 -18C15 -13 10 -6 5 -6Q0 -4 -8 -7Z',pink?'#f18496':'#368857')
  +path('M-9 -11Q-13 -18 -6 -20C-2 -30 9 -24 8 -18Q9 -13 5 -13Q1 -7 -4 -11Z',pink?'#ffb6bf':'#67c15d')
  +dot(-3,-19,2.3,pink?'#fff3dc':'#b9ec65')+dot(3,-16,1.6,pink?white:'#a2e65c'),k)
}
function pine(x,y,k){
 return group(x,y,path('M0 -23L-7 -12H-4L-9 -4Q0 1 9 -4L4 -12H7Z','#368579','#366978')
 +path('M0 -23L-7 -12L-2 -14L1 -11L3 -14L7 -12Z',white)+line('M-7 -5L-3 -6L1 -4L5 -6L7 -5',white,2.6),k)
}
const palm=group(-19,4,
 line('M0 0Q-7 -9 -4 -18',brown,4.5)+line('M0 0Q-7 -9 -4 -18','#edb56b',2)
 +path('M-4 -18Q-13 -21 -16 -10Q-10 -15 -5 -15Q-7 -12 -6 -8Q-3 -13 -2 -15Q3 -15 6 -10Q6 -19 -4 -18Z','#2f9565')
 +path('M-4 -17Q-6 -27 -17 -22Q-9 -21 -4 -17Q-4 -28 4 -27Q1 -24 0 -21Q7 -23 9 -17Q1 -20 -4 -17Z','#72c94a')
 +dot(-5,-16,2,brown)+dot(-2,-16,1.8,'#c58544'))
const pier=group(36,6,
 line('M0 2L3 20M-4 22H11','#368f90',6)
 +path('M-3 0H3L6 16H11V22H-5V16H0Z','#f4b973','#a16241',1.6)
 +line('M-1 4H3M0 8H4M1 12H5M2 16H5M0 17V21M5 17V21','#c78246',1.25)
 +line('M-3 0L0 16M3 0L6 16M-4 17H0M6 17H10','#ffe4a9',1.5))
const drawings={
 village:tree(-24,4,.92)+tree(23,5,1.14,true)+
  path('M-15 4V-14L0 -25L15 -14V4Z','#ffe0a2',brown,1.8)+
  path('M7 -21V-27H12V-18Z','#ea8e5d',brown)+
  path('M-18 -12Q-21 -15 -17 -18L-4 -29Q0 -32 4 -29L18 -17Q21 -14 17 -12Q15 -10 12 -13L0 -22L-13 -12Q-16 -10 -18 -12Z','#f46f62','#a74e42',1.9)
  +line('M-14 -17L-4 -25','#ffc192',2.5)+path('M-4 5V-3A4 4 0 0 1 4 -3V5Z','#c06e40',brown)+dot(2,-.3,.9,cream)
  +dot(0,-13,3,'#8be6ed',brown)+dot(-10,-4,2.8,white,brown)+dot(10,-4,2.8,white,brown)
  +dot(-17,3,4,'#65ac47')+dot(16,2,4,'#6ac254')+dot(14,1,1.5,white),
 forest: path('M-20 5L-17 -14L-10 -20L7 -19L22 -10L21 4Z','#817f6a','#655f4d')
  +tree(-15,3,1.39)+tree(14,3,1.27)+tree(25,5,.93)+tree(-27,4,.89)
  +path('M-6 -15Q-6 0 -13 5L12 6Q5 -1 7 -16Z','#63dfec','#328d9e')
  +line('M-6 -16H6M-2 -14L-4 -2M3 -7L5 2','#ccf9ff',2.8)
  +oval(0,5,18,4,'#51d3df')+line('M-9 4Q-5 0 0 4Q6 0 10 4','#e2ffff',3.4)
  +line('M-21 7V1',cream,4)+path('M-27 1Q-21 -10 -15 1Q-20 4 -27 1Z','#f4624e',brown,1)+dot(-21,-.3,1.5,white),
 springs: tree(20,4,1.08)+dot(16,-10,3,'#ff9d23')+dot(24,-14,3,'#ffab29')
  +path('M-17 0V-16H16V0Z','#e56e4e',brown)+path('M-10 0V-15H10V0Z','#288d91')
  +line('M-13 -10V-6M13 -10V-6','#ffce60',3)
  +path('M-23 -16Q-12 -18 -9 -26H9Q13 -18 23 -16Q19 -12 0 -13Q-19 -12 -23 -16Z','#4b818e','#35546d',2)
  +line('M-13 -18H12','#82bbba',2)+dot(0,-27,4,'#ff9c22',brown,1)
  +oval(0,3,27,7,'#9a8977')+oval(0,2,24,5.5,'#5fe4de')
  +line('M-10 -2C-15 -8 -5 -8 -10 -14M0 -3C-5 -10 5 -9 0 -16M10 -2C6 -7 14 -8 10 -13',cream,2.6)
  +dot(10,3,3.1,'#ff9625')+dot(15,1,2.1,'#ffb920')+line('M-17 2H-8','#dbfff5',2),
 peak:path('M-26 3L-15 -21Q-13 -25 -9 -20L-1 -9L7 -28Q10 -34 14 -27L28 3Z','#87b4d5','#4e85b2',1.8)
  +path('M-21 -10L-15 -21Q-13 -25 -9 -20L-3 -12L-10 -13L-14 -9L-17 -13ZM0 -13L7 -28Q10 -34 14 -27L22 -10L14 -14L10 -8L6 -15Z',white)
  +path('M-13 5V-7L0 -19L12 -7V5Z','#c67847','#975940',1.8)
  +line('M-16 -6L0 -20L15 -6','#53799c',6)+line('M-16 -7L0 -21L15 -7',white,4.3)
  +path('M-5 3V-5H5V3Z','#ffd558',brown)+line('M0 -5V3M-5 -1H5',brown,1.3)
  +pine(-23,7,1.01)+pine(21,7,.83)+shine(-3,-28,.71),
 garden:tree(-21,4,1.25,true)+tree(21,4,1.26,true)+
  line('M-16 1V-20Q0 -34 16 -20V1','#95634a',4)+
  line('M-16 1V-20Q0 -34 16 -20V1','#ffe5bd',2.2)+
  path('M0 -11Q-11 -17 -19 -15V3Q-7 1 0 7Q9 2 19 4V-15Q10 -17 0 -11Z','#6db6b4','#356b6b',1.8)
  +path('M0 -13Q-8 -19 -16 -18V0Q-8 -1 0 4Q6 0 16 1V-18Q7 -18 0 -13Z',cream,brown,1.4)
  +line('M0 -13V3M-11 -11L-5 -9M-11 -6L-5 -4M5 -9L11 -11M5 -4L11 -6','#d19a72',1.8)
  +dot(-2,-25,4,'#ef758a')+dot(4,-25,3,'#ff9faa')+dot(-1,-26,1.4,cream),
 beach:line('M-31 5Q-26 1 -18 4T-7 4M19 -7L24 -8M31 -3H34','#f4e4cb',2.3)
  +palm+pier+path('M-9 5L-4 -20H7L12 5Z',white,brown,1.7)
  +path('M-5 -13H8L10 -6H-7Z','#f07264')+path('M-4 -26H7V-18H-4Z','#ffce48',brown,1.5)
  +path('M-7 -26L1 -32L10 -26Z','#ed6654',brown)+line('M-7 -18H10',brown,3)
  +path('M-2 5V1A3 3 0 0 1 4 1V5Z','#58677c')+line('M13 -22L21 -24M-10 -22L-17 -23','#fffadf',3)
  +path('M19 2L20 -5L23 -1L29 -1L25 3L26 8L20 5L15 7L16 3L13 0Z','#ff8b70','#c76243',1)
  +dot(21,1,1,cream),
 marsh:oval(0,-10,28,15,'#6d6ca2')
  +path('M6 -30A15 15 0 1 0 15 -6A15 15 0 0 1 6 -30Z','#ffde79','#956787',1.4)
  +shine(11,-18,1,'#fff49d')+shine(-23,-15,.7)+shine(21,-10,.65)
  +oval(0,4,27,5,'#7cb9db')
  +line('M-20 4L-23 -3M-16 4L-15 -7M19 4L20 -5M23 3L26 -1','#3a655d',2.8)
  +line('M-23 -3L-24 -6M-15 -7L-15 -10M20 -5L21 -8','#fdc07a',4)
  +oval(2,5,10,2.5,'#52a480')+path('M2 5Q-3 5 -4 -2L0 0L2 -5L4 0L8 -2Q7 5 2 5Z','#ffa7cf','#a76393',1)
}
const shore='M-42 3Q-44 -6 -33 -10Q-28 -18 -17 -16Q-5 -22 8 -17Q18 -19 26 -14Q41 -12 41 -3Q47 6 34 11Q29 19 13 17Q2 21 -10 17Q-25 21 -32 13Q-43 12 -42 3Z'
const coast=r=>r.id==='beach'?'M-46 3Q-44 -10 -29 -13Q-19 -19 -5 -16Q10 -22 24 -16Q42 -14 46 -4C51 7 35 11 30 17Q19 23 7 20Q-3 17 -18 21Q-34 23 -37 14Q-48 12 -46 3Z':shore
function shallows(r){
 const [x,y]=pos(r),d=coast(r)
 return group(x,y+2,line(d,'#6ae2ca',16)+line(d,'#a3efd9',9))
}
const check=group(-36,7,dot(0,1,8,'#89643d')+dot(0,0,7.7,'#299976',white,1.8)+line('M-3.9 .1L-1 3L4 -3',white,2.4))
const pin=group(39,-23,path('M0 12Q-10 3 -10 -2A10 10 0 0 1 10 -2Q10 4 0 12Z','#f45d55',white,2.1)
 +path('M0 4C-9 -1 -4 -8 0 -4C4 -8 9 -1 0 4Z',white))
function island(r,current,seen,selected){
 const [x,y]=pos(r),here=r.id===current,done=here||seen.includes(r.id),on=selected===r.id
 const w=Math.max(57,r.label.length*8.1+15)
 return '<g transform="translate('+x+' '+y+')" data-act="area-'+r.id+'" class="cove-stop" tabindex="0" role="button" aria-label="'+r.name+(here?', you are here':done?', visited':', unvisited')+'" aria-pressed="'+on+'"'+(here?' aria-current="location"':'')+'>'
 +'<rect x="-47" y="-35" width="94" height="69" rx="15" fill="white" fill-opacity="0" pointer-events="all"/>'
 +group(0,2,path(coast(r),'#eed9b6',on?'#fff9d8':'#eafffc',on?8:4))
 +group(0,2,path(coast(r),'#f6e5c8',on?'#ffb22d':'#9ccac5',on?5:1.5))
 +group(0,-.3,path(coast(r),white))
 +(r.id==='beach'?'':group(0,-1.6,path(shore,r.land),.86)+'<ellipse cy="4" rx="30" ry="5" fill="#484c4d" fill-opacity=".12"/>')
 +drawings[r.id]
 +(done&&!here?check:'')+(here?pin:'')
 +'<rect x="'+(-w/2)+'" y="11" width="'+w+'" height="21" rx="10.5" fill="#589698" opacity=".65"/>'
 +'<rect class="cove-title" x="'+(-w/2)+'" y="9" width="'+w+'" height="21" rx="10.5" fill="'+(on?'#ffdf75':cream)+'" stroke="'+(on?'#d78532':'#d6b083')+'" stroke-width="'+(on?2:1.3)+'"/>'
 +'<text x="0" y="24.4" font-family="Round,Nunito,sans-serif" font-weight="600" font-size="15" fill="'+ink+'" text-anchor="middle">'+r.label+'</text></g>'
}
function bridge(r){
 const [x,y]=pos(r)
 return group(x,y,'<g transform="rotate('+(r.v?90:0)+')">'+path('M-27 -5H27V5H-27Z','#e79b59','#9d6747',1.8)
  +repeat(9,i=>line('M'+(i*6-24)+' -4V4','#b57340',1.5))
  +line('M-27 -3H27M-27 3H27','#ffe0a0',1.35)+'</g>')
}
const dolphin=group(32,177,
 line('M-15 8Q-10 5 -6 8T4 8M9 8Q14 6 18 8M-3 13Q1 15 7 13','#ccfff7',2.1)
 +path('M-10 4Q-18 1 -19 -3Q-14 -4 -11 -2Q-11 -6 -8 -7Q-7 -4 -9 0Q-7 -9 0 -11L-3 -16Q4 -16 6 -11Q14 -10 15 -3C22 -3 19 2 11 2Q7 2 4 1Q1 5 -4 4L-1 0Q-7 0 -10 4Z','#779cc0','#396888',1.4)
 +path('M-6 1Q0 -5 6 -2Q11 0 17 -2Q14 3 5 0L-1 -1Z','#e5f9ff')
 +dot(10,-6,1.5,'#213752')+dot(10.4,-6.5,.56,white)
 +line('M-20 4L-23 1M19 4L22 1',white,2))
const sea='<defs><linearGradient id="cove-water" x2="0" y2="1"><stop stop-color="#64cedc"/><stop offset=".62" stop-color="#4bcfc6"/><stop offset="1" stop-color="#29b5b1"/></linearGradient></defs>'
 +'<rect width="340" height="224" rx="20" fill="url(#cove-water)"/>'
 +'<rect x="3" y="3" width="334" height="218" rx="17" fill="none" stroke="#c3f1ed" stroke-width="2"/>'
 +[[43,29],[172,18],[308,65],[40,63],[288,161],[300,198],[61,211],[174,155],[28,210]].map(([x,y],i)=>group(x,y,line('M-10 0Q-5 4 0 0Q5 4 10 0','#e0fff5',2.4)+(i%2?'':line('M-5 6Q0 9 5 6','#dcfff5',2)),i%3?.85:.68)).join('')
 +[[21,45],[314,167],[267,208],[76,150],[166,206],[115,81],[52,161],[46,18],[56,73],[60,202],[284,42]].map(([x,y],i)=>shine(x,y,i%2?.81:.64)).join('')
 +dolphin
 +group(302,32,dot(0,0,16,'#c4f0e8','#faffeb',2)+path('M0 -18L4 -4L14 0L4 4L0 17L-4 4L-14 0L-4 -4Z',cream,'#588e92')+path('M0 -18L4 0H-4Z','#f77d62')+dot(0,0,3,'#ffcb57','#996044'))
 +group(34,51,path('M-10 0H11L6 6H-5Z','#df8a4f','#9e6547')+path('M0 -15L-8 -3H0Z',white)+path('M2 -12L9 -3H2Z','#ff8674'))
export function chart(current,seen=[],selected=current){
 const ordered=all.slice().sort((a,b)=>a.z-b.z||a.x-b.x)
 return '<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Island map" viewBox="0 0 340 224" style="width:100%;height:auto;display:block;touch-action:manipulation" stroke-linejoin="round" stroke-linecap="round">'
 +'<style>.cove-stop{cursor:pointer;outline:none}.cove-stop:focus-visible .cove-title{stroke:#145d65;stroke-width:3px}.cove-stop:hover .cove-title{fill:#ffe897}.cove-stop:active .cove-title{fill:#ffca55}</style>'
 +sea+ordered.map(shallows).join('')+links.map(bridge).join('')+ordered.map(r=>island(r,current,seen,selected)).join('')+'</svg>'
}
if(typeof document!=='undefined')document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!['Enter',' '].includes(e.key))return
 const target=e.target.closest?.('.cove-stop[data-act]')
 if(!target)return
 e.preventDefault();e.stopPropagation()
 const action=target.dataset.act
 target.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))
 if(!target.isConnected)document.querySelector('.cove-stop[data-act="'+action+'"]')?.focus({preventScroll:true})
})
