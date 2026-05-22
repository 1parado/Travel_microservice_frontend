import http from './http'

export function listHotels(params: { 
  city?: string; 
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  tags?: string[];
  page?: number; 
  size?: number 
}) {
  return http.get('/hotel/search', { params })
}

export function getHotel(id: number) {
  return http.get(`/hotel/${id}`)
}

export function getHotelRooms(id: number) {
  return http.get(`/hotel/${id}/rooms`)
}

