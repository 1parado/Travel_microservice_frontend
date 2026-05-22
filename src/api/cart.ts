import http from './http'

export function addCart(type: 'FLIGHT'|'HOTEL'|'SCENIC'|'CAR'|'RESTAURANT', targetId: number, quantity?: number, payload?: any) {
  return http.post('/cart/add', undefined, { params: { type, targetId, quantity, payload: payload ? JSON.stringify(payload) : undefined } })
}

export function listCart() { return http.get('/cart') }
export function removeCart(id: number) { return http.delete(`/cart/${id}`) }
export function clearCart() { return http.post('/cart/clear') }
export function checkoutCart() { return http.post('/cart/checkout') }