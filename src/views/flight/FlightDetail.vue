<template>
  <div class="flight-detail-container">
    <!-- 毛玻璃卡片 -->
    <div class="detail-card-glass">
      <h1 class="page-title">航班详情</h1>
      
      <div class="flight-info" v-if="flight">
        <div class="info-group">
          <div class="info-row">
            <span class="label">航班号:</span>
            <span class="value">{{ flight.flightNo }}</span>
          </div>
          
          <div class="info-row">
            <span class="label">航空公司:</span>
            <span class="value">{{ flight.airline }}</span>
          </div>
          
          <div class="info-row">
            <span class="label">出发地:</span>
            <span class="value">{{ flight.departCity }}</span>
          </div>
          
          <div class="info-row">
            <span class="label">目的地:</span>
            <span class="value">{{ flight.arriveCity }}</span>
          </div>
          
          <div class="info-row">
            <span class="label">起飞时间:</span>
            <span class="value">{{ flight.departTime }}</span>
          </div>
          
          <div class="info-row">
            <span class="label">到达时间:</span>
            <span class="value">{{ flight.arriveTime }}</span>
          </div>
          
          <div class="info-row price-row">
            <span class="label">价格:</span>
            <span class="price-value">¥{{ flight.price }}</span>
          </div>
        </div>

        <!-- 乘客选择区域 -->
        <div class="passenger-section">
          <h3>选择乘机人</h3>
          <div v-if="loadingPassengers">加载乘机人中...</div>
          <div v-else>
            <el-checkbox-group v-model="selectedPassengerIds">
              <div v-for="p in passengers" :key="p.id" class="passenger-item">
                <el-checkbox :label="p.id">
                  {{ p.name }} ({{ p.type }}) - {{ p.idCard }}
                </el-checkbox>
              </div>
            </el-checkbox-group>
            <div v-if="passengers.length === 0" class="no-passenger-tip">
              暂无常用乘机人，请前往<router-link to="/passenger">乘客管理</router-link>添加
            </div>
          </div>
        </div>
        
        <div class="actions">
          <el-button type="primary" size="large" @click="createOrder" class="book-btn">
            立即预订
          </el-button>
          <el-button size="large" @click="addFav" class="back-btn">收藏</el-button>
          <el-button size="large" @click="addCartItem" class="back-btn">加入购物车</el-button>
          <el-button size="large" @click="goBack" class="back-btn">
            返回搜索
          </el-button>
        </div>
      </div>
      
<div v-else class="loading-state">
  <el-skeleton :rows="6" animated />
</div>
</div>
  <CommentSection v-if="flight" :type="'FLIGHT'" :target-id="flight.id" />
</div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getFlight } from '../../api/flight'
import { createFlightOrder } from '../../api/order'
import { getPassengers, type Passenger } from '../../api/passenger'
import CommentSection from '../../components/CommentSection.vue'
import { toggleFavorite } from '../../api/favorite'
import { addCart } from '../../api/cart'

const route = useRoute()
const router = useRouter()
const flight = ref<any>(null)
const passengers = ref<Passenger[]>([])
const selectedPassengerIds = ref<number[]>([])
const loadingPassengers = ref(false)

onMounted(async () => {
  try {
    const res = await getFlight(route.params.id as string)
    flight.value = res.data.data
    loadPassengers()
  } catch (error) {
    console.error('获取航班详情失败:', error)
  }
})

async function loadPassengers() {
  loadingPassengers.value = true
  try {
    const res = await getPassengers()
    passengers.value = res.data.data
    // 默认选中默认乘客
    selectedPassengerIds.value = passengers.value
      .filter(p => p.isDefault)
      .map(p => p.id)
  } catch (error) {
    console.error('加载乘机人失败', error)
  } finally {
    loadingPassengers.value = false
  }
}

async function createOrder() {
  if (selectedPassengerIds.value.length === 0) {
    ElMessage.warning('请选择乘机人')
    return
  }
  try {
    const res = await createFlightOrder(Number(route.params.id), selectedPassengerIds.value)
    const id = res.data.data.id
    router.push('/order')
    ElMessage.success('预订成功')
  } catch (error) {
    console.error('创建订单失败:', error)
    ElMessage.error('创建订单失败')
  }
}

async function addFav(){ if (!flight.value) return; await toggleFavorite('FLIGHT', flight.value.id) }
async function addCartItem(){ if (!flight.value) return; await addCart('FLIGHT', flight.value.id, 1) }

function goBack() {
  router.go(-1)
}
</script>

<style scoped>
.flight-detail-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
}

/* 毛玻璃详情卡片 */
.detail-card-glass {
  background: rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-radius: 24px;
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.page-title {
  text-align: center;
  margin-bottom: 40px;
  color: #333;
  font-size: 28px;
  font-weight: 600;
}

.info-group {
  max-width: 600px;
  margin: 0 auto;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 20px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.info-row:last-child {
  border-bottom: none;
}

.label {
  font-weight: 600;
  color: #555;
  font-size: 16px;
}

.value {
  color: #333;
  font-size: 18px;
  font-weight: 500;
}

.price-row {
  margin-top: 30px;
  padding-top: 30px;
  border-top: 2px solid rgba(0, 0, 0, 0.08);
}

.price-value {
  color: #ff4757;
  font-size: 32px;
  font-weight: bold;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 50px;
}

.book-btn {
  border-radius: 50px !important;
  padding: 16px 48px !important;
  background: linear-gradient(90deg, #667eea, #764ba2) !important;
  border: none !important;
  font-weight: 600;
  font-size: 16px;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);
  transition: all 0.3s ease;
}

.book-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}

.back-btn {
  border-radius: 50px !important;
  padding: 16px 48px !important;
  border: 1px solid #ddd !important;
  color: #666 !important;
  font-weight: 600;
  font-size: 16px;
  background: rgba(255, 255, 255, 0.7) !important;
  transition: all 0.3s ease;
}

.back-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.1);
  background: white !important;
}

.loading-state {
  max-width: 600px;
  margin: 40px auto;
}

.passenger-section {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(0,0,0,0.1);
}

.passenger-section h3 {
  font-size: 18px;
  margin-bottom: 12px;
  color: #333;
}

.passenger-item {
  margin-bottom: 8px;
}

.no-passenger-tip {
  color: #666;
  font-size: 14px;
  margin-top: 8px;
}
</style>