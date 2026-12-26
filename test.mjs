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
test('daily SVG reports next tier even at a threshold',()=>{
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
