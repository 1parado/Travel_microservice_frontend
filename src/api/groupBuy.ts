import http from './http'

export function listGroupBuyRules(type: string, targetId: number) {
  return http.get('/group-buy/rules', { params: { type, targetId } })
}

export function initiateGroupBuy(ruleId: number) {
  return http.post('/group-buy/initiate', { ruleId })
}

export function joinGroupBuy(groupBuyId: number) {
  return http.post('/group-buy/join', { groupBuyId })
}

export function getGroupBuy(id: number) {
  return http.get(`/group-buy/${id}`)
}

export function getGroupBuyRule(id: number) {
  return http.get(`/group-buy/rule/${id}`)
}

export function checkIsMember(groupBuyId: number) {
  return http.get(`/group-buy/${groupBuyId}/is-member`)
}
