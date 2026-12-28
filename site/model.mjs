import {sprite} from './pixels.mjs'
export const tracks = [
  ['Pull Shark', 'Merged pull requests', [2,16,128,1024], '#76cfff'],
  ['Galaxy Brain', 'Accepted answers', [2,8,16,32], '#c5a6ff'],
  ['Starstruck', 'Stars on one repository', [16,128,512,4096], '#ffd178']
]

export function checkLogin(login) {
  if (typeof login !== 'string' || !/^[a-z0-9](?:-?[a-z0-9]){0,38}$/i.test(login) || login.length > 39)
    throw Error('Enter a valid GitHub username.')
  return login
}

export function progress(count, goals) {
  if (!Number.isSafeInteger(count) || count < 0) throw Error('Missing or invalid GitHub count')
  const tier = goals.filter(n => count >= n).length
  const target = goals[tier] ?? goals.at(-1)
  return {tier, target, remaining: Math.max(0,target-count), percent: Math.min(100,100*count/target)}
}

export function card({login, counts}) {
  checkLogin(login)
  const rows = tracks.map(([name,label,goals,color], i) => {
    const n = counts[i]
    const p = n === null ? null : progress(n,goals)
    return `<g transform="translate(76 ${92+i*52})">
      <g transform="translate(-54 -20) scale(1.75)">${sprite(i)}</g>
      <text fill="${color}" font-weight="bold">${name}</text>
      <text x="456" text-anchor="end">${p ? n+' / '+p.target : 'Unavailable'}</text>
      <rect y="11" width="456" height="6" rx="3" fill="#2c3035"/>
      <rect y="11" width="${p ? 4.56*p.percent : 0}" height="6" rx="3" fill="${color}"/>
    </g>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 558 246" width="558" height="246" fill="#f5f6ff" font-family="monospace" font-size="15">
  <title>Badgepath estimates for @${login}</title>
  <rect width="558" height="246" rx="18" fill="#101215"/>
  <text x="26" y="40" fill="#c0fc68" font-size="20" font-weight="bold">Badgepath</text>
  <text x="532" y="40" text-anchor="end" font-size="13" fill="#b6bbcf">@${login}</text>
  <path d="M26 59H532" stroke="#2c3035"/>
  ${rows.join('\n')}
  </svg>`
}

export function shareLinks(base, login) {
  const page = new URL(base)
  page.search = ''
  page.hash = ''
  page.searchParams.set('user', checkLogin(login))
  const x = new URL('https://twitter.com/intent/tweet')
  x.searchParams.set('text', 'GitHub achievement progress for @' + login + ' on Badgepath')
  x.searchParams.set('url', page.href)
  const linkedin = new URL('https://www.linkedin.com/sharing/share-offsite/')
  linkedin.searchParams.set('url', page.href)
  return {profile:page.href, x:x.href, linkedin:linkedin.href}
}

// Repository-scoped Actions tokens can hide PRs merged in other repositories.
export async function publicMergedPRs(login, signal, request=fetch) {
  const query=encodeURIComponent('is:pr is:merged is:public author:'+checkLogin(login))
  const response=await request('https://api.github.com/search/issues?per_page=1&q='+query,{signal})
  if(!response.ok) throw Error('GitHub search is unavailable or rate limited. Try again later.')
  const {total_count,incomplete_results}=await response.json()
  if(incomplete_results!==false || !Number.isSafeInteger(total_count) || total_count<0)
    throw Error('GitHub returned incomplete search results. Try again.')
  return total_count
}
