import {card,checkLogin,tracks,progress} from './model.mjs'
const $ = selector => document.querySelector(selector)
const repo = 'https://github.com/kr1shhna/badgepath'
const paths = [
  'M7 9v14M25 23V12q0-5-5-5h-4m4-4-4 4 4 4 M10 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M10 26a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M28 26a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  'M16 7C16 1 7 2 8 9C2 9 2 17 5 18C1 24 9 30 12 27Q16 29 16 24V7C16 1 25 2 24 9C30 9 30 17 27 18C31 24 23 30 20 27Q16 29 16 24 M8 9q0 4 3 4M24 9q0 4-3 4M5 18q5-1 5 4M27 18q-5-1-5 4',
  'M16 2l4.5 9 10 1.5-7.2 7 1.7 10-9-4.8-9 4.8 1.7-10-7.2-7 10-1.5Z'
]
let home, markdown, current, url
function render(data) {
  const {login,counts}=data
  const svg=card(data)
  $('#account').textContent='@'+login+' ↗'
  $('#account').href='https://github.com/'+login+'?tab=achievements'
  $('#stamp').textContent='Public estimates · '+new Date(data.updated).toLocaleString()
  $('#tracks').innerHTML=tracks.map(([name,label,goals,color],i)=>{
    const n=counts[i], p=n===null?null:progress(n,goals)
    return `<article style="--c:${color}"><div class="row">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="${paths[i]}"/></svg>
      <em>${p?['NEXT · BASE','NEXT · ×2','NEXT · ×3','NEXT · ×4','MAX'][p.tier]:'GRAPHQL'}</em></div>
      <h2>${name}</h2><p>${label}</p>
      <div class="count">${p?n+' / '+p.target:'—'}</div>
      <div class="track"><div style="width:${p?.percent??0}%"></div></div>
      <p>${p?(p.remaining?p.remaining+' to next tier':'Highest tier reached'):'Available on your own dashboard'}</p></article>`
  }).join('')
  if(url) URL.revokeObjectURL(url)
  url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
  $('#download').href=url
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
