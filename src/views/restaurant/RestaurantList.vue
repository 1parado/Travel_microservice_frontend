<template>
  <div class="restaurant-container">
    <!-- 纯白极简主容器 -->
    <div class="page-wrapper">

      <!-- 页面标题 + 搜索栏 -->
      <div class="header-section">
        <h1 class="page-title">发现美食</h1>
        <p class="page-subtitle">本地精选餐厅 · 全球米其林</p>

        <!-- iOS 风搜索卡片 -->
        <div class="search-card-ios">
          <el-form :inline="true" :model="f" @submit.prevent="load" class="search-form">
            <div class="form-row">
              <el-form-item class="ios-label">
                <el-input
                    v-model="f.city"
                    placeholder="你想在哪儿吃？如 上海、北京、成都"
                    clearable
                    class="ios-input"
                    size="large"
                />
              </el-form-item>

              <el-form-item>
                <el-button type="primary" class="ios-search-btn" @click="load">
                  <el-icon><Search /></el-icon>
                </el-button>
              </el-form-item>
            </div>
          </el-form>
        </div>
      </div>

      <!-- 餐厅列表 - 大横向卡片 -->
      <div class="restaurants-grid" v-if="items.length">
        <div
            v-for="r in items"
            :key="r.id"
            class="restaurant-card"
            @click="goDetail(r.id)"
        >
          <!-- 餐厅封面图 -->
          <div class="restaurant-image">
            <img
                :src="r.image || r.imageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80'"
                alt="restaurant"
            />
            <div class="image-overlay">
              <h3 class="restaurant-name">{{ r.name }}</h3>
              <div class="cuisine-tag">{{ r.cuisine || '美食' }}</div>
            </div>
          </div>

          <!-- 信息区 -->
          <div class="restaurant-info">
            <div class="location">
              <el-icon><Location /></el-icon>
              <span>{{ r.city }} · {{ r.district || '市中心' }}</span>
            </div>

            <div class="rating-price">
              <div class="rating" v-if="r.score || r.rating">
                <span>Star</span> {{ r.score || r.rating }} 分
              </div>
              <div class="price">
                人均 <span>¥{{ r.avgPrice }}</span>
              </div>
            </div>

            <div class="tags" v-if="r.tags">
              <el-tag
                  v-for="tag in r.tags.split(',').slice(0,3)"
                  :key="tag"
                  size="small"
                  effect="plain"
                  round
              >
                {{ tag.trim() }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <img src="https://cdn.jsdelivr.net/gh/xunlu1618/img/no-food.svg" alt="暂无餐厅" width="120">
        <p>暂未收录该城市餐厅</p>
        <span>试试输入「上海」「北京」「广州」「成都」</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { listRestaurants } from '../../api/restaurant'
import { Search, Location } from '@element-plus/icons-vue'

const router = useRouter()
const items = ref<any[]>([])
const f = reactive({ city: '' })

async function load() {
  const res = await listRestaurants({
    city: f.city || undefined,
    page: 1,
    size: 12
  })
  items.value = res.data.data.records || res.data.data.items || []
}

function goDetail(id: number) {
  router.push(`/restaurant/${id}`)
}

onMounted(() => {
  load()
})
</script>

<style scoped>
* {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif;
}

/* 主容器 - 纯白极简 */
.restaurant-container {
  min-height: 100vh;
  background: #fafafa;
}

.page-wrapper {
  max-width: 1280px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* 标题区 */
.header-section {
  text-align: center;
  margin-bottom: 48px;
}

.page-title {
  font-size: 38px;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0 0 12px;
}

.page-subtitle {
  font-size: 18px;
  color: #86868b;
  margin: 0 0 40px;
}

/* 搜索卡片 */
.search-card-ios {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 28px;
  padding: 24px;
  margin: 0 80px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.form-row {
  display: flex;
  align-items: center;
  gap: 16px;
  justify-content: center;
}

.ios-input :deep(.el-input__wrapper) {
  background: white !important;
  border-radius: 18px !important;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.08);
  height: 56px !important;
  font-size: 17px;
  width: 380px;
}

.ios-search-btn {
  width: 56px !important;
  height: 56px !important;
  border-radius: 50% !important;
  background: #007aff !important;
  border: none !important;
  box-shadow: 0 4px 15px rgba(0, 122, 255, 0.35);
}

.ios-search-btn:hover {
  transform: scale(1.06);
}

/* 餐厅网格 */
.restaurants-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
  gap: 32px;
}

/* 单张餐厅卡片 */
.restaurant-card {
  background: white;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  cursor: pointer;
  height: 220px;
  display: flex;
}

.restaurant-card:hover {
  transform: translateY(-12px);
  box-shadow: 0 32px 64px rgba(0, 0, 0, 0.16);
}

.restaurant-image {
  position: relative;
  width: 220px;
  flex-shrink: 0;
}

.restaurant-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(180deg, transparent, rgba(0,0,0,0.7));
}

.restaurant-name {
  font-size: 22px;
  font-weight: 700;
  color: white;
  margin: 0 0 8px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.5);
}

.cuisine-tag {
  background: rgba(255,255,255,0.9);
  color: #1d1d1f;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  display: inline-block;
}

.restaurant-info {
  padding: 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.location {
  display: flex;
  align-items: center;
  color: #666;
  font-size: 15px;
}

.location .el-icon {
  margin-right: 6px;
  color: #888;
}

.rating-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 16px 0;
}

.rating {
  font-size: 16px;
  color: #666;
}

.rating span {
  color: #ff9500;
  font-size: 18px;
}

.price {
  font-size: 20px;
  font-weight: 600;
  color: #ff2d55;
}

.price span {
  font-size: 26px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tags .el-tag {
  border-radius: 12px;
  background: rgba(0, 122, 255, 0.1);
  border: none;
  color: #007aff;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 120px 20px;
  color: #8e8e93;
}

.empty-state p {
  font-size: 18px;
  font-weight: 600;
  margin: 24px 0 8px;
}

.empty-state span {
  font-size: 15px;
}
</style>
