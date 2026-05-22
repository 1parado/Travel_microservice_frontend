<template>
  <div class="membership-container">
    <div class="page-wrapper">

      <!-- 页面标题 -->
      <div class="page-header">
        <h1>我的会员</h1>
        <p>尊享专属权益 · 积分永不过期</p>
      </div>

      <!-- 当前会员卡 - 大气渐变卡 -->
      <div class="current-card" v-if="me">
        <div class="card-gradient" :class="`level-${me.levelId}`">
          <div class="card-content">
            <div class="level-badge">
              <el-icon><StarFilled /></el-icon>
            </div>
            <div class="level-info">
              <h2>{{ levelName(me.levelId) }}</h2>
              <p>当前等级 · {{ me.points }} 积分</p>
            </div>
            <div class="progress-section">
              <div class="progress-text">
                <span>距下一级还差</span>
                <span class="highlight">{{ nextLevelPoints }} 积分</span>
              </div>
              <el-progress
                  :percentage="progressPercent"
                  :stroke-width="12"
                  :show-text="false"
                  class="custom-progress"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 等级体系 - 横向滑动大卡片 -->
      <div class="section-title">会员等级权益</div>
      <div class="levels-scroll">
        <div
            v-for="lv in levels"
            :key="lv.id"
            class="level-item"
            :class="{ 'current': me && lv.id === me.levelId, 'achieved': me && lv.minPoints <= me.points }"
        >
          <div class="level-header">
            <div class="level-icon" :class="`icon-${lv.id}`">
              <el-icon v-if="lv.id === 1"><Star /></el-icon>
              <el-icon v-else-if="lv.id === 2"><Trophy /></el-icon>
              <el-icon v-else-if="lv.id === 3"><Crown /></el-icon>
              <el-icon v-else><Medal /></el-icon>
            </div>
            <div>
              <h3>{{ lv.name }}</h3>
              <p class="discount">{{ (Number(lv.discountRate) * 100).toFixed(0) }}% 专属折扣</p>
            </div>
          </div>
          <div class="points-required">
            {{ lv.minPoints === 0 ? '新用户即享' : `≥ ${lv.minPoints} 积分` }}
          </div>
          <div class="status-tag" v-if="me">
            <el-tag v-if="lv.id === me.levelId" type="primary" size="small" round>当前等级</el-tag>
            <el-tag v-else-if="lv.minPoints > me.points" type="info" size="small" round>未解锁</el-tag>
            <el-tag v-else type="success" size="small" round>已达成</el-tag>
          </div>
        </div>
      </div>

      <!-- 空状态（未登录或无数据） -->
      <div v-if="!me" class="empty-state">
        <el-icon><User /></el-icon>
        <p>请先登录查看会员信息</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { getMyMembership, listLevels } from '../../api/membership'

const me = ref<any>(null)
const levels = ref<any[]>([])

const levelName = (id: number) => {
  const lv = levels.value.find(l => l.id === id)
  return lv ? lv.name : '普通会员'
}

// 计算下一级所需积分
const nextLevelPoints = computed(() => {
  if (!me.value || !levels.value.length) return 0
  const next = levels.value.find(l => l.minPoints > me.value.points)
  return next ? next.minPoints - me.value.points : 0
})

// 进度条百分比
const progressPercent = computed(() => {
  if (!me.value || !levels.value.length) return 0
  const current = levels.value.find(l => l.id === me.value.levelId)
  const next = levels.value.find(l => l.minPoints > me.value.points)
  if (!next || !current) return 100
  const total = next.minPoints - (current.minPoints || 0)
  const earned = me.value.points - (current.minPoints || 0)
  return Math.min(100, Math.round((earned / total) * 100))
})

onMounted(async () => {
  try {
    const [levelRes, meRes] = await Promise.all([
      listLevels(),
      getMyMembership()
    ])
    levels.value = levelRes.data.data || []
    me.value = meRes.data.data || null
  } catch (err) {
    console.log('会员信息加载失败', err)
  }
})
</script>

<style scoped>
* {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif;
}

/* 主容器 - 纯白极简 */
.membership-container {
  min-height: 100vh;
  background: #fafafa;
}

.page-wrapper {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* 标题 */
.page-header {
  text-align: center;
  margin-bottom: 48px;
}

.page-header h1 {
  font-size: 38px;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0 0 12px;
}

.page-header p {
  font-size: 18px;
  color: #86868b;
}

/* 当前会员大卡 */
.current-card {
  margin-bottom: 48px;
}

.card-gradient.level-1 { background: linear-gradient(135deg, #8e8e93, #aeaeae); }
.card-gradient.level-2 { background: linear-gradient(135deg, #ff9500, #ffcc00); }
.card-gradient.level-3 { background: linear-gradient(135deg, #007aff, #5856d6); }
.card-gradient.level-4 { background: linear-gradient(135deg, #ff2d55, #ff9500); }

.card-content {
  background: white;
  border-radius: 30px;
  padding: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px;
}

.level-badge {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 36px;
}

.level-info h2 {
  font-size: 30px;
  font-weight: 700;
  margin: 0 0 8px;
  color: #1d1d1f;
}

.level-info p {
  font-size: 18px;
  color: #666;
  margin: 0;
}

.progress-section {
  flex: 1;
  min-width: 280px;
}

.progress-text {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 16px;
  color: #666;
}

.highlight {
  font-weight: 600;
  color: #007aff;
}

.custom-progress :deep(.el-progress-bar__inner) {
  border-radius: 8px;
  background: linear-gradient(90deg, #007aff, #5856d6);
}

.custom-progress :deep(.el-progress-bar__outer) {
  border-radius: 8px;
  background: #e5e5ea;
}

/* 等级横向滑动区 */
.section-title {
  font-size: 24px;
  font-weight: 600;
  color: #1d1d1f;
  margin: 0 0 24px;
  padding-left: 8px;
}

.levels-scroll {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding: 8px;
  scrollbar-width: none;
}

.levels-scroll::-webkit-scrollbar {
  display: none;
}

.level-item {
  background: white;
  border-radius: 24px;
  padding: 24px;
  width: 300px;
  flex-shrink: 0;
  box-shadow: 0 8px 32px rgba(0,0,0,0.08);
  border: 2px solid transparent;
  transition: all 0.4s ease;
}

.level-item.current {
  border-color: #007aff;
  box-shadow: 0 12px 40px rgba(0,122,255,0.25);
  transform: translateY(-4px);
}

.level-item.achieved:not(.current) {
  opacity: 0.9;
}

.level-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.level-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.icon-1 { background: #8e8e93; }
.icon-2 { background: #ff9500; }
.icon-3 { background: #007aff; }
.icon-4 { background: #ff2d55; }

.level-item h3 {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 6px;
}

.discount {
  font-size: 18px;
  font-weight: 700;
  color: #ff2d55;
  margin: 0;
}

.points-required {
  font-size: 15px;
  color: #666;
  margin: 16px 0;
}

.status-tag {
  margin-top: 12px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 120px 20px;
  color: #8e8e93;
  font-size: 18px;
}

.empty-state .el-icon {
  font-size: 64px;
  margin-bottom: 20px;
}
</style>