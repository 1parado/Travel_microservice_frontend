<template>
  <div class="community-container">
    <!-- 纯白极简背景 -->
    <div class="page-wrapper">

      <!-- 顶部标题 + 搜索栏 -->
      <div class="header-section">
        <h1 class="page-title">社区游记</h1>
        <p class="page-subtitle">真实用户分享 · 全球旅行攻略</p>

        <!-- 悬浮毛玻璃搜索栏 -->
        <div class="search-bar">
          <div class="search-inputs">
            <el-input
                v-model="f.city"
                placeholder="搜索城市（如 上海、东京、巴黎）"
                clearable
                class="capsule-input"
            />
            <el-input
                v-model="f.tag"
                placeholder="标签（如 美食、自驾、亲子）"
                clearable
                class="capsule-input"
                style="margin-left: 12px"
            />
          </div>
          <div class="search-actions">
            <el-button type="primary" class="search-btn" @click="load">
              <el-icon><Search /></el-icon>
            </el-button>
            <el-button class="create-btn" @click="goCreate">
              <el-icon><EditPen /></el-icon>
              写游记
            </el-button>
          </div>
        </div>
      </div>

      <!-- 游记网格 -->
      <div class="posts-grid" v-if="items.length">
        <div
            v-for="p in items"
            :key="p.id"
            class="post-card"
            @click="goDetail(p.id)"
        >
          <!-- 封面图 + 渐变遮罩 -->
          <div class="post-cover">
            <img
                :src="p.cover || firstImage(p.images) || 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80'"
                alt="cover"
            />
            <div class="cover-overlay">
              <h3 class="post-title">{{ p.title }}</h3>
              <div class="post-meta">
                <div class="author">
                  <img :src="p.authorAvatar || 'https://cdn.jsdelivr.net/gh/xunlu1618/img/avatar-default.png'" class="avatar" />
                  <span>{{ p.authorName || '旅人' }}</span>
                </div>
                <div class="stats">
                  <span><el-icon><View /></el-icon> {{ p.views || 0 }}</span>
                  <span><el-icon><ChatLineSquare /></el-icon> {{ p.comments || 0 }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部信息条 -->
          <div class="post-info">
            <div class="location-tags">
              <el-tag size="small" type="info" effect="plain">
                <el-icon><Location /></el-icon> {{ p.city || '未知城市' }}
              </el-tag>
              <el-tag
                  v-for="tag in parseTags(p.tags)"
                  :key="tag"
                  size="small"
                  class="tag-item"
              >
                {{ tag }}
              </el-tag>
            </div>
            <div class="post-date">{{ formatDate(p.createdAt) }}</div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <img src="https://cdn.jsdelivr.net/gh/xunlu1618/img/no-post.svg" alt="暂无游记" width="140">
        <p>暂无相关游记</p>
        <span>换个关键词试试，或成为第一个分享的人</span>
        <el-button type="primary" class="mt-20" @click="goCreate">
          <el-icon><EditPen /></el-icon>
          发布我的第一篇游记
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { listPosts } from '../../api/post'
import { Search, EditPen, Location, View, ChatLineSquare } from '@element-plus/icons-vue'

const router = useRouter()
const items = ref<any[]>([])
const f = reactive({ city: '', tag: '' })

async function load() {
  const res = await listPosts({
    page: 1,
    size: 12,
    city: f.city || undefined,
    tag: f.tag || undefined
  })
  items.value = res.data.data.items || []
}

function goCreate() {
  router.push('/community/create')
}

function goDetail(id: number) {
  router.push(`/community/${id}`)
}

function parseTags(tags: string) {
  try {
    const arr = JSON.parse(tags || '[]')
    return Array.isArray(arr) ? arr.slice(0, 3) : []
  } catch {
    return tags ? tags.split(',').slice(0, 3) : []
  }
}

function firstImage(images: string) {
  try {
    const arr = JSON.parse(images || '[]')
    return Array.isArray(arr) && arr.length ? arr[0] : ''
  } catch {
    return ''
  }
}

function formatDate(date: string) {
  if (!date) return ''
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days} 天前`
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

onMounted(() => {
  load()
})
</script>

<style scoped>
* {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif;
}

/* 主容器 */
.community-container {
  min-height: 100vh;
  background: #fafafa;
}

.page-wrapper {
  max-width: 1320px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* 标题区 */
.header-section {
  text-align: center;
  margin-bottom: 48px;
}

.page-title {
  font-size: 40px;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0 0 12px;
}

.page-subtitle {
  font-size: 18px;
  color: #86868b;
  margin: 0 0 40px;
}

/* 悬浮搜索栏 */
.search-bar {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-radius: 28px;
  padding: 24px;
  margin: 0 60px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
}

.search-inputs {
  display: flex;
  align-items: center;
}

.capsule-input :deep(.el-input__wrapper) {
  border-radius: 50px !important;
  height: 56px !important;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.08);
  background: white !important;
  font-size: 17px;
}

.search-actions {
  display: flex;
  gap: 12px;
}

.search-btn {
  width: 56px;
  height: 56px;
  border-radius: 50% !important;
  background: #007aff !important;
  border: none !important;
}

.create-btn {
  height: 56px;
  border-radius: 28px !important;
  background: linear-gradient(90deg, #ff2d55, #ff9500) !important;
  border: none !important;
  color: white;
  font-weight: 600;
  padding: 0 28px !important;
}

/* 游记网格 */
.posts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 32px;
}

/* 单篇游记卡片 */
.post-card {
  background: white;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  cursor: pointer;
}

.post-card:hover {
  transform: translateY(-16px) scale(1.02);
  box-shadow: 0 32px 64px rgba(0, 0, 0, 0.18);
}

.post-cover {
  position: relative;
  height: 240px;
  overflow: hidden;
}

.post-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.post-card:hover img {
  transform: scale(1.1);
}

.cover-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 32px 24px 24px;
  background: linear-gradient(180deg, transparent, rgba(0,0,0,0.8));
  color: white;
}

.post-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 12px;
  line-height: 1.3;
}

.post-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.author {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid white;
}

.stats {
  display: flex;
  gap: 16px;
  color: rgba(255,255,255,0.9);
}

.stats span {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 底部信息 */
.post-info {
  padding: 20px 24px;
  background: white;
}

.location-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.tag-item {
  background: rgba(0, 122, 255, 0.1);
  border: none;
  color: #007aff;
  border-radius: 12px;
}

.post-date {
  font-size: 14px;
  color: #aaa;
  text-align: right;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 120px 20px;
  color: #8e8e93;
}

.empty-state p {
  font-size: 20px;
  font-weight: 600;
  margin: 24px 0 8px;
}

.empty-state span {
  font-size: 16px;
  display: block;
  margin-bottom: 20px;
}

.mt-20 { margin-top: 20px; }
</style>
