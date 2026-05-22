import http from './http'

export function toggleFavorite(type: 'FLIGHT'|'HOTEL'|'SCENIC'|'CAR'|'RESTAURANT', targetId: number) {
  return http.post('/favorite/toggle', undefined, { params: { type, targetId } })
}

export function listFavorites(params?: { type?: 'FLIGHT'|'HOTEL'|'SCENIC'|'CAR'|'RESTAURANT' }) {
  return http.get('/favorite', { params })
}