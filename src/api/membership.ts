import http from './http'

export function listLevels() {
  return http.get('/membership/levels')
}

export function getMyMembership() {
  return http.get('/membership/me')
}