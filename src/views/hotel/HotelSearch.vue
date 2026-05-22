<template>
  <section class="theme-page hotel-search-container">
    <div class="theme-orb theme-orb-blue"></div>
    <div class="theme-orb theme-orb-rose"></div>

    <section class="theme-search-card hotel-search-card" aria-label="酒店筛选条件">
      <el-form :model="q" @submit.prevent="search" class="hotel-search-form">
        <label class="theme-field keyword-field">
          <span>关键词</span>
          <el-input v-model="q.keyword" placeholder="Shanghai" clearable size="large" />
        </label>

        <label class="theme-field price-field">
          <span>价格区间</span>
          <div class="price-inputs">
            <el-input-number v-model="q.minPrice" :min="0" placeholder="最低价" :controls="false" />
            <em>-</em>
            <el-input-number v-model="q.maxPrice" :min="0" placeholder="最高价" :controls="false" />
          </div>
        </label>

        <label class="theme-field tags-field">
          <span>设施</span>
          <el-select v-model="q.tags" multiple collapse-tags placeholder="选择设施" size="large">
            <el-option v-for="tag in availableTags" :key="tag" :label="tag" :value="tag" />
          </el-select>
        </label>

        <el-button type="primary" size="large" class="theme-primary-button hotel-search-button" @click="search">
          <el-icon><Search /></el-icon>
          搜索酒店
        </el-button>
      </el-form>
    </section>

    <section v-if="hotels.length" class="theme-list hotels-list" aria-label="酒店列表">
      <article v-for="hotel in hotels" :key="hotel.id" class="theme-product-card hotel-card" @click="go(hotel.id)">
        <div class="hotel-image">
          <img :src="hotel.image || hotelPlaceholder" :alt="hotel.name || '酒店图片'" />
          <span class="photo-count">📷 28</span>
        </div>

        <div class="hotel-info">
          <div class="rating-row">
            <span class="rating-pill">★ {{ hotel.star || '4.8' }} 卓越</span>
            <span>{{ hotel.reviewCount || '1,263' }} 条点评</span>
          </div>

          <h2>{{ hotel.name }}</h2>
          <p class="hotel-subtitle">Grand Hyatt Shanghai</p>
          <p class="hotel-location">
            <el-icon><Location /></el-icon>
            {{ hotel.city }} {{ hotel.address }}
          </p>

          <div v-if="hotel.tags && hotel.tags.length" class="theme-tags hotel-tags">
            <el-tag v-for="tag in hotel.tags.slice(0, 3)" :key="tag" size="small" effect="plain">{{ tag }}</el-tag>
          </div>
          <div v-else class="theme-tags hotel-tags">
            <el-tag size="small" effect="plain">Luxury</el-tag>
            <el-tag size="small" effect="plain">View</el-tag>
            <el-tag size="small" effect="plain">Spa</el-tag>
          </div>

          <div class="hotel-footer">
            <div class="hotel-price">
              <strong>¥ {{ hotel.minPrice || hotel.price || '1,280' }}</strong>
              <span>起</span>
              <small>含税费及服务费</small>
            </div>
            <el-button type="primary" round class="theme-primary-button detail-button" @click.stop="go(hotel.id)">
              查看详情
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </div>
      </article>
    </section>

    <section v-else class="theme-empty-state" aria-live="polite">
      <div class="theme-empty-icon">🏨</div>
      <h2>未找到酒店</h2>
      <p>试试更换城市、价格区间或设施条件。</p>
    </section>

    <div v-if="total > q.size" class="theme-pager">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="q.size"
        :current-page="q.page"
        @current-change="handlePageChange"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, Location, Search } from '@element-plus/icons-vue'
import { listHotels } from '../../api/hotel'

const router = useRouter()
const hotels = ref<any[]>([])
const total = ref(0)
const hotelPlaceholder = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80'

const q = reactive({
  keyword: 'Shanghai',
  minPrice: undefined as number | undefined,
  maxPrice: undefined as number | undefined,
  tags: [] as string[],
  page: 1,
  size: 9
})

