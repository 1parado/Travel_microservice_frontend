<template>
  <section class="scenic-search-container">
    <div class="search-card-ios">
      <el-form :inline="true" :model="q" @submit.prevent="search" class="search-form">
        <div class="form-row">
          <el-form-item label="&#30446;&#30340;&#22320;" class="ios-label">
            <el-input v-model="q.city" placeholder="&#35797;&#35797;&#21271;&#20140;&#12289;&#26477;&#24030;&#12289;&#40644;&#23665;" clearable class="ios-input" size="large" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" class="ios-search-btn" @click="search">
              <el-icon><Search /></el-icon>
              &#25628;&#32034;&#26223;&#21306;
            </el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>

    <div v-if="scenic.length" class="scenics-list">
      <article v-for="item in scenic" :key="item.id" class="scenic-card" @click="go(item.id)">
        <div class="scenic-image">
          <img :src="item.imageUrl || scenicPlaceholder" alt="&#26223;&#21306;&#22270;&#29255;" />
          <div class="image-overlay"></div>
          <div class="scenic-info-overlay">
            <h3 class="scenic-name">{{ item.name }}</h3>
            <div class="scenic-subtitle">
              <el-icon><Location /></el-icon>
              <span>{{ item.city }} | {{ item.grade || 'AAAAA' }}</span>
            </div>
            <div class="open-time">
              <el-icon><Clock /></el-icon>
              <span>{{ item.openTime || '08:00-18:00' }}</span>
            </div>
          </div>
        </div>
        <div class="scenic-footer">
          <div v-if="item.price" class="ticket-price">&#38376;&#31080; &yen;{{ item.price }}</div>
          <div v-if="item.rating" class="rating">&#9733; {{ item.rating }}</div>
        </div>
      </article>
    </div>

    <div v-else class="empty-state-ios">
      <div class="theme-empty-icon">&#26223;</div>
      <p>&#26242;&#26080;&#26223;&#28857;</p>
      <span>&#25442;&#20010;&#22478;&#24066;&#35797;&#35797;&#65292;&#25110;&#25918;&#23485;&#31579;&#36873;&#26465;&#20214;&#12290;</span>
    </div>

    <div v-if="total > q.size" class="pager-ios">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="q.size"
        :current-page="q.page"
        @current-change="p => { q.page = p; search() }"
        class="ios-pagination"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { listScenic } from '../../api/scenic'
import { useRouter } from 'vue-router'
import { Search, Location, Clock } from '@element-plus/icons-vue'

const router = useRouter()
const scenic = ref<any[]>([])
const total = ref(0)
const scenicPlaceholder = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80'

const q = reactive({
  city: '',
  page: 1,
  size: 9
})

async function search() {
  const r = await listScenic(q)
  scenic.value = r.data.data.records || r.data.data.items || []
  total.value = r.data.data.total || 0
}

function go(id: number) {
  router.push(`/scenic/${id}`)
}

onMounted(() => {
  search()
})
</script>

<style scoped>
.scenic-search-container {
  min-height: calc(100vh - 58px);
}

.search-form .form-row {
  display: flex;
  align-items: end;
  gap: 18px;
  justify-content: center;
}

.search-card-ios {
  max-width: 760px;
}

.ios-input {
  min-width: 360px;
}

.ios-search-btn {
  min-width: 136px;
  height: 48px !important;
}

.scenics-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.scenic-card {
  overflow: hidden;
  cursor: pointer;
}

.scenic-image {
  position: relative;
  height: 260px;
  overflow: hidden;
  border-radius: 28px 28px 0 0;
}

.scenic-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 35%, rgba(15, 23, 42, 0.72));
}

.scenic-info-overlay {
  position: absolute;
  right: 22px;
  bottom: 22px;
  left: 22px;
  color: #fff;
}

.scenic-name {
  margin: 0 0 10px;
  font-size: 24px;
  font-weight: 900;
}

.scenic-subtitle,
.open-time {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 6px;
  color: rgba(255, 255, 255, 0.86);
  font-weight: 700;
}

.scenic-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px 22px;
}

.ticket-price {
  color: #1677ff;
  font-size: 22px;
  font-weight: 950;
}

.rating {
  padding: 8px 12px;
  border-radius: 999px;
  color: #ff9b00;
  background: #fff6df;
  font-weight: 900;
}

@media (max-width: 640px) {
  .search-form .form-row {
    display: grid;
  }

  .ios-input {
    min-width: 0;
    width: 100%;
  }
}
</style>
