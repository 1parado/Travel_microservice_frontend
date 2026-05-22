import http from './http'

export function createFlightOrder(flightId: number, passengerIds?: number[]) {
  return http.post('/order/create', { type: 'FLIGHT', flightId, passengerIds })
}

export function createHotelOrder(roomId: number, nights: number, checkInDate?: string) {
  return http.post('/order/create', { type: 'HOTEL', roomId, nights, checkInDate })
}

export function createScenicOrder(ticketId: number, quantity: number) {
  return http.post('/order/create', { type: 'SCENIC', ticketId, quantity })
}

export function createCarOrder(carId: number, days: number) {
  return http.post('/order/create', { type: 'CAR', carId, days })
}

export function createRestaurantOrder(restaurantId: number, people: number) {
  return http.post('/order/create', { type: 'RESTAURANT', restaurantId, people })
}

export function payOrder(id: number) {
  return http.post(`/order/${id}/pay`)
}

export function cancelOrder(id: number, reason: string) {
  return http.post(`/order/${id}/cancel`, undefined, { params: { reason } })
}

export function refundOrder(id: number, reason: string) {
  return http.post(`/order/${id}/refund`, undefined, { params: { reason } })
}

export function confirmOrder(id: number) {
  return http.post(`/order/${id}/confirm`)
}

export function completeOrder(id: number) {
  return http.post(`/order/${id}/complete`)
}

export function listOrders(params: { type?: string; status?: string }) {
  return http.get('/order/list', { params })
}
