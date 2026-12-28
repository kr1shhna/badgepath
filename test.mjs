import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tracks,progress,checkLogin,card} from './site/model.mjs'
test('exact thresholds, adjacent values and overflow',()=>{
  for(const [,,goals] of tracks) {
    goals.forEach((goal,i)=>{
      assert.equal(progress(goal-1,goals).remaining,1)
      assert.equal(progress(goal,goals).tier,i+1)
      assert.equal(progress(goal+1,goals).tier,i+1)
    })
    assert.equal(progress(9999,goals).percent,100)
    for(const n of [-1,undefined,NaN,1.1]) assert.throws(()=>progress(n,goals))
  }
})
test('login validation and unavailable count',()=>{
  for(const name of ['','a--b','a-','a/b','a'.repeat(40),'<script>']) assert.throws(()=>checkLogin(name))
  assert.match(card({login:'a-b',counts:[0,null,16]}),/Unavailable/)
})
test('hourly SVG reports next tier even at a threshold',()=>{
  const svg=card({login:'octocat',counts:[16,2,128]})
  for(const value of ['16 / 128','2 / 8','128 / 512']) assert.ok(svg.includes(value))
  assert.doesNotMatch(svg,/undefined|NaN|Infinity/)
})

test('card embeds the three pixel badges without remote assets',()=>{
  const svg=card({login:'a'.repeat(39),counts:[17,null,0]})
  assert.equal(svg.match(/shape-rendering="crispEdges"/g)?.length,3)
  assert.doesNotMatch(svg,/href=|undefined|NaN/)
  assert.match(svg,/Unavailable/)
})

import {shareLinks} from './site/model.mjs'
test('share links preserve fork paths and discard unrelated query data',()=>{
  const links=shareLinks('https://example.org/fork/?user=old&token=hidden#part','a-b')
  assert.equal(links.profile,'https://example.org/fork/?user=a-b')
  for(const dest of [links.x,links.linkedin])
    assert.equal(new URL(dest).searchParams.get('url'),links.profile)
  assert.throws(()=>shareLinks(links.profile,'a&user=b'))
})

import {subscribers} from './hosted.mjs'
test('hosting only accepts distinct personal opt-ins and bounds hourly work',()=>{
  const vote=(login,type='User',content='+1')=>({user:{login,type},content})
  assert.deepEqual(subscribers([vote('Owner'),vote('a','Bot'),vote('b','User','heart'),
    vote('../bad'),vote('Ada'),vote('ada'),vote('bob')],'owner'),['ada','bob'])
  assert.equal(subscribers(Array.from({length:30},(_,i)=>vote('u'+i)),'owner').length,25)
})
