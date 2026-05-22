<template>
  <section class="flight-page" aria-labelledby="flight-page-title">
    <div class="orb orb-blue"></div>
    <div class="orb orb-rose"></div>

    <h1 id="flight-page-title" class="sr-only">航班搜索</h1>

    <section class="hero-search" aria-label="航班查询条件">
      <div class="route-row">
        <label class="city-field">
          <span>出发地</span>
          <el-input v-model="query.from" placeholder="上海（可选）" clearable class="city-input" />
        </label>

        <button class="swap-button" type="button" aria-label="交换出发地和目的地" @click="swapCities">
          <el-icon><Switch /></el-icon>
        </button>

        <label class="city-field">
          <span>目的地</span>
          <el-input v-model="query.to" placeholder="北京（可选）" clearable class="city-input" />
        </label>
      </div>

      <div class="action-row">
        <label class="date-field">
          <span>日期</span>
          <el-date-picker
            v-model="query.date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择出行日期"
            class="date-picker"
            @change="search"
          />
        </label>

        <el-button type="primary" size="large" class="search-button" :loading="loading" @click="search">
          <el-icon><Search /></el-icon>
          <span>搜索航班</span>
        </el-button>
      </div>

      <div class="date-carousel" aria-label="快捷日期选择">
        <button class="arrow-button" type="button" aria-label="查看前一天">
          <el-icon><ArrowLeft /></el-icon>
        </button>
        <button
          v-for="day in weekDates"
          :key="day.value"
          class="date-card"
          :class="{ active: query.date === day.value }"
          type="button"
          @click="selectDate(day.value)"
        >
          <span v-if="day.isToday" class="today-label">今天</span>
          <strong>{{ day.monthDay }}</strong>
          <small>{{ day.week }}</small>
        </button>
        <button class="arrow-button next" type="button" aria-label="查看更多日期">
          <el-icon><ArrowRight /></el-icon>
        </button>
      </div>
    </section>

    <section v-if="flights.length" class="flights-list" aria-label="航班结果">
      <article v-for="flight in flights" :key="flight.id" class="flight-card" @click="goDetail(flight.id)">
        <div class="flight-card-header">
          <div>
            <strong>{{ flight.flightNo }}</strong>
            <span>{{ flight.airline }}</span>
          </div>
          <div class="flight-price">¥{{ flight.price }}</div>
        </div>

        <div class="flight-route">
          <div class="city-time">
            <strong>{{ formatTime(flight.departTime) }}</strong>
            <span>{{ flight.departCity }}</span>
          </div>
          <div class="route-line">
            <span></span>
            <em>{{ calculateDuration(flight.departTime, flight.arriveTime) }}</em>
            <span></span>
          </div>
          <div class="city-time arrive">
            <strong>{{ formatTime(flight.arriveTime) }}</strong>
            <span>{{ flight.arriveCity }}</span>
          </div>
        </div>

        <div class="flight-actions">
          <el-tag v-if="isUrgent(flight.departTime)" type="warning" effect="light">即将起飞</el-tag>
          <el-button round type="primary" @click.stop="goDetail(flight.id)">
            {{ isUrgent(flight.departTime) ? '立即抢票' : '查看详情' }}
          </el-button>
        </div>
      </article>
    </section>

    <section v-else class="empty-state" aria-live="polite">
      <div class="empty-illustration" aria-hidden="true">
        <div class="radar"></div>
        <div class="cloud cloud-left"></div>
        <div class="cloud cloud-right"></div>
        <div class="plane">✈</div>
        <div class="paper-plane">▸</div>
      </div>
      <h2>暂无航班</h2>
      <p>试试调整日期或城市，探索更多精彩旅程吧～</p>
      <div class="empty-actions">
        <el-button round type="primary" plain @click="resetFilters">
          <el-icon><Refresh /></el-icon>
          重置筛选条件
        </el-button>
        <el-button round plain @click="search">查看周边低价</el-button>
      </div>
    </section>

    <div v-if="total > query.size" class="pager">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="query.size"
        :current-page="query.page"
        @current-change="handlePageChange"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, Refresh, Search, Switch } from '@element-plus/icons-vue'
