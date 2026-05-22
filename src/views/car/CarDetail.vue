<template>
  <el-card class="panel" v-if="car">
    <div class="title">{{ car.carType }} · {{ car.seats }}座</div>
    <div class="sub">¥{{ car.pricePerDay }}/天</div>
    <div class="desc">{{ car.description }}</div>
    <div style="margin-top:12px">
      <el-button type="primary" @click="openDialog">预约</el-button>
      <el-button style="margin-left:8px" @click="addFav">收藏</el-button>
      <el-button style="margin-left:8px" @click="addCartItem">加入购物车</el-button>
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

  <el-dialog v-model="dialog.visible" title="预约用车" width="420px" :close-on-click-modal="false">
    <el-form :model="dialog.form" label-width="90px">
      <el-form-item label="车型">
        <el-input v-model="dialog.form.carType" disabled />
      </el-form-item>
      <el-form-item label="天数">
        <el-input-number v-model="dialog.form.days" :min="1" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialog.visible=false">取消</el-button>
      <el-button type="primary" @click="submit">下单</el-button>
    </template>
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

  <CommentSection v-if="car" :type="'CAR'" :target-id="car.id" />
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCar } from '../../api/car'
import { createCarOrder } from '../../api/order'
import CommentSection from '../../components/CommentSection.vue'
import { toggleFavorite } from '../../api/favorite'
import { addCart } from '../../api/cart'
import { listGroupBuyRules, initiateGroupBuy } from '../../api/groupBuy'
import { generateShortLink } from '../../api/shortLink'

const route = useRoute()
const router = useRouter()
const car = ref<any>(null)
const groupBuyRules = ref<any[]>([])
const dialog = reactive({ visible: false, form: { carId: 0, carType: '', days: 1 } })
const gbDialog = reactive({ visible: false, data: null as any, shareUrl: '' })

onMounted(async () => {
  const id = Number(route.params.id)
  car.value = (await getCar(id)).data.data
  
  // Load group buy rules
  try {
    const gbRes = await listGroupBuyRules('CAR', id)
    groupBuyRules.value = gbRes.data.data
  } catch (e) {
    console.error('Failed to load group buy rules', e)
  }
})

function openDialog(){
  dialog.form.carId = car.value.id
  dialog.form.carType = car.value.carType
  dialog.form.days = 1
  dialog.visible = true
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

async function submit(){
  const token = localStorage.getItem('token')
  if (!token) { ElMessage.warning('请先登录'); router.push('/login'); return }
  await createCarOrder(dialog.form.carId, dialog.form.days)
  ElMessage.success('下单成功')
  dialog.visible = false
  router.push('/order')
}

async function addFav(){ if (!car.value) return; await toggleFavorite('CAR', car.value.id) }
async function addCartItem(){ if (!car.value) return; await addCart('CAR', car.value.id, 1, { days: 1 }) }
</script>
<style scoped>
.panel{ border-radius:12px; margin-bottom: 20px; }
.title{ font-weight:600; font-size:16px }
.sub{ color:#606266; margin-top:4px }
.desc{ color:#909399; margin-top:4px }
.section {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 16px;
  border-left: 4px solid #409eff;
  padding-left: 10px;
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