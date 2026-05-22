import http from './http'

export function listRestaurants(params: { city?: string; page?: number; size?: number }) {
  return http.get('/restaurant/list', { params })
}

export function getRestaurant(id: number) {
  return http.get(`/restaurant/${id}`)
}
