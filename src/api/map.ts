import http from './http'

export function getNearby(params: { lat: number; lng: number; radius?: number; type?: 'HOTEL'|'SCENIC'|'ALL' }) {
  return http.get('/map/nearby', { params })
}