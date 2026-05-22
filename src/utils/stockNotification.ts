import { ElNotification } from 'element-plus'

// WebSocket 消息处理器
export function handleStockUpdate(data: any, roomType?: string) {
  const { roomId, date, stock } = data
  
  // 判断是增加还是减少
  const isIncrease = stock > 10 // 这里需要存之前的值对比，简化处理
  
  ElNotification({
    title: '🏨 库存实时更新',
    message: `${roomType || '房间'} #${roomId} - ${date}\n最新库存: ${stock} 间`,
    type: isIncrease ? 'success' : 'warning',
    duration: 3000,
    position: 'top-right'
  })
}

// 带声音提示的版本
export function handleStockUpdateWithSound(data: any, roomType?: string) {
  const { roomId, date, stock } = data
  
  // 播放提示音
  const audio = new Audio('/notification.mp3')
  audio.play().catch(() => {}) // 忽略自动播放限制错误
  
  ElNotification({
    title: '📢 库存变动提醒',
    dangerouslyUseHTMLString: true,
    message: `
      <div style="padding: 8px 0;">
        <div style="font-size: 14px; margin-bottom: 4px;">
          <strong>${roomType || '房型'} #${roomId}</strong>
        </div>
        <div style="color: #666; font-size: 12px;">
          📅 ${date} · 🏠 剩余 ${stock} 间
        </div>
      </div>
    `,
    type: stock < 5 ? 'error' : stock < 10 ? 'warning' : 'success',
    duration: 4000,
    position: 'top-right'
  })
}
