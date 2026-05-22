import http from './http'

export interface Passenger {
  id: number
  userId: number
  name: string
  idCard: string
  type: string
  phone: string
  isDefault: boolean
  isVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface PassengerRequest {
  name: string
  idCard: string
  type: string
  phone?: string
  isDefault?: boolean
}

export function getPassengers() {
  return http.get('/passenger')
}

export function addPassenger(data: PassengerRequest) {
  return http.post('/passenger', data)
}

export function updatePassenger(id: number, data: PassengerRequest) {
  return http.put(`/passenger/${id}`, data)
}

export function deletePassenger(id: number) {
  return http.delete(`/passenger/${id}`)
}

export function setDefaultPassenger(id: number) {
  return http.post(`/passenger/${id}/default`)
}
