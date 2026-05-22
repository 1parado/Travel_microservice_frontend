<template>
  <div class="car-rental-container">
    <!-- 纯白极简主容器 -->
    <div class="page-wrapper">

      <!-- 页面标题 -->
      <div class="page-title">
        <h1>用车服务</h1>
        <p>舒适出行 · 专车接送 · 自驾租车</p>
      </div>

      <!-- 车型列表 - iOS 大横卡风格 -->
      <div class="cars-grid">
        <div
            v-for="c in items"
            :key="c.id"
            class="car-card"
            :class="{ 'sold-out': c.stock <= 0 }"
        >
          <div class="car-image">
            <img
                :src="c.image || c.imageUrl || carImage(c.carType)"
                alt="car"
            />
            <div class="stock-badge" v-if="c.stock !== undefined">
              {{ c.stock > 0 ? `剩 ${c.stock} 辆` : '暂无车辆' }}
            </div>
          </div>

          <div class="car-info">
            <div class="car-title">
              <h3>{{ c.carType }}</h3>
              <span class="seats">{{ c.seats }}座 · {{ c.gear || '自动挡' }}</span>
            </div>

            <div class="car-features">
              <el-tag size="small" v-for="f in (c.features || 'GPS,保险,无限里程').split(',')" :key="f">
                {{ f.trim() }}
              </el-tag>
            </div>

            <div class="car-desc">{{ c.description || '舒适宽敞 · 适合家庭/商务出行' }}</div>

            <div class="car-action">
              <div class="price">
                <span class="unit">¥</span>
                <span class="amount">{{ c.pricePerDay }}</span>
                <small>/天</small>
              </div>

              <div class="buttons">
                <el-button
                    type="primary"
                    round
                    class="book-btn"
                    :disabled="c.stock <= 0"
                    @click="openSheet(c)"
                >
                  {{ c.stock > 0 ? '立即预约' : '立即预约' }}
                </el-button>

                <el-button
                    plain
                    round
                    @click="goDetail(c.id)"
                >
                  查看详情
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部预约 Sheet -->
      <el-drawer
          v-model="sheet.visible"
          direction="btt"
          :size="isMobile ? '90%' : '560px'"
          :show-close="false"
          class="ios-sheet"
      >
        <template #header>
          <div class="sheet-header">
            <div class="drag-bar"></div>
            <h3>预约用车</h3>
          </div>
        </template>

        <div class="sheet-content">
          <div class="car-selected">
            <img :src="currentCar?.image || currentCar?.imageUrl || carImage(currentCar?.carType)" alt="car" />
            <div>
              <h4>{{ sheet.form.carType }}</h4>
              <p>¥{{ currentCar?.pricePerDay }}/天</p>
            </div>
          </div>

          <el-form :model="sheet.form" label-position="top" class="form">
            <el-form-item label="租车天数">
              <el-input-number
                  v-model="sheet.form.days"
                  :min="1"
                  :max="30"
                  size="large"
                  style="width: 100%"
              />
            </el-form-item>
          </el-form>

          <div class="total-price">
            订单总额：
            <span>¥{{ (currentCar?.pricePerDay || 0) * sheet.form.days }}</span>
          </div>
        </div>

        <template #footer>
          <div class="sheet-footer">
            <el-button @click="sheet.visible = false" size="large">取消</el-button>
            <el-button type="primary" size="large" class="confirm-btn" @click="submit">
              确认下单
            </el-button>
          </div>
        </template>
      </el-drawer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { listCars } from '../../api/car'
import { createCarOrder } from '../../api/order'

const items = ref<any[]>([])
const router = useRouter()

// 底部 Sheet
const sheet = reactive({
  visible: false,
  form: { carId: 0, carType: '', days: 1 }
})

const currentCar = computed(() =>
    items.value.find(c => c.id === sheet.form.carId)
)

const isMobile = window.innerWidth <= 768

function carImage(type?: string) {
  if ((type || '').includes('SUV')) {
    return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80'
  }
  if ((type || '').includes('商务')) {
    return 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80'
  }
  return 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80'
}

onMounted(async () => {
  const res = await listCars({ page: 1, size: 12 })
  items.value = res.data.data.records || []
})

function openSheet(c: any) {
  sheet.form.carId = c.id
  sheet.form.carType = c.carType
  sheet.form.days = 1
  sheet.visible = true
}

async function submit() {
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  await createCarOrder(sheet.form.carId, sheet.form.days)
  ElMessage.success('预约成功！')
  sheet.visible = false
  router.push('/order')
}

function goDetail(id: number) {
  router.push(`/car/${id}`)
}
</script>

<style scoped>
/* 全局字体 */
* {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif;
}

/* 纯白极简容器 */
.car-rental-container {
  min-height: 100vh;
  background: #fafafa;
}

.page-wrapper {
  max-width: 1280px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* 标题区 */
.page-title {
  text-align: center;
  margin-bottom: 48px;
}

.page-title h1 {
  font-size: 36px;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0 0 12px;
}

.page-title p {
  font-size: 18px;
  color: #86868b;
  margin: 0;
}

/* 车型网格 */
.cars-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 28px;
}

/* 单张车型大卡 */
.car-card {
  background: white;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  display: flex;
  opacity: 1;
}

.car-card:hover {
  transform: translateY(-12px);
  box-shadow: 0 32px 64px rgba(0, 0, 0, 0.15);
}

.car-card.sold-out {
  opacity: 0.6;
  pointer-events: none;
}

.car-image {
  position: relative;
  width: 180px;
  flex-shrink: 0;
}

.car-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.stock-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  backdrop-filter: blur(10px);
}

.car-info {
  padding: 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.car-title h3 {
  font-size: 22px;
  font-weight: 600;
  color: #1d1d1f;
  margin: 0 0 6px;
}

.seats {
  font-size: 15px;
  color: #666;
}

.car-features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}

.car-desc {
  color: #888;
  font-size: 15px;
  line-height: 1.5;
  margin-bottom: 16px;
}

.car-action {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.price {
  font-size: 28px;
  font-weight: 700;
  color: #ff2d55;
}

.price .unit {
  font-size: 18px;
}

.price small {
  font-size: 16px;
  color: #888;
  font-weight: normal;
}

.buttons {
  display: flex;
  gap: 12px;
}

.book-btn {
  background: linear-gradient(90deg, #007aff, #5856d6) !important;
  border: none !important;
  padding: 0 28px !important;
  height: 48px !important;
  font-weight: 600;
}

/* iOS 底部抽屉 */
.ios-sheet :deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 16px 20px 0;
}

.sheet-header {
  text-align: center;
  position: relative;
}

.drag-bar {
  width: 40px;
  height: 5px;
  background: #c7c7cc;
  border-radius: 3px;
  margin: 0 auto 16px;
}

.sheet-content {
  padding: 20px;
}

.car-selected {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f5f5f7;
  border-radius: 18px;
  margin-bottom: 24px;
}

.car-selected img {
  width: 100px;
  height: 70px;
  object-fit: cover;
  border-radius: 12px;
}

.car-selected h4 {
  margin: 0 0 8px;
  font-size: 18px;
}

.total-price {
  font-size: 24px;
  font-weight: 700;
  text-align: center;
  color: #ff2d55;
  margin: 32px 0;
}

.sheet-footer {
  display: flex;
  gap: 16px;
  padding: 0 20px 20px;
}

.confirm-btn {
  flex: 1;
  height: 56px;
  border-radius: 16px;
  font-size: 18px;
  font-weight: 600;
  background: linear-gradient(90deg, #007aff, #5856d6) !important;
}
</style>
