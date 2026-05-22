import http from './http'

export function listPosts(params: { page?: number; size?: number; city?: string; tag?: string }) {
  return http.get('/post', { params })
}

export function getPost(id: number) {
  return http.get(`/post/${id}`)
}

export function createPost(payload: { title: string; content: string; images?: string; tags?: string; city?: string }) {
  return http.post('/post/create', payload)
}