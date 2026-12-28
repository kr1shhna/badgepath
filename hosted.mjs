import {checkLogin} from './site/model.mjs'

export function subscribers(reactions,owner) {
  const names=new Set()
  for(const {content,user} of reactions){
    if(content!=='+1'||user?.type!=='User') continue
    const name=user.login.toLowerCase()
    try { checkLogin(name) } catch { continue }
    if(name!==owner.toLowerCase()) names.add(name)
    if(names.size===25) break
  }
  return [...names]
}
