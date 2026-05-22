<template>
  <header class="topnav">
    <div class="nav-wrap">
      <router-link class="brand" to="/flight" aria-label="智旅云首页">
        <span class="brand-mark">
          <el-icon><Promotion /></el-icon>
        </span>
        <span>智旅云</span>
      </router-link>

      <nav class="nav" aria-label="主导航">
        <router-link v-for="item in navItems" :key="item.to" :to="item.to">
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="nav-actions">
        <el-popover v-if="isAuthenticated" placement="bottom-end" :width="320" trigger="click">
          <template #reference>
            <button class="icon-button" type="button" aria-label="查看通知">
              <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="badge">
                <el-icon><Bell /></el-icon>
              </el-badge>
            </button>
          </template>
          <div class="notification-list">
            <div v-if="notifications.length === 0" class="notification-empty">暂无消息</div>
            <div v-else class="list-content">
              <div
                v-for="item in notifications"
                :key="item.id"
                class="msg-item"
                :class="{ unread: !item.isRead, highlight: item.type === 'GROUP_BUY_SUCCESS' }"
                @click="readMsg(item)"
              >
                <div class="msg-title">
                  {{ item.title }}
                  <span v-if="!item.isRead" class="dot"></span>
                </div>
                <div class="msg-content">{{ item.content }}</div>
                <div v-if="item.type === 'GROUP_BUY_SUCCESS'" class="msg-action">
                  <el-button type="primary" size="small" @click.stop="handleAction(item)">立即支付</el-button>
                </div>
                <div class="msg-time">{{ new Date(item.createdAt).toLocaleString() }}</div>
              </div>
            </div>
          </div>
        </el-popover>

        <router-link v-if="!isAuthenticated" class="login-link" to="/login">登录</router-link>
        <el-dropdown v-else @command="handleCommand">
          <span class="user-info el-dropdown-link">
            <span class="avatar-dot"></span>
            {{ currentUser?.username }}
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import {
  ArrowDown,
  Bell,
  Bowl,
  Calendar,
  Guide,
  Headset,
  House,
  MapLocation,
  OfficeBuilding,
  Promotion,
  ShoppingCart,
  Star,
  Suitcase,
  User
} from '@element-plus/icons-vue'
import { useAuthStore } from '../store/auth'
import { useNotificationStore } from '../store/notification'

const navItems = [
  { to: '/flight', label: '航班', icon: Promotion },
  { to: '/hotel', label: '酒店', icon: OfficeBuilding },
  { to: '/scenic', label: '景区', icon: Guide },
  { to: '/car', label: '用车', icon: Suitcase },
  { to: '/restaurant', label: '餐厅', icon: Bowl },
  { to: '/community', label: '社区', icon: House },
  { to: '/membership', label: '会员', icon: Star },
  { to: '/assistant', label: '客服', icon: Headset },
  { to: '/cart', label: '购物车', icon: ShoppingCart },
  { to: '/order', label: '订单', icon: Calendar },
  { to: '/passenger', label: '常用乘客', icon: User },
  { to: '/map', label: '地图', icon: MapLocation }
]

const auth = useAuthStore()
const notificationStore = useNotificationStore()
const { isAuthenticated, currentUser } = storeToRefs(auth)
const { unreadCount, notifications } = storeToRefs(notificationStore)
const router = useRouter()

async function readMsg(item: any) {
  if (!item.isRead) {
    await notificationStore.markRead(item.id)
  }
}

function handleAction(item: any) {
  readMsg(item)
  if (item.type === 'GROUP_BUY_SUCCESS') {
    let groupBuyId = item.groupBuyId
    if (!groupBuyId && item.payload) {
      try {
        const payload = typeof item.payload === 'string' ? JSON.parse(item.payload) : item.payload
        groupBuyId = payload.groupBuyId
      } catch (error) {
        console.error('Parse notification payload failed', error)
      }
    }

    if (groupBuyId) {
      router.push(`/group-buy/${groupBuyId}`)
    }
  }
}

watch(isAuthenticated, (val) => {
  if (val) notificationStore.fetchAll()
  else notificationStore.$reset()
})

onMounted(() => {
  if (isAuthenticated.value) notificationStore.fetchAll()
})

function handleCommand(command: string) {
  if (command === 'logout') {
    auth.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.topnav {
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 1px solid rgba(226, 232, 240, 0.74);
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 10px 30px rgba(86, 116, 154, 0.08);
  backdrop-filter: blur(18px) saturate(150%);
}

.nav-wrap {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 18px;
  height: 58px;
  padding: 0 18px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: #1b2a42;
  font-size: 18px;
  font-weight: 900;
  text-decoration: none;
  white-space: nowrap;
}

.brand-mark {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(135deg, #1976ff, #22b9ff);
  box-shadow: 0 8px 18px rgba(33, 130, 255, 0.25);
}

.nav {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.nav::-webkit-scrollbar {
  display: none;
}

.nav a {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 14px;
  color: #4a5568;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}

.nav a:hover {
  color: #1677ff;
  background: rgba(235, 244, 255, 0.8);
}

.nav a.router-link-active {
  color: #1479ff;
  background: #edf6ff;
  box-shadow: 0 8px 20px rgba(71, 143, 230, 0.13);
}

.nav-actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.icon-button,
.login-link,
.user-info {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.84);
  box-shadow: 0 8px 18px rgba(84, 112, 151, 0.08);
}

.icon-button {
  width: 38px;
  border: 0;
  color: #4a5568;
  cursor: pointer;
}

.login-link,
.user-info {
  gap: 7px;
  padding: 0 12px;
  color: #2d3748;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.avatar-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fff, #8bc4ff 42%, #328bff 100%);
}

.notification-list {
  max-height: 420px;
  overflow-y: auto;
}

.notification-empty {
  padding: 28px 12px;
  color: #94a3b8;
  text-align: center;
}

.msg-item {
  padding: 13px 12px;
  border-bottom: 1px solid #eef2f7;
  border-radius: 12px;
  cursor: pointer;
}

.msg-item:hover {
  background: #f8fbff;
}

.msg-item.unread {
  background: #eef7ff;
}

.msg-item.highlight {
  border-left: 3px solid #35c46f;
}

.msg-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 5px;
  color: #1f2a3d;
  font-size: 14px;
  font-weight: 800;
}

.msg-content {
  color: #607089;
  font-size: 13px;
  line-height: 1.45;
}

.msg-action {
  margin-top: 9px;
}

.msg-time {
  margin-top: 8px;
  color: #9aa7ba;
  font-size: 12px;
  text-align: right;
}

.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff5d5d;
}

@media (max-width: 960px) {
  .nav-wrap {
    grid-template-columns: auto 1fr;
    height: auto;
    min-height: 58px;
    padding: 10px 14px;
  }

  .nav {
    order: 3;
    grid-column: 1 / -1;
    padding-bottom: 2px;
  }

  .nav-actions {
    justify-self: end;
  }
}
</style>
