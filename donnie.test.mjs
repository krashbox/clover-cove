import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {neighbors,regions,path,passable} from './atlas.js'
import {arrival,encore,jokes,joke,due,curtain} from './arrival.js'
import {rock,rimshot} from './beats.js'
import {drumMotion} from './drummer.js'
import drums,{strikes} from './kit.js'
import {makeCats} from './roadies.js'

async function readActor(name){
 const asset=await fs.readFile(new URL('./dist/'+name+'.glb',import.meta.url))
 return (await new GLTFLoader().parseAsync(Uint8Array.from(asset).buffer,'')).scene
}

test('An old save gets the introduction once, including when skipped',()=>{
 for(const home of [true,false])for(const finished of [true,false]){
  const prior={stage:10,stars:18,home,room:{chair:[0,2,0]},lastArea:'beach',log:[{title:'Book 70'}],secrets:['hide:beach:0'],met:['mom']}
  const save=structuredClone(prior)
  assert.ok(due(save))
  curtain(save,finished)
  assert.equal(due(JSON.parse(JSON.stringify(save))),false)
  assert.deepEqual(save,{...prior,donnieArrival:true,met:finished?['mom','donnie']:['mom']})
  curtain(save,true);curtain(save,true)
  assert.deepEqual(save.met,['mom','donnie'])
 }
})
test('Every district has a route to both sides of Donnie',()=>{
 const [x,z]=neighbors.donnie
 for(const r of Object.values(regions))for(const side of [-1,1]){
  const dest=[x+side*1.46,z+.24]
  assert.ok(passable(...dest))
  assert.deepEqual(path(r.x,r.z+1.32,...dest).at(-1),dest)
 }
})
test('Each solo and dad joke has an end and a playable score',()=>{
 assert.equal(arrival.filter(s=>s.kind==='entrance').length,1)
 assert.ok(arrival[0].text.includes('late'))
 assert.ok(!encore.some(s=>s.kind==='entrance'))
 for(const script of [arrival,encore,...jokes.map((_,i)=>joke(i))]){
  for(const line of script){
   if(line.kind!=='solo')assert.ok(line.text)
   if(line.score)assert.ok(line.score.at(-1)[0]<line.score.duration)
  }
  assert.ok(script.at(-1).text)
 }
})
test('The stick tips reach each drum, with neither hand detached',async()=>{
 const model=await readActor('donnie'),count=model.children.length
 const play=drumMotion(model,drums(new T.Group()))
 const [left,right]=model.children.slice(count)
 const targets={...strikes,rim:[.42,.70,.46]}
 for(const score of [rock,rimshot]){
  for(const [at,key,,hand] of score){
   if(!hand)continue
   play(at,score,false)
   model.updateMatrixWorld()
   const baton=hand==='L'?left:right
   const tip=baton.localToWorld(new T.Vector3(0,.54,0))
   const grip=model.getObjectByName('arm'+hand).localToWorld(new T.Vector3(hand==='L'?.170:-.170,-.313,.069))
   assert.ok(tip.distanceTo(new T.Vector3(...targets[key]))<.032,key+' '+at+' misses')
   assert.ok(grip.distanceTo(baton.getWorldPosition(new T.Vector3()))<.002)
  }
 }
})
test('Roadies never recolor Porter or each other',async()=>{
 const porter=await readActor('porter')
 const tint=p=>p.getObjectByName('head').geometry.attributes.color.array
 const before=tint(porter).slice(),cats=makeCats(porter)
 assert.deepEqual(tint(porter),before)
 assert.ok(cats.length>=2)
 for(const cat of cats)assert.notDeepEqual(tint(cat),before)
 assert.notDeepEqual(tint(cats[0]),tint(cats[1]))
})
