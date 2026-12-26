import {card,checkLogin,tracks,progress} from './model.mjs'
const $ = selector => document.querySelector(selector)
const repo = 'https://github.com/kr1shhna/badgepath'
import {sprite} from './pixels.mjs'
$('#preview').onclick=()=>$('dialog').showModal()
let home, markdown, current, url
function render(data) {
  const {login,counts}=data
  const svg=card(data)
  $('#avatar').src='https://github.com/'+login+'.png?size=80'
  $('#account').textContent='@'+login+' ↗'
  $('#account').href='https://github.com/'+login+'?tab=achievements'
  $('#stamp').textContent='Public estimates · '+new Date(data.updated).toLocaleString()
  $('#tracks').innerHTML=tracks.map(([name,label,goals,color],i)=>{
    const n=counts[i], p=n===null?null:progress(n,goals)
    const levels=['Base','Bronze','Silver','Gold']
    const tag = !p ? 'No data' : p.tier ? levels[p.tier-1] + (p.tier>1?' ×'+p.tier:'') : 'Locked'
    return `<article style="--c:${color}">
      <div class="art">
        <em>${tag}</em>
        <svg viewBox="0 0 24 24" aria-hidden="true">${sprite(i)}</svg>
      </div>
      <div class="info">
        <h2>${name}</h2><p>${label}</p>
        <div class="row"><b>${p?n:'—'} <span>${p?'/ '+p.target:''}</span></b>
        <small>${p?(p.remaining?levels[p.tier]+' next':'Max tier'):'GraphQL only'}</small></div>
        <div class="track"><div style="width:${p?.percent??0}%"></div></div>
        <details><summary>${p?(p.remaining?p.remaining+' to go':'All tiers reached'):'How to track answers'}</summary>
        ${!p?'<p>Use <a href="'+repo+'#publish-your-own-card">your own dashboard</a> for accepted answers.</p>':''}
        ${goals.map((goal,j)=>`<div class="row"><span>${levels[j]}</span><span>${p && n>=goal?'✓ ':''}${goal}</span></div>`).join('')}
        </details>
      </div>
    </article>`
  }).join('')
  if(url) URL.revokeObjectURL(url)
  url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
  $('#download').href=url
  $('#example').src=url
  const hosted=data===home
  const src=hosted?new URL('card.svg',location.href).href:'./badgepath.svg'
  markdown=`[![GitHub progress for @${login}](${src})](${repo})`
  $('#hint').textContent=hosted?'The hosted card refreshes daily. Paste the Markdown into your README.':'Save the SVG beside your README as badgepath.svg, then paste the Markdown.'
  $('textarea').hidden=true
  $('#copy').textContent='Copy Markdown'
  $('section').hidden=false
  $('#status').textContent=''
}
async function api(path,signal){
  const res=await fetch('https://api.github.com/'+path,{signal})
  if(!res.ok) throw Error(res.status===404?'User not found.':'GitHub is unavailable or rate limited. Try again later.')
  const body=await res.json()
  if(body.incomplete_results) throw Error('GitHub returned partial results. Try again.')
  return body
}
async function lookup(value){
  current?.abort()
  current=new AbortController()
  const {signal}=current
  $('section').hidden=true
  $('#status').textContent='Checking GitHub…'
  try{
    const login=checkLogin(value.trim().replace(/^@/,''))
    if(login.toLowerCase()===home?.login.toLowerCase()) return render(home)
    const user=await api('users/'+login,signal)
    if(user.type!=='User') throw Error('Enter a personal GitHub account.')
    const [prs,repos]=await Promise.all([
      api('search/issues?per_page=1&q='+encodeURIComponent('is:pr is:merged is:public author:'+login),signal),
      api('search/repositories?per_page=1&sort=stars&order=desc&q='+encodeURIComponent('user:'+login+' fork:false'),signal)
    ])
    if(!signal.aborted) render({login:user.login,updated:Date.now(),counts:[prs.total_count,null,repos.items[0]?.stargazers_count??0]})
  }catch(error){if(!signal.aborted) $('#status').textContent=error.message}
}
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(markdown);$('#copy').textContent='Copied ✓'}
  catch{$('textarea').hidden=false;$('textarea').value=markdown;$('textarea').select()}
}
$('form').onsubmit=e=>{e.preventDefault();lookup($('#login').value)}
try{
  home=await (await fetch('profile.json')).json()
  if(!current){$('#login').value=home.login;render(home)}
}catch{if(!current) $('#status').textContent='Snapshot unavailable. Enter a username to look it up.'}
