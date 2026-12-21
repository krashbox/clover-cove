import {rock,rimshot} from './beats.js'

export const arrival=[
 {kind:'entrance',who:'donnie',text:'Sarah! Sorry I’m late, kiddo.',next:'Dad!'},
 {who:'sarah',text:'You’re a professional drummer. You literally get paid to keep time.'},
 {who:'donnie',text:'I know, I know. The ferry made me buy a ticket for every member of my new rock band.',next:'What band?'},
 {who:'sarah',text:'Dad. That’s Snowy and Ranger.',cats:true,kind:'reveal'},
 {who:'donnie',text:'That’s right. I’m on drums. The cats are my purr-cussion section.',cats:true,score:rimshot},
 {who:'sarah',text:'Did you bring an entire drum kit just to do your own rimshot?',cats:true},
 {who:'donnie',text:'Well, that and I wanted to play something for my daughter. This one’s for you, Sarah.',cats:true,next:'Play it, Dad!'},
 {kind:'solo',score:rock},
 {who:'donnie',text:'Now that’s a gig. Sunset, a little rock ’n’ roll, and my girl in the front row.',cats:true,next:'I’m glad you’re here, Dad.'}
]
export const encore=arrival.slice(-2)
export const jokes=[
 ['You know why I set up the drums out on the pier?','I wanted to play a little dock ’n’ roll.'],
 ['Did I tell you the cats got a record deal?','They’re signed to Scratch Records. They’ve already ruined three albums.'],
 ['The music store had a broken drum on sale for a dollar.','I thought, well, you can’t beat that.'],
 ['You know what I loved about that book you lent me?','All the cymbalism.']
]
export function joke(i){
 const [setup,punchline]=jokes[i%jokes.length]
 return [{who:'donnie',text:setup,cats:true},{who:'donnie',text:punchline,score:rimshot,cats:true,next:'Oh, Dad.'}]
}
export const due=s=>!s.donnieArrival
export function curtain(s,watched){
 s.donnieArrival=true
 if(watched&&!s.met.includes('donnie'))s.met.push('donnie')
}
