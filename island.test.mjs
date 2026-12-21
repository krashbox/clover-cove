// Run with node --test island.test.mjs. These tests need no browser or real save.
import test from 'node:test'
import assert from 'node:assert/strict'
import {all,zones,links,passable,ground,path,neighbors,waypoints,caches,extraSupplies} from './atlas.js'
import {rambles} from './rambles.js'
import {stories} from './stories.js'

test('Each detour has a book, two distinct finds and two clues',()=>{
 assert.equal(zones.length,6)
 assert.equal(stories.length,14+zones.length)
 assert.equal(new Set(caches.map(c=>c.id)).size,12)
 for(const [i,r] of zones.entries()){
  const a=rambles[r.id]
  assert.equal(stories[i+14].slice(4).length,3)
  assert.equal(caches.filter(c=>c.area===r.id).length,2)
  assert.equal(waypoints.filter(c=>c.area===r.id).length,3)
  assert.ok(a.left[2]&&a.right[2])
  assert.equal(a.finds.length,2)
  assert.equal(a.choices.length,a.labels.length)
  for(const digit of a.key)assert.ok(+digit<(a.type==='turn'?4:a.type==='count'?6:a.choices.length))
 }
})
test('Bridges have a walkable deck and a smooth incline in both directions',()=>{
 assert.equal(links.length,12)
 for(const e of links)for(const side of [-1.07,0,1.07]){
  let previous=e.from.h
  for(let i=-100;i<=100;i++){
   const d=(e.span/2+1)*i/100,x=e.x+(e.v?side:d),z=e.z+(e.v?d:side)
   assert.ok(passable(x,z))
   assert.ok(Math.abs(ground(x,z)-previous)<.11)
   previous=ground(x,z)
  }
  assert.equal(previous,e.to.h)
 }
})
test('From every area and bridge, taps route around villagers and stay on land',()=>{
 const cast=Object.entries(neighbors).filter(([name])=>name!=='sarah').map(([,pos])=>pos)
 const starts=[...all.map(r=>[r.x,r.z+1.32]),...links.map(b=>[b.x,b.z])]
 for(const [sx,sz] of starts){
  const ends=[...waypoints.map(p=>[p.x,p.z+1.99]),...caches.map(c=>[c.x,c.z]),
   ...extraSupplies.map(([,x,z])=>[x,z]),...cast.map(([x,z])=>[x+(sx>x?1:-1)*1.46,z+.24])]
  for(const goal of ends){
   const route=path(sx,sz,...goal)
   assert.deepEqual(route.at(-1),goal)
   let x=sx,z=sz
   for(const [a,b] of route){
    const steps=Math.ceil(Math.hypot(a-x,b-z)/.09)
    for(let i=1;i<=steps;i++){
     const u=x+(a-x)*i/steps,v=z+(b-z)*i/steps
     assert.ok(passable(u,v))
     for(const [tx,tz] of cast)assert.ok((u-tx)**2+(v-tz)**2>.96**2-1e-6)
    }
    x=a;z=b
   }
  }
 }
})
