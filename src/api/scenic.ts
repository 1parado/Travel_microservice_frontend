import http from './http'

export function listScenic(params: { city?: string; page?: number; size?: number }) {
  return http.get('/scenic', { params })
}

export function listTickets(id: number) {
  return http.get(`/scenic/${id}/tickets`)
}

