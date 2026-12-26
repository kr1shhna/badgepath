import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {checkLogin,card} from './site/model.mjs'

const login = checkLogin(process.argv[2])
const query = `query($login:String!, $filter:String!, $cursor:String) {
  search(query:$filter,type:ISSUE){issueCount}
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
let cursor, data, answers = 0
do {
  const args = ['api','graphql','-f','query='+query,'-f','login='+login,
    '-f',`filter=author:${login} is:pr is:merged is:public`]
  if (cursor) args.push('-f','cursor='+cursor)
  const result = JSON.parse(execFileSync('gh',args,{encoding:'utf8'}))
  if (result.errors || !result.data?.user) throw Error('Cannot read GitHub profile')
  data = result.data
  const page = data.user.repositoryDiscussionComments
  answers += page.nodes.filter(c => c.discussion.repository.visibility === 'PUBLIC').length
  cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null
} while (cursor)
const snapshot = {login:data.user.login, updated:new Date().toISOString(),
  counts:[data.search.issueCount,answers,data.user.repositories.nodes[0]?.stargazerCount ?? 0]}
const svg = card(snapshot)
writeFileSync('site/profile.json', JSON.stringify(snapshot)+'\n')
writeFileSync('site/card.svg',svg)
console.log(snapshot)
