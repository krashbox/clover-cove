// Run with node --test island.test.mjs. These tests need no browser or real save.
import test from 'node:test'
import assert from 'node:assert/strict'
import {all,zones,links,passable,ground,path,neighbors,waypoints,caches,extraSupplies,regions,beachProps,overland,district} from './atlas.js'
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
const beach=regions.beach
const shore=(u,w)=>[beach.x+u,beach.z+w]
test('Fort Walton Beach has deep sand, a smooth ramp and a walkable fishing platform',()=>{
 assert.equal(beach.name,'Fort Walton Beach')
 for(const side of [-1,1]){
  for(const u of [2.11,6,13.45]){
   const sand=shore(side*u,12.72)
   assert.ok(passable(...sand))
   assert.equal(ground(...sand),beach.h)
   assert.equal(overland(...sand),beach)
   assert.ok(!passable(...shore(side*u,12.8)))
  }
  for(const w of [10.3,11.7,12.55,16,23.8]){
   assert.ok(!passable(...shore(side*1.12,w)))
   assert.ok(!passable(...shore(side*1.63,w)))
  }
  assert.ok(!passable(...shore(side*3.04,25)))
  for(const w of [23.9,25,27]){
   const tip=shore(side*3.03,w)
   assert.ok(passable(...tip))
   assert.equal(district(...tip),beach)
   assert.equal(overland(...tip),beach)
   assert.ok(Math.abs(ground(...tip)-(beach.h+.94))<1e-9)
  }
 }
 for(const u of [-1.11,0,1.11]){
  for(let i=100;i<=270;i++){
   const w=i/10,pt=shore(u,w)
   assert.ok(passable(...pt))
   const height=w<10.1 ? 0 : w>=14.9 ? .94 : .03+.91*(w-10.1)/4.8
   assert.ok(Math.abs(ground(...pt)-(beach.h+height))<1e-9)
  }
  assert.ok(!passable(...shore(u,27.01)))
 }
})
test('Taps steer around beach props and approach the pier only from its entrance',()=>{
 for(const [,x,z,r] of beachProps){
  const prop=shore(x,z),start=shore(x,z-r-.45),goal=shore(x,z+r+.45)
  assert.ok(!passable(...prop))
  assert.ok(!passable(...shore(x,z+r-.01)))
  assert.ok(passable(...shore(x,z+r+.01)))
  const edge=path(...start,...prop).at(-1)
  assert.ok(passable(...edge))
  assert.ok(Math.hypot(edge[0]-prop[0],edge[1]-prop[1])<=r+.15)
  const route=path(...start,...goal)
  assert.ok(route.length>1)
  assert.deepEqual(route.at(-1),goal)
 }
 for(const side of [-1,1]){
  const goal=shore(0,12.4),route=path(...shore(3*side,12.4),...goal)
  assert.deepEqual(route.at(-1),goal)
  assert.ok(route.some(([,z])=>z<beach.z+10.1))
 }
})
test('From every area and bridge, taps route around villagers and stay on land',()=>{
 const cast=Object.entries(neighbors).filter(([name])=>name!=='sarah').map(([,pos])=>pos)
 const coast=[shore(-12,12.5),shore(12,12.5),shore(-3,26.9),shore(3,26.9)]
 const starts=[...all.map(r=>[r.x,r.z+1.32]),...links.map(b=>[b.x,b.z]),...coast]
 for(const [sx,sz] of starts){
  const ends=[...coast,...waypoints.map(p=>[p.x,p.z+1.99]),...caches.map(c=>[c.x,c.z]),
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
