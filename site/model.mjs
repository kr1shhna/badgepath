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
    return `<g transform="translate(26 ${92+i*52})">
      <text fill="${color}" font-weight="bold">${name}</text>
      <text x="506" text-anchor="end">${p ? n+' / '+p.target : 'Unavailable'}</text>
      <rect y="11" width="506" height="6" rx="3" fill="#303549"/>
      <rect y="11" width="${p ? 5.06*p.percent : 0}" height="6" rx="3" fill="${color}"/>
    </g>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 558 246" width="558" height="246" fill="#f5f6ff" font-family="monospace" font-size="15">
  <title>Badgepath estimates for @${login}</title>
  <rect width="558" height="246" rx="18" fill="#131624"/>
  <text x="26" y="40" font-size="20" font-weight="bold">Badgepath</text>
  <text x="532" y="40" text-anchor="end" font-size="13" fill="#b6bbcf">@${login}</text>
  <path d="M26 59H532" stroke="#303549"/>
  ${rows.join('\n')}
  </svg>`
}