import { listFlights } from '../../api/flight'

interface FlightItem {
  id: number
  flightNo: string
  airline: string
  price: number | string
  departTime: string
  arriveTime: string
  departCity: string
  arriveCity: string
}

const router = useRouter()
const flights = ref<FlightItem[]>([])
const total = ref(0)
const loading = ref(false)

const query = reactive({
  from: '',
  to: '',
  date: '',
  page: 1,
  size: 10,
  sort: 'departTime',
  order: 'asc' as 'asc' | 'desc'
})

const weekDates = computed(() => {
  const today = new Date()
  const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() + index)
    const monthDay = `${date.getMonth() + 1}-${date.getDate()}`

    return {
      monthDay,
      value: toDateValue(date),
      week: weekMap[date.getDay()],
      isToday: index === 0
    }
  })
})

function toDateValue(date: Date) {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function selectDate(date: string) {
  query.date = date
  query.page = 1
  search()
}

function swapCities() {
  const origin = query.from
  query.from = query.to
  query.to = origin
}

function resetFilters() {
  query.from = ''
  query.to = ''
  query.date = toDateValue(new Date())
  query.page = 1
  search()
}

function handlePageChange(page: number) {
  query.page = page
  search()
}

const formatTime = (time: string) => time?.slice(11, 16) || '--:--'

const calculateDuration = (start: string, end: string) => {
  const startTime = new Date(start).getTime()
  const endTime = new Date(end).getTime()
  const diff = Math.max(0, Math.round((endTime - startTime) / 1000 / 60))
  const hours = Math.floor(diff / 60)
  const minutes = diff % 60
  return hours ? `${hours}小时${minutes}分` : `${minutes}分`
}

const isUrgent = (departTime: string) => {
  const diff = new Date(departTime).getTime() - Date.now()
  return diff < 24 * 60 * 60 * 1000 && diff > 0
}

async function search() {
  loading.value = true
  try {
    const res = await listFlights({ ...query })
    const data = res.data?.data
    flights.value = data?.items || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

function goDetail(id: number) {
  router.push(`/flight/${id}`)
}

onMounted(() => {
  query.date = query.date || toDateValue(new Date())
  search()
})
</script>

<style scoped>
.flight-page {
  position: relative;
  min-height: calc(100vh - 96px);
  padding: 44px 20px 64px;
  overflow: hidden;
  color: #172033;
  background:
    radial-gradient(circle at 18% 12%, rgba(66, 153, 255, 0.18), transparent 30%),
    radial-gradient(circle at 78% 2%, rgba(255, 126, 198, 0.18), transparent 34%),
    linear-gradient(180deg, #f8fbff 0%, #eef6ff 100%);
  border-radius: 0 0 34px 34px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.orb {
  position: absolute;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  filter: blur(28px);
  opacity: 0.22;
  pointer-events: none;
}

.orb-blue {
  top: 120px;
  left: -80px;
  background: #66b7ff;
}

.orb-rose {
  top: -120px;
  right: -50px;
  background: #ffb4dc;
}

.hero-search {
  position: relative;
  z-index: 1;
  max-width: 1120px;
  margin: 0 auto;
  padding: 38px 58px 34px;
  border: 1px solid rgba(255, 255, 255, 0.86);
  border-radius: 36px;
  background: rgba(255, 255, 255, 0.58);
  box-shadow: 0 26px 80px rgba(92, 136, 190, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(26px) saturate(150%);
}

.route-row,
.action-row {
  display: grid;
  align-items: end;
  gap: 30px;
}

.route-row {
  grid-template-columns: minmax(0, 1fr) 56px minmax(0, 1fr);
}

.action-row {
  grid-template-columns: minmax(220px, 320px) 260px;
  margin-top: 22px;
  justify-content: space-between;
}

.city-field,
.date-field {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.city-field > span,
.date-field > span {
  color: #69758a;
  font-size: 14px;
  font-weight: 600;
}

.city-input :deep(.el-input__wrapper) {
  height: 52px;
  padding: 0;
  border: 0 !important;
  border-bottom: 1px solid rgba(108, 122, 145, 0.16) !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

.city-input :deep(.el-input__inner) {
  height: 52px;
  color: #111827;
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.city-input :deep(.el-input__inner::placeholder) {
  color: #111827;
  opacity: 1;
}

.swap-button {
  width: 56px;
  height: 56px;
  align-self: center;
  border: 0;
  border-radius: 50%;
  color: #1683ff;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 12px 30px rgba(55, 125, 255, 0.14);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.swap-button:hover {
  transform: rotate(180deg) scale(1.04);
  box-shadow: 0 16px 34px rgba(55, 125, 255, 0.22);
}

.date-picker {
  width: 100%;
}

.date-picker :deep(.el-input__wrapper) {
  height: 46px;
  border: 1px solid rgba(118, 137, 164, 0.16) !important;
  border-radius: 10px !important;
  background: rgba(255, 255, 255, 0.48) !important;
  box-shadow: none !important;
}

.search-button {
  width: 250px;
  height: 62px !important;
  align-self: end;
  border: 0 !important;
  border-radius: 999px !important;
  font-size: 18px !important;
  font-weight: 800 !important;
  background: linear-gradient(135deg, #2368ff 0%, #2dbdff 100%) !important;
  box-shadow: 0 16px 32px rgba(38, 118, 255, 0.34) !important;
}

.date-carousel {
  display: grid;
  grid-template-columns: 34px repeat(7, minmax(76px, 1fr)) 34px;
  align-items: center;
  gap: 12px;
  margin-top: 38px;
  padding: 12px 8px;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.52);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.84);
}

.arrow-button,
.date-card {
  border: 0;
  cursor: pointer;
}

.arrow-button {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 50%;
  color: #318dff;
  background: rgba(255, 255, 255, 0.55);
}

.date-card {
  min-height: 78px;
  padding: 10px 8px;
  border-radius: 16px;
  color: #1f2a3d;
  background: transparent;
  transition: background 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.date-card:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.68);
}

.date-card.active {
  color: #0f7dff;
  background: #eaf4ff;
  box-shadow: 0 12px 26px rgba(78, 144, 220, 0.14);
}

.date-card strong,
.date-card small,
.today-label {
  display: block;
}

.today-label {
  margin-bottom: 2px;
  font-size: 13px;
  font-weight: 800;
}

.date-card strong {
  font-size: 20px;
  line-height: 1.1;
}

.date-card small {
  margin-top: 7px;
  color: #69758a;
  font-size: 13px;
  font-weight: 700;
}

.flights-list {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 18px;
  max-width: 980px;
  margin: 34px auto 0;
}

.flight-card {
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.76);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: 0 18px 50px rgba(80, 125, 178, 0.14);
  backdrop-filter: blur(22px);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.flight-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 24px 64px rgba(80, 125, 178, 0.2);
}

.flight-card-header,
.flight-actions,
.flight-route {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.flight-card-header strong {
  margin-right: 10px;
  font-size: 18px;
}

.flight-card-header span,
.city-time span {
  color: #6b7689;
}

.flight-price {
  color: #ff6a00;
  font-size: 28px;
  font-weight: 900;
}

.flight-route {
  gap: 28px;
  margin: 26px 0;
}

.city-time {
  display: grid;
  min-width: 118px;
  gap: 6px;
}

.city-time.arrive {
  text-align: right;
}

.city-time strong {
  font-size: 34px;
  letter-spacing: -0.04em;
}

.route-line {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  color: #8b9bb2;
}

.route-line::before {
  position: absolute;
  right: 10px;
  left: 10px;
  height: 2px;
  background: linear-gradient(90deg, #8cc6ff, #c9d9ee);
  content: '';
}

.route-line span {
  position: relative;
  z-index: 1;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #2e8cff;
}

.route-line em {
  position: relative;
  z-index: 1;
  padding: 5px 12px;
  border-radius: 999px;
  background: #f5f9ff;
  font-size: 13px;
  font-style: normal;
  font-weight: 700;
}

.flight-actions {
  padding-top: 18px;
  border-top: 1px solid rgba(113, 135, 166, 0.12);
}

.empty-state {
  position: relative;
  z-index: 1;
  display: grid;
  justify-items: center;
  max-width: 620px;
  margin: 54px auto 0;
  text-align: center;
}

.empty-illustration {
  position: relative;
  width: 300px;
  height: 176px;
}

.radar {
  position: absolute;
  inset: 0 58px 0 66px;
  border: 1px solid rgba(58, 145, 255, 0.26);
  border-radius: 50%;
  background: repeating-radial-gradient(circle, rgba(58, 145, 255, 0.08) 0 1px, transparent 1px 28px);
}

.radar::before,
.radar::after {
  position: absolute;
  border-radius: 50%;
  background: rgba(111, 176, 255, 0.18);
  content: '';
}

.radar::before {
  inset: 34px;
}

.radar::after {
  inset: 62px;
}

.cloud {
  position: absolute;
  bottom: 14px;
  width: 120px;
  height: 34px;
  border-radius: 999px;
  background: linear-gradient(180deg, #ffffff, #ddebff);
  box-shadow: 0 14px 28px rgba(88, 142, 205, 0.18);
}

.cloud::before,
.cloud::after {
  position: absolute;
  bottom: 16px;
  border-radius: 50%;
  background: inherit;
  content: '';
}

.cloud::before {
  left: 28px;
  width: 42px;
  height: 42px;
}

.cloud::after {
  right: 24px;
  width: 56px;
  height: 56px;
}

.cloud-left {
  left: 34px;
}

.cloud-right {
  right: 24px;
  transform: scale(0.76);
}

.plane {
  position: absolute;
  top: 54px;
  left: 88px;
  color: #4f9fff;
  font-size: 92px;
  line-height: 1;
  text-shadow: 0 16px 22px rgba(56, 126, 216, 0.18);
  transform: rotate(-10deg);
}

.paper-plane {
  position: absolute;
  right: 34px;
  top: 82px;
  color: #45c2ff;
  font-size: 58px;
  transform: rotate(-16deg);
}

.empty-state h2 {
  margin: 6px 0 8px;
  color: #263652;
  font-size: 28px;
}

.empty-state p {
  margin: 0 0 24px;
  color: #728098;
  font-size: 16px;
}

.empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
}

.pager {
  display: flex;
  justify-content: center;
  margin-top: 34px;
}

@media (max-width: 900px) {
  .hero-search {
    padding: 28px;
  }

  .route-row,
  .action-row {
    grid-template-columns: 1fr;
  }

  .swap-button {
    justify-self: center;
    transform: rotate(90deg);
  }

  .swap-button:hover {
    transform: rotate(270deg) scale(1.04);
  }

  .search-button {
    width: 100%;
  }

  .date-carousel {
    display: flex;
    overflow-x: auto;
    padding: 12px;
  }

  .date-card {
    min-width: 82px;
  }

  .flight-route {
    align-items: stretch;
    flex-direction: column;
  }

  .city-time.arrive {
    text-align: left;
  }
}

@media (max-width: 560px) {
  .flight-page {
    padding: 24px 12px 44px;
  }

  .hero-search {
    border-radius: 28px;
    padding: 22px;
  }

  .city-input :deep(.el-input__inner),
  .city-time strong {
    font-size: 28px;
  }

  .empty-illustration {
    transform: scale(0.82);
  }
}
</style>