const availableTags = ['WiFi', 'Pool', 'Gym', 'Breakfast', 'Parking', 'Spa', 'Bar', 'Restaurant']

async function search() {
  const res = await listHotels({
    q: q.keyword,
    minPrice: q.minPrice,
    maxPrice: q.maxPrice,
    tags: q.tags,
    page: q.page,
    size: q.size
  })
  hotels.value = res.data.data.records || []
  total.value = res.data.data.total || 0
}

function handlePageChange(page: number) {
  q.page = page
  search()
}

function go(id: number) {
  router.push(`/hotel/${id}`)
}

onMounted(() => {
  search()
})
</script>

<style scoped>
.hotel-search-card {
  max-width: 1080px;
}

.hotel-search-form {
  display: grid;
  grid-template-columns: minmax(220px, 1.1fr) minmax(240px, 1fr) minmax(210px, 0.9fr) auto;
  align-items: end;
  gap: 0;
}

.theme-field {
  min-height: 64px;
  padding: 0 22px;
  border-right: 1px solid rgba(128, 143, 166, 0.12);
}

.theme-field > span {
  display: block;
  margin-bottom: 8px;
  color: #7a879c;
  font-size: 13px;
  font-weight: 700;
}

.price-inputs {
  display: flex;
  align-items: center;
  gap: 10px;
}

.price-inputs em {
  color: #7a879c;
  font-style: normal;
  font-weight: 800;
}

.price-inputs :deep(.el-input-number) {
  width: 96px;
}

.hotel-search-button {
  min-width: 168px;
  height: 54px !important;
  margin-left: 22px;
}

.hotels-list {
  max-width: 1080px;
}

.hotel-card {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 34px;
  padding: 24px;
}

.hotel-image {
  position: relative;
  min-height: 286px;
  overflow: hidden;
  border-radius: 18px;
  background: #dbeafe;
}

.hotel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-count {
  position: absolute;
  left: 18px;
  bottom: 18px;
  padding: 7px 12px;
  border-radius: 999px;
  color: #fff;
  background: rgba(16, 24, 40, 0.72);
  font-size: 13px;
  font-weight: 800;
  backdrop-filter: blur(10px);
}

.hotel-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
}

.rating-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  color: #7a879c;
  font-size: 14px;
  font-weight: 700;
}

.rating-pill {
  padding: 8px 13px;
  border-radius: 999px;
  color: #ff9b00;
  background: #fff6df;
}

.hotel-info h2 {
  margin: 0;
  color: #1d2b46;
  font-size: 28px;
  font-weight: 900;
  letter-spacing: -0.04em;
}

.hotel-subtitle {
  margin: 5px 0 16px;
  color: #6f7d93;
  font-size: 15px;
  font-weight: 700;
}

.hotel-location {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 26px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(121, 139, 165, 0.14);
  color: #7a879c;
  font-size: 14px;
}

.hotel-tags {
  margin-bottom: 28px;
}

.hotel-footer {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 24px;
}

.hotel-price strong {
  color: #1677ff;
  font-size: 34px;
  font-weight: 950;
  letter-spacing: -0.04em;
}

.hotel-price span {
  margin-left: 4px;
  color: #7a879c;
  font-weight: 700;
}

.hotel-price small {
  display: block;
  margin-top: 5px;
  color: #9aa7ba;
  font-size: 13px;
}

.detail-button {
  min-width: 148px;
  height: 54px !important;
}

@media (max-width: 980px) {
  .hotel-search-form,
  .hotel-card {
    grid-template-columns: 1fr;
  }

  .theme-field {
    padding: 14px 0;
    border-right: 0;
    border-bottom: 1px solid rgba(128, 143, 166, 0.12);
  }

  .hotel-search-button {
    width: 100%;
    margin: 16px 0 0;
  }

  .hotel-image {
    min-height: 240px;
  }
}
</style>
