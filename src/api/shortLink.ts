import http from './http'

export function generateShortLink(url: string) {
  return http.post('/short-link/generate', { url })
}

export function resolveShortLink(code: string) {
  return http.get(`/short-link/resolve/${code}`)
}
