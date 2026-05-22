<template>
  <el-card class="panel" v-if="hotel">
    <div class="title">{{ hotel.name }}</div>
    <div class="sub">{{ hotel.city }} · ⭐{{ hotel.star }}</div>
    <div class="desc">{{ hotel.address }}</div>
    <div style="margin-top: 12px">
      <el-button type="success" size="small" @click="shareHotel">分享酒店</el-button>
    </div>
  </el-card>

  <!-- Group Buy Section -->
  <el-card class="panel" v-if="groupBuyRules.length > 0">
    <div class="section">优惠拼团</div>
    <div v-for="rule in groupBuyRules" :key="rule.id" class="group-buy-item">
      <div class="gb-info">
        <span class="gb-tag">{{ rule.requiredSize }}人团</span>
        <span class="gb-desc">{{ rule.description }}</span>
        <span class="gb-discount">{{ (rule.discountRate * 10).toFixed(1) }}折</span>
      </div>
      <el-button type="primary" size="small" @click="startGroupBuy(rule)">发起拼团</el-button>
    </div>
  </el-card>

  <el-card class="panel">
    <div class="section">房型</div>
    <el-table :data="rooms" stripe>
      <el-table-column prop="roomType" label="房型" />
      <el-table-column prop="price" label="价格" />
      <el-table-column label="库存" width="120">
        <template #default="s">
          <div class="stock-cell" :class="{ 'stock-low': s.row.stock < 5, 'stock-update': s.row.lastUpdate }">
            <span class="stock-number">{{ s.row.stock }}</span>
            <span class="stock-label">间</span>
            <el-tag v-if="s.row.stock < 5" type="danger" size="small" effect="dark" class="stock-tag">紧张</el-tag>
            <el-tag v-else-if="s.row.stock < 10" type="warning" size="small" class="stock-tag">少量</el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="s">
          <el-button type="primary" plain @click="openDialog(s.row)">预订</el-button>
          <el-button style="margin-left:8px" @click="addFavRoom(s.row)">收藏</el-button>
          <el-button style="margin-left:8px" @click="addCartRoom(s.row)">加入购物车</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <el-dialog v-model="dialog.visible" title="预订房型" width="420px" :close-on-click-modal="false">
    <el-form :model="dialog.form" label-width="90px">
      <el-form-item label="房型">
        <el-input v-model="dialog.form.roomType" disabled />
      </el-form-item>
      <el-form-item label="入住日期">
        <el-date-picker v-model="dialog.form.checkInDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" :disabled-date="disabledDate" />
      </el-form-item>
      <el-form-item label="入住天数">
        <el-input-number v-model="dialog.form.nights" :min="1" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialog.visible=false">取消</el-button>
      <el-button type="primary" @click="submit">下单</el-button>
    </template>
  </el-dialog>

  <!-- Share Dialog -->
  <el-dialog v-model="shareDialog.visible" title="分享链接" width="400px">
    <div style="text-align: center; margin-bottom: 20px;">
      <p>复制以下链接分享给好友：</p>
      <el-input v-model="shareDialog.url" readonly>
        <template #append>
          <el-button @click="copyLink">复制</el-button>
        </template>
      </el-input>
    </div>
  </el-dialog>

  <!-- Group Buy Dialog -->
  <el-dialog v-model="gbDialog.visible" title="发起拼团" width="400px">
    <div style="text-align: center;" v-if="gbDialog.data">
      <p>拼团发起成功！</p>
      <p>邀请好友加入拼团：</p>
      <el-input v-model="gbDialog.shareUrl" readonly>
        <template #append>
          <el-button @click="copyGbLink">复制链接</el-button>
        </template>
      </el-input>
    </div>
  </el-dialog>

  <CommentSection v-if="hotel" :type="'HOTEL'" :target-id="hotel.id" />
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getHotel, getHotelRooms } from '../../api/hotel'
import { createHotelOrder } from '../../api/order'
import { generateShortLink } from '../../api/shortLink'
import { listGroupBuyRules, initiateGroupBuy } from '../../api/groupBuy'
import CommentSection from '../../components/CommentSection.vue'
import { toggleFavorite } from '../../api/favorite'
import { addCart } from '../../api/cart'
import { ElNotification } from 'element-plus'
import { Bell } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const hotel = ref<any>(null)
const rooms = ref<any[]>([])
const groupBuyRules = ref<any[]>([])
const dialog = reactive({
  visible: false,
  form: { roomId: 0, roomType: '', nights: 1, checkInDate: new Date().toISOString().split('T')[0] }
})

const shareDialog = reactive({ visible: false, url: '' })
const gbDialog = reactive({ visible: false, data: null as any, shareUrl: '' })

const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7
}

let ws: WebSocket | null = null

onMounted(async () => {
  const id = Number(route.params.id)
  hotel.value = (await getHotel(id)).data.data
  rooms.value = (await getHotelRooms(id)).data.data
  
  // Load group buy rules
  const gbRes = await listGroupBuyRules('HOTEL', id)
  groupBuyRules.value = gbRes.data.data

  // Setup WebSocket for each room
  rooms.value.forEach(room => {
    connectWs(room.id)
  })
})

