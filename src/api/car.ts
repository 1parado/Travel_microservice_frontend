import http from './http'

export function listCars(params: { page?: number; size?: number }) {
  return http.get('/car', { params })
}

export function getCar(id: number) {
  return http.get(`/car/${id}`)
}

