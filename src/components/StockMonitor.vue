<template>
  <div class="stock-monitor" v-if="stockUpdates.length > 0">
    <div class="monitor-header">
      <el-icon><Bell /></el-icon>
      <span>实时库存变动</span>
      <el-badge :value="stockUpdates.length" type="danger" />
    </div>
    <div class="monitor-list">
      <transition-group name="stock-list">
        <div 
          v-for="item in stockUpdates" 
          :key="item.id"
          class="stock-item"
          :class="{ 'increase': item.diff > 0, 'decrease': item.diff < 0 }"
        >
          <div class="stock-info">
            <span class="room-name">{{ item.roomType }}</span>
            <span class="stock-date">{{ item.date }}</span>
          </div>
          <div class="stock-change">
            <span class="old-stock">{{ item.oldStock }}</span>
            <el-icon><ArrowRight /></el-icon>
            <span class="new-stock" :class="item.diff > 0 ? 'up' : 'down'">
              {{ item.newStock }}
            </span>
          </div>
          <div class="stock-time">{{ formatTime(item.time) }}</div>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Bell, ArrowRight } from '@element-plus/icons-vue'

interface StockUpdate {
  id: string
  roomId: number
  roomType: string
  date: string
  oldStock: number
  newStock: number
  diff: number
  time: number
}

const stockUpdates = ref<StockUpdate[]>([])

// 添加库存更新记录
export function addStockUpdate(update: StockUpdate) {
  update.id = Date.now().toString()
  update.time = Date.now()
  stockUpdates.value.unshift(update)
  
  // 只保留最近10条
  if (stockUpdates.value.length > 10) {
    stockUpdates.value = stockUpdates.value.slice(0, 10)
  }
  
  // 5秒后自动移除
  setTimeout(() => {
    const index = stockUpdates.value.findIndex(u => u.id === update.id)
    if (index > -1) {
      stockUpdates.value.splice(index, 1)
    }
  }, 5000)
}

function formatTime(timestamp: number) {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
</script>

<style scoped>
.stock-monitor {
  position: fixed;
  top: 80px;
  right: 20px;
  width: 320px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 999;
}

.monitor-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
  font-weight: bold;
}

.monitor-list {
  max-height: 400px;
  overflow-y: auto;
  padding: 8px;
}

.stock-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 6px;
  background: #f5f7fa;
  border-left: 4px solid #909399;
  transition: all 0.3s ease;
}

.stock-item.increase {
  border-left-color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
}

.stock-item.decrease {
  border-left-color: #f56c6c;
  background: rgba(245, 108, 108, 0.1);
}

.stock-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.room-name {
  font-weight: bold;
  color: #303133;
}

.stock-date {
  color: #909399;
  font-size: 12px;
}

.stock-change {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 16px;
}

.old-stock {
  color: #909399;
  text-decoration: line-through;
}

.new-stock {
  font-weight: bold;
  font-size: 18px;
}

.new-stock.up {
  color: #67c23a;
}

.new-stock.down {
  color: #f56c6c;
}

.stock-time {
  text-align: right;
  font-size: 11px;
  color: #c0c4cc;
}

/* 列表动画 */
.stock-list-enter-active,
.stock-list-leave-active {
  transition: all 0.5s ease;
}

.stock-list-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.stock-list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
</style>
