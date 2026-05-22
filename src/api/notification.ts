import http from './http'

export function listNotifications() {
  return http.get('/notification/list')
}

export function markAsRead(id: number) {
  return http.post(`/notification/${id}/read`)
}
