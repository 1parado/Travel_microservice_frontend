<template>
  <el-container class="layout">
    <AppTopNav />
    <el-main class="main">
      <router-view />
    </el-main>
    <AIAssistantWidget />
  </el-container>
</template>

<script setup lang="ts">
import { onMounted, watch, onUnmounted, h } from 'vue'
import { ElButton, ElNotification } from 'element-plus'
import { useRouter } from 'vue-router'
import AppTopNav from './components/AppTopNav.vue'
import AIAssistantWidget from './components/AIAssistantWidget.vue'
import { useAuthStore } from './store/auth'
import { useNotificationStore } from './store/notification'

const auth = useAuthStore()
const notificationStore = useNotificationStore()
const router = useRouter()
let ws: WebSocket | null = null

function connectWs() {
  if (!auth.user?.id) return
  if (ws) return

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const tokenParam = auth.token ? `?token=${auth.token}` : ''
  ws = new WebSocket(`${protocol}//${window.location.hostname}:8080/ws/user/${auth.user.id}${tokenParam}`)

  ws.onopen = () => {
    console.log('WebSocket connected')
  }

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data)

      notificationStore.addNotification({
        id: data.id,
        title: data.title,
        content: data.content,
        type: data.type,
        payload: JSON.stringify(data),
        isRead: false,
        createdAt: data.createdAt,
        ...data
      })

      if (data.type === 'GROUP_BUY_SUCCESS') {
        ElNotification({
          title: '🎉 拼团成功！',
          message: h('div', [
            h('p', { style: 'margin-bottom: 8px' }, data.content),
            h(ElButton, {
              type: 'primary',
              size: 'small',
              onClick: () => router.push(`/group-buy/${data.groupBuyId}`)
            }, () => '立即支付')
          ]),
          type: 'success',
          duration: 0,
          position: 'top-right'
        })
      } else {
        ElNotification({
          title: data.title,
          message: data.content,
          type: 'success'
        })
      }
    } catch (error) {
      console.error('WS parse error', error)
    }
  }

  ws.onclose = () => {
    ws = null
    console.log('WebSocket closed, reconnecting in 5s...')
    setTimeout(() => {
      if (auth.user?.id) {
        connectWs()
      }
    }, 5000)
  }
}

function disconnectWs() {
  if (ws) {
    ws.close()
    ws = null
  }
}

watch(() => auth.user, (newVal) => {
  if (newVal) {
    connectWs()
  } else {
    disconnectWs()
  }
})

onMounted(() => {
  if (auth.user) connectWs()
})

onUnmounted(() => {
  disconnectWs()
})
</script>

<style scoped>
.layout {
  min-height: 100vh;
  background: #f4f8ff;
  display: flex;
  flex-direction: column;
}

.main {
  flex: 1;
  width: 100%;
  padding: 0;
  box-sizing: border-box;
}
</style>
