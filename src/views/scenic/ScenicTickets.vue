<template>
  <el-card class="panel">
    <div class="section">门票</div>
    <el-table :data="tickets" stripe>
      <el-table-column prop="ticketName" label="名称" />
      <el-table-column prop="price" label="价格" />
      <el-table-column prop="stock" label="库存" />
      <el-table-column label="操作" width="160">
        <template #default="s">
          <el-button type="primary" plain @click="openDialog(s.row)">购买</el-button>
          <el-button style="margin-left:8px" @click="addFav(s.row)">收藏</el-button>
          <el-button style="margin-left:8px" @click="addCartItem(s.row)">加入购物车</el-button>
        </template>
      </el-table-column>
    </el-table>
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

  <el-dialog v-model="dialog.visible" title="购买门票" width="420px" :close-on-click-modal="false">
    <el-form :model="dialog.form" label-width="90px">
      <el-form-item label="门票">
        <el-input v-model="dialog.form.ticketName" disabled />
      </el-form-item>
      <el-form-item label="数量">
        <el-input-number v-model="dialog.form.quantity" :min="1" />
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

  <CommentSection :type="'SCENIC'" :target-id="Number(route.params.id)" />
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { listTickets } from '../../api/scenic'
import { createScenicOrder } from '../../api/order'
import CommentSection from '../../components/CommentSection.vue'
import { toggleFavorite } from '../../api/favorite'
import { addCart } from '../../api/cart'
import { listGroupBuyRules, initiateGroupBuy } from '../../api/groupBuy'
import { generateShortLink } from '../../api/shortLink'

const route = useRoute()
const router = useRouter()
const tickets = ref<any[]>([])
const groupBuyRules = ref<any[]>([])
const dialog = reactive({ visible: false, form: { ticketId: 0, ticketName: '', quantity: 1 } })
const gbDialog = reactive({ visible: false, data: null as any, shareUrl: '' })

onMounted(async () => {
  const id = Number(route.params.id)
  tickets.value = (await listTickets(id)).data.data
  
  // Load group buy rules
  try {
    const gbRes = await listGroupBuyRules('SCENIC', id)
    groupBuyRules.value = gbRes.data.data
  } catch (e) {
    console.error('Failed to load group buy rules', e)
  }
})

function openDialog(row:any){
  dialog.form.ticketId = row.id
  dialog.form.ticketName = row.ticketName
  dialog.form.quantity = 1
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
  await createScenicOrder(dialog.form.ticketId, dialog.form.quantity)
  ElMessage.success('下单成功')
  dialog.visible = false
  router.push('/order')
}

async function addFav(row:any){ await toggleFavorite('SCENIC', row.id) }
async function addCartItem(row:any){ await addCart('SCENIC', row.id, 1) }
</script>

<style scoped>
.panel {
  margin-bottom: 20px;
}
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
