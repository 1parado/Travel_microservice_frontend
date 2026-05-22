import http from './http'

export function listComments(params: { type: 'FLIGHT'|'HOTEL'|'SCENIC'|'CAR'|'RESTAURANT'; targetId: number; page?: number; size?: number }) {
  return http.get('/comment/list', { params })
}

export function createComment(payload: { type: 'FLIGHT'|'HOTEL'|'SCENIC'|'CAR'|'RESTAURANT'; targetId: number; rating: number; content: string }) {
  return http.post('/comment/create', payload)
}