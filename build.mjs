import {setTimeout as delay} from 'node:timers/promises'
import {execFileSync} from 'node:child_process'
import {subscribers} from './hosted.mjs'
import {mkdirSync,readdirSync,unlinkSync,writeFileSync} from 'node:fs'
import {checkLogin,card,publicMergedPRs} from './site/model.mjs'

const login = checkLogin(process.argv[2])
const query = `query($login:String!, $cursor:String) {
  user(login:$login){
    login
    repositories(first:1,privacy:PUBLIC,isFork:false,ownerAffiliations:OWNER,orderBy:{field:STARGAZERS,direction:DESC}){
      nodes{stargazerCount}
    }
    repositoryDiscussionComments(first:100,after:$cursor,onlyAnswers:true){
      nodes{discussion{repository{visibility}}}
      pageInfo{hasNextPage endCursor}
    }
  }
}`
let nextSearch=0
async function profile(login, maxPages=Infinity) {
  let pages=0
  let cursor, data, answers = 0
  do {
    if (++pages>maxPages) throw Error('Too many pages')
    const args = ['api','graphql','-f','query='+query,'-f','login='+login]
    if (cursor) args.push('-f','cursor='+cursor)
    const result = JSON.parse(execFileSync('gh',args,{encoding:'utf8',timeout:15000}))
    if (result.errors || !result.data?.user) throw Error('Cannot read GitHub profile')
    data = result.data
    const page = data.user.repositoryDiscussionComments
    answers += page.nodes.filter(c => c.discussion.repository.visibility === 'PUBLIC').length
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null
  } while (cursor)
  // Keep public search below ten requests per minute across hosted cards.
  if(Date.now()<nextSearch) await delay(nextSearch-Date.now())
  nextSearch=Date.now()+6500
  const merged=await publicMergedPRs(data.user.login,AbortSignal.timeout(15000))
  return {login:data.user.login, updated:new Date().toISOString(),
    counts:[merged,answers,data.user.repositories.nodes[0]?.stargazerCount ?? 0]}
}
const snapshot=await profile(login)
const svg = card(snapshot)
writeFileSync('site/profile.json', JSON.stringify(snapshot)+'\n')
writeFileSync('site/card.svg',svg)
console.log(snapshot)

if(process.env.GITHUB_REPOSITORY==='kr1shhna/badgepath'){
  const reactions=JSON.parse(execFileSync('gh',['api',
    'repos/kr1shhna/badgepath/issues/1/reactions?content=%2B1&per_page=100'],{encoding:'utf8'}))
  const hosted=[]
  mkdirSync('site/cards',{recursive:true})
  // Keep repeated builds consistent with a fresh Pages checkout after opt-outs.
  for(const file of readdirSync('site/cards')){
    if(/^[a-z0-9-]+\.svg$/.test(file)) unlinkSync('site/cards/'+file)
  }
  for(const name of subscribers(reactions,login)){
    try {
      const data=await profile(name,5)
      if(data.login.toLowerCase()!==name) continue
      writeFileSync('site/cards/'+name+'.svg',card(data))
      hosted.push(data)
    } catch(error) { console.warn('Skipping',name,error.message.split('\n')[0]) }
  }
  writeFileSync('site/hosted.json',JSON.stringify(hosted))
}
