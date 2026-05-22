<template>
  <div class="group-buy-join">
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="5" animated />
    </div>

    <el-empty v-else-if="!groupBuy || !rule" description="拼团不存在或已失效" />

    <el-card v-else class="gb-card">
      <div class="header">
        <div class="title">拼团详情</div>
        <el-tag :type="statusType">{{ statusText }}</el-tag>
      </div>

      <div class="info">
        <h3>{{ rule.description }}</h3>
        <p class="discount">享受 {{ (rule.discountRate * 10).toFixed(1) }} 折优惠</p>
        <p>当前人数: {{ groupBuy.currentSize }} / {{ rule.requiredSize }}</p>
        <el-progress :percentage="percentage" :status="progressStatus" />
      </div>

      <div class="actions">
        <el-button 
          v-if="canJoin" 
          type="primary" 
          size="large" 
          @click="handleJoin"
          :loading="joinLoading"
        >
          立即加入
        </el-button>
        <el-button 
          v-else-if="isMember" 
          type="success" 
          size="large" 
          @click="handleShare"
        >
          邀请好友
        </el-button>
        <el-button v-else disabled size="large">
          {{ statusText }}
        </el-button>
        <div style="margin-top: 12px; text-align: center;">
          <el-link type="primary" @click="goToProduct">查看产品详情</el-link>
        </div>
      </div>
    </el-card>

    <el-dialog v-model="shareDialog.visible" title="邀请好友" width="400px">
      <div style="text-align: center;">
        <p>复制链接邀请好友加入：</p>
        <el-input v-model="shareDialog.url" readonly>
          <template #append>
            <el-button @click="copyLink">复制</el-button>
          </template>
        </el-input>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getGroupBuy, joinGroupBuy, getGroupBuyRule, checkIsMember } from '../../api/groupBuy'
import { generateShortLink } from '../../api/shortLink'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../../store/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const groupBuy = ref<any>(null)
const rule = ref<any>(null)
const loading = ref(true)
const joinLoading = ref(false)
const shareDialog = reactive({ visible: false, url: '' })

const percentage = computed(() => {
  if (!groupBuy.value || !rule.value) return 0
  return Math.min(100, (groupBuy.value.currentSize / rule.value.requiredSize) * 100)
})

const progressStatus = computed(() => {
  if (groupBuy.value?.status === 'SUCCESS') return 'success'
  if (groupBuy.value?.status === 'FAIL') return 'exception'
  return ''
})

const statusType = computed(() => {
  const map: any = { ONGOING: 'primary', SUCCESS: 'success', FAIL: 'danger' }
  return map[groupBuy.value?.status] || 'info'
})

const statusText = computed(() => {
  const map: any = { ONGOING: '拼团中', SUCCESS: '拼团成功', FAIL: '拼团失败' }
  return map[groupBuy.value?.status] || '未知状态'
})

const isMember = ref(false)

const canJoin = computed(() => {
  return groupBuy.value?.status === 'ONGOING' && !isMember.value
})

onMounted(async () => {
  const id = Number(route.params.id)
  try {
    const res = await getGroupBuy(id)
    groupBuy.value = res.data.data
    
    if (groupBuy.value.ruleId) {
      const ruleRes = await getGroupBuyRule(groupBuy.value.ruleId)
      rule.value = ruleRes.data.data
    }

    // Check if I am member
    if (auth.isAuthenticated) {
      const memberRes = await checkIsMember(id)
      isMember.value = memberRes.data.data
    }
  } catch (e) {
    ElMessage.error('获取拼团信息失败')
  } finally {
    loading.value = false
  }
})

async function handleJoin() {
  if (!auth.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  
  joinLoading.value = true
  try {
    await joinGroupBuy(groupBuy.value.id)
    ElMessage.success('加入拼团成功')
    isMember.value = true
    // Refresh
    const res = await getGroupBuy(groupBuy.value.id)
    groupBuy.value = res.data.data
  } catch (e: any) {
    if (e.response?.data?.msg === '已加入该拼团') {
      isMember.value = true
      ElMessage.info('您已加入该拼团')
    } else {
      ElMessage.error(e.response?.data?.msg || '加入失败')
    }
  } finally {
    joinLoading.value = false
  }
}

async function handleShare() {
  try {
    // Generate short link for current page
    // Target: current page URL
    const targetUrl = window.location.href
    const res = await generateShortLink(targetUrl)
    const code = res.data.data
    // Construct short link URL (assuming frontend handles short links or backend redirect)
    // Here we just use the code as query param or special route.
    // Ideally we have a short link service like http://short.url/CODE
    // But let's assume we just share the current URL with a ref code?
    // User asked for "Short Link Sharing".
    // If we implemented backend short link service that redirects, we should give that URL.
    // Let's assume our app has a route /s/:code that handles redirection or we just show the code.
    // Let's assume the backend returns the code, and we form a URL: window.location.origin + '/s/' + code
    shareDialog.url = `${window.location.origin}/s/${code}`
    shareDialog.visible = true
  } catch (e) {
    ElMessage.error('生成分享链接失败')
  }
}

function copyLink() {
  navigator.clipboard.writeText(shareDialog.url).then(() => {
    ElMessage.success('复制成功')
  }).catch(() => {
    ElMessage.error('复制失败')
  })
}

function goToProduct() {
  if (!rule.value) return
  const type = rule.value.type
  const id = rule.value.targetId
  if (type === 'HOTEL') router.push(`/hotel/${id}`)
  else if (type === 'SCENIC') router.push(`/scenic/${id}`)
  else if (type === 'CAR') router.push(`/car/${id}`)
  else if (type === 'RESTAURANT') router.push(`/restaurant/${id}`)
}
</script>

<style scoped>
.group-buy-join {
  display: flex;
  justify-content: center;
  padding: 40px;
}
.gb-card {
  width: 400px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.title {
  font-size: 20px;
  font-weight: bold;
}
.info {
  text-align: center;
  margin-bottom: 30px;
}
.discount {
  color: #f56c6c;
  font-size: 24px;
  font-weight: bold;
  margin: 10px 0;
}
.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
