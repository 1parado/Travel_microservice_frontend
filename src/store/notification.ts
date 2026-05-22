import { defineStore } from 'pinia'
import { listNotifications, markAsRead } from '../api/notification'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    notifications: [] as any[]
  }),
  getters: {
    unreadCount: (state) => state.notifications.filter(n => !n.isRead).length
  },
  actions: {
    async fetchAll() {
      try {
        const res = await listNotifications()
        this.notifications = res.data.data
      } catch (e) {}
    },
    async markRead(id: number) {
      const item = this.notifications.find(n => n.id === id)
      if (item && !item.isRead) {
        await markAsRead(id)
        item.isRead = true
      }
    },
    addNotification(notification: any) {
      this.notifications.unshift(notification)
    }
  }
})
