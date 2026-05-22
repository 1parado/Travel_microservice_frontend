import http from './http'

export function createPayment(orderIds: number[], method: 'ALIPAY'|'WECHAT'|'CARD'|'BALANCE') {
  return http.post('/payment/create', { orderIds, method })
}

export function getPayment(id: number) {
  return http.get(`/payment/${id}`)
}

export function listPaymentOrders(id: number) {
  return http.get(`/payment/${id}/orders`)
}

export function payPayment(id: number) {
  return http.post(`/payment/${id}/pay`)
}

export function createInstallment(id: number, terms: number, intervalDays: number) {
  return http.post(`/payment/${id}/installment`, { terms, intervalDays })
}

export function listPlanItems(planId: number) {
  return http.get(`/payment/plan/${planId}/items`)
}

export function getPaymentPlan(paymentId: number) {
  return http.get(`/payment/${paymentId}/plan`)
}

export function payPlanNext(planId: number) {
  return http.post(`/payment/plan/${planId}/pay`)
}