async function shareHotel() {
  const fullUrl = window.location.href
  try {
    const res = await generateShortLink(fullUrl)
    const code = res.data.data
    shareDialog.url = `${window.location.origin}/s/${code}`
    shareDialog.visible = true
  } catch (e) {
    ElMessage.error('生成分享链接失败')
  }
}

function copyLink() {
  navigator.clipboard.writeText(shareDialog.url).then(() => {
    ElMessage.success('复制成功')
  })
}

async function startGroupBuy(rule: any) {
  try {
    const res = await initiateGroupBuy(rule.id)
    gbDialog.data = res.data.data
    // Generate share link for group buy join page
    const joinUrl = `${window.location.origin}/group-buy/${gbDialog.data.id}`
    const shortRes = await generateShortLink(joinUrl)
    gbDialog.shareUrl = `${window.location.origin}/s/${shortRes.data.data}`
    gbDialog.visible = true
  } catch (e: any) {
    ElMessage.error(e.response?.data?.msg || '发起拼团失败')
  }
}

function copyGbLink() {
  navigator.clipboard.writeText(gbDialog.shareUrl).then(() => {
    ElMessage.success('复制成功')
  })
}

// 存储之前的库存值用于对比
const previousStock = ref<Map<number, number>>(new Map())

function connectWs(roomId: number) {
  const wsUrl = `ws://localhost:8080/ws/room/${roomId}`
  const socket = new WebSocket(wsUrl)
  
  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data)
      if (data.roomId) {
        const room = rooms.value.find(r => r.id === data.roomId)
        if (room) {
          const oldStock = previousStock.value.get(roomId) || room.stock
          const newStock = data.stock
          
          if (newStock !== undefined) {
            // 更新库存
            room.stock = newStock
            room.lastUpdate = Date.now()
            previousStock.value.set(roomId, newStock)
            
            // 计算变动
            const diff = newStock - oldStock
            const isIncrease = diff > 0
            
            // 显示通知
            ElNotification({
              title: isIncrease ? '✅ 库存增加' : '📢 库存减少',
              dangerouslyUseHTMLString: true,
              message: `
                <div style="padding: 8px 0;">
                  <div style="font-size: 14px; margin-bottom: 4px;">
                    <strong>${room.roomType}</strong> · ${data.date}
                  </div>
                  <div style="font-size: 16px; font-weight: bold; color: ${isIncrease ? '#67c23a' : '#f56c6c'};">
                    ${oldStock} → ${newStock} ${isIncrease ? '↑' : '↓'}
                  </div>
                  <div style="color: #999; font-size: 12px; margin-top: 4px;">
                    ${isIncrease ? '有用户取消订单' : '房间已被预订'}
                  </div>
                </div>
              `,
              type: isIncrease ? 'success' : newStock < 5 ? 'error' : 'warning',
              duration: 4000,
              position: 'top-right'
            })
            
            // 3秒后移除更新动画标记
            setTimeout(() => {
              room.lastUpdate = null
            }, 3000)
          }
        }
      }
    } catch (e) { console.error('WS parse error', e) }
  }
}

function openDialog(row:any){
  dialog.form.roomId = row.id
  dialog.form.roomType = row.roomType
  dialog.form.nights = 1
  dialog.visible = true
}

async function submit(){
  const token = localStorage.getItem('token')
  if (!token) { ElMessage.warning('请先登录'); router.push('/login'); return }
  if (!dialog.form.checkInDate) { ElMessage.warning('请选择入住日期'); return }
  
  await createHotelOrder(dialog.form.roomId, dialog.form.nights, dialog.form.checkInDate)
  ElMessage.success('下单成功')
  dialog.visible = false
  router.push('/order')
}

async function addFavRoom(row:any){ await toggleFavorite('HOTEL', row.id) }
async function addCartRoom(row:any){ await addCart('HOTEL', row.id, 1, { nights: 1 }) }
</script>

<style scoped>
.panel {
  margin-bottom: 20px;
}
.title {
  font-size: 24px;
  font-weight: bold;
}
.sub {
  color: #666;
  margin: 8px 0;
}
.desc {
  color: #444;
  line-height: 1.6;
}
.section {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 16px;
  border-left: 4px solid #409eff;
  padding-left: 10px;
}
.stock-cell {
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.3s ease;
}

.stock-number {
  font-weight: bold;
  font-size: 1.1em;
}

.stock-label {
  font-size: 0.9em;
  color: #666;
}

.stock-tag {
  margin-left: 4px;
}

.stock-low .stock-number {
  color: #f56c6c;
}

.stock-update {
  animation: flash 1s ease-out;
  background-color: rgba(64, 158, 255, 0.2);
  border-radius: 4px;
  padding: 2px 4px;
}

@keyframes flash {
  0% { background-color: rgba(64, 158, 255, 0.6); }
  100% { background-color: transparent; }
}

.group-buy-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #eee;
}
.group-buy-item:last-child {
  border-bottom: none;
}
.gb-info {
  display: flex;
  align-items: center;
  gap: 12px;
}
.gb-tag {
  background: #f56c6c;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
}
.gb-discount {
  color: #f56c6c;
  font-weight: bold;
}
</style>
