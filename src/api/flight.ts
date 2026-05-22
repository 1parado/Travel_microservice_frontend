import http from './http'

export function listFlights(params: { from: string; to: string; date: string; page?: number; size?: number; sort?: string; order?: 'asc'|'desc' }) {
  return http.get('/flight', { params })
}

export function getFlight(id: string | number) {
  return http.get(`/flight/${id}`)
}
