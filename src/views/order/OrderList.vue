<template>
  <section class="theme-page order-page">
    <div class="order-header">
      <div>
        <p class="eyebrow">Travel Orders</p>
        <h1>&#25105;&#30340;&#35746;&#21333;</h1>
        <span>&#32479;&#19968;&#26597;&#30475;&#33322;&#29677;&#12289;&#37202;&#24215;&#12289;&#26223;&#21306;&#12289;&#29992;&#36710;&#21644;&#39184;&#21381;&#35746;&#21333;</span>
      </div>
      <el-button type="primary" round @click="openMergePay">&#21512;&#24182;&#25903;&#20184;</el-button>
    </div>

    <div class="search-card order-filter-card">
      <el-form :inline="true" :model="f" @submit.prevent="load">
        <el-form-item label="&#35746;&#21333;&#31867;&#22411;">
          <el-select v-model="f.type" placeholder="&#20840;&#37096;&#31867;&#22411;" style="width: 168px">
            <el-option label="&#20840;&#37096;&#31867;&#22411;" value="" />
            <el-option label="&#33322;&#29677;" value="FLIGHT" />
            <el-option label="&#37202;&#24215;" value="HOTEL" />
            <el-option label="&#26223;&#21306;" value="SCENIC" />
            <el-option label="&#29992;&#36710;" value="CAR" />
            <el-option label="&#39184;&#21381;" value="RESTAURANT" />
          </el-select>
        </el-form-item>

        <el-form-item label="&#35746;&#21333;&#29366;&#24577;">
          <el-select v-model="f.status" placeholder="&#20840;&#37096;&#29366;&#24577;" style="width: 168px">
            <el-option label="&#20840;&#37096;&#29366;&#24577;" value="" />
            <el-option label="&#24453;&#25903;&#20184;" value="PENDING_PAYMENT" />
            <el-option label="&#24050;&#25903;&#20184;" value="PAID" />
            <el-option label="&#24050;&#30830;&#35748;" value="CONFIRMED" />
            <el-option label="&#24050;&#23436;&#25104;" value="COMPLETED" />
            <el-option label="&#24050;&#21462;&#28040;" value="CANCELLED" />
            <el-option label="&#36864;&#27454;&#20013;" value="REFUNDING" />
            <el-option label="&#24050;&#36864;&#27454;" value="REFUNDED" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" round @click="load">&#26597;&#35810;&#35746;&#21333;</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="order-table-card">
      <el-table :data="orders" @selection-change="onSelectionChange">
        <el-table-column type="selection" width="56" />
        <el-table-column prop="id" label="&#35746;&#21333;&#21495;" min-width="130" />
        <el-table-column label="&#31867;&#22411;" min-width="120">
          <template #default="scope">
            <span class="type-pill">{{ typeText(scope.row.type) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="&#29366;&#24577;" min-width="130">
          <template #default="scope">
            <OrderStatusTag :status="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column label="&#37329;&#39069;" min-width="130">
          <template #default="scope">
            <strong class="amount-text">&yen; {{ scope.row.totalPrice }}</strong>
          </template>
        </el-table-column>
        <el-table-column label="&#25805;&#20316;" width="300" fixed="right">
          <template #default="scope">
            <div class="table-actions">
              <el-button v-if="['PENDING_PAYMENT', 'UNPAID'].includes(scope.row.status)" type="primary" link @click="pay(scope.row.id)">&#25903;&#20184;</el-button>
              <el-button v-if="['PENDING_PAYMENT', 'UNPAID'].includes(scope.row.status)" type="info" link @click="openCancel(scope.row)">&#21462;&#28040;</el-button>
              <el-button v-if="['PAID', 'CONFIRMED'].includes(scope.row.status)" type="warning" link @click="openRefund(scope.row)">&#36864;&#27454;</el-button>
              <el-button v-if="scope.row.status === 'PAID'" type="success" link @click="confirm(scope.row.id)">&#30830;&#35748;</el-button>
              <el-button v-if="scope.row.status === 'CONFIRMED'" type="success" link @click="complete(scope.row.id)">&#23436;&#25104;</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="mergeDialog.visible" title="&#21512;&#24182;&#25903;&#20184;" width="420px" :close-on-click-modal="false">
      <el-form label-width="90px">
        <el-form-item label="&#25903;&#20184;&#26041;&#24335;">
          <el-select v-model="mergeDialog.method" style="width: 200px">
            <el-option label="&#25903;&#20184;&#23453;" value="ALIPAY" />
            <el-option label="&#24494;&#20449;&#25903;&#20184;" value="WECHAT" />
            <el-option label="&#38134;&#34892;&#21345;" value="CARD" />
            <el-option label="&#20313;&#39069;" value="BALANCE" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="mergeDialog.visible = false">&#21462;&#28040;</el-button>
        <el-button type="primary" @click="submitMerge">&#30830;&#23450;</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="cancelDialog.visible" title="&#21462;&#28040;&#35746;&#21333;" width="400px">
      <el-form>
        <el-form-item label="&#21462;&#28040;&#21407;&#22240;">
          <el-input v-model="cancelDialog.reason" placeholder="&#35831;&#36755;&#20837;&#21462;&#28040;&#21407;&#22240;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancelDialog.visible = false">&#20851;&#38381;</el-button>
        <el-button type="primary" @click="submitCancel">&#30830;&#23450;&#21462;&#28040;</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="refundDialog.visible" title="&#30003;&#35831;&#36864;&#27454;" width="400px">
      <el-form>
        <el-form-item label="&#36864;&#27454;&#21407;&#22240;">
          <el-input v-model="refundDialog.reason" placeholder="&#35831;&#36755;&#20837;&#36864;&#27454;&#21407;&#22240;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="refundDialog.visible = false">&#20851;&#38381;</el-button>
        <el-button type="primary" @click="submitRefund">&#30830;&#23450;&#36864;&#27454;</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { listOrders, payOrder, cancelOrder, refundOrder, confirmOrder, completeOrder } from '../../api/order'
import OrderStatusTag from '../../components/OrderStatusTag.vue'
import { createPayment } from '../../api/payment'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const orders = ref<any[]>([])
const selected = ref<any[]>([])
const router = useRouter()
const f = reactive({ type: '', status: '' })

const typeMap: Record<string, string> = {
  FLIGHT: '\u822a\u73ed',
  HOTEL: '\u9152\u5e97',
  SCENIC: '\u666f\u533a',
  CAR: '\u7528\u8f66',
  RESTAURANT: '\u9910\u5385'
}

function typeText(type: string) {
  return typeMap[type] || type || '-'
}

async function load() {
  const params: any = {}
  if (f.type) params.type = f.type
  if (f.status) params.status = f.status

  const res = await listOrders(params)
  orders.value = res.data.data
}

async function pay(id: number) {
  try {
    await payOrder(id)
    ElMessage.success('\u652f\u4ed8\u6210\u529f')
    await load()
  } catch (error) {
    console.error('Pay order failed', error)
  }
}

const cancelDialog = reactive({ visible: false, orderId: 0, reason: '' })
function openCancel(row: any) {
  cancelDialog.orderId = row.id
  cancelDialog.reason = ''
  cancelDialog.visible = true
}
async function submitCancel() {
  if (!cancelDialog.reason) return ElMessage.warning('\u8bf7\u8f93\u5165\u53d6\u6d88\u539f\u56e0')
  await cancelOrder(cancelDialog.orderId, cancelDialog.reason)
  ElMessage.success('\u8ba2\u5355\u5df2\u53d6\u6d88')
  cancelDialog.visible = false
  await load()
}

const refundDialog = reactive({ visible: false, orderId: 0, reason: '' })
function openRefund(row: any) {
  refundDialog.orderId = row.id
  refundDialog.reason = ''
  refundDialog.visible = true
}
async function submitRefund() {
  if (!refundDialog.reason) return ElMessage.warning('\u8bf7\u8f93\u5165\u9000\u6b3e\u539f\u56e0')
  await refundOrder(refundDialog.orderId, refundDialog.reason)
  ElMessage.success('\u9000\u6b3e\u7533\u8bf7\u5df2\u63d0\u4ea4')
  refundDialog.visible = false
  await load()
}

async function confirm(id: number) {
  await confirmOrder(id)
  ElMessage.success('\u8ba2\u5355\u5df2\u786e\u8ba4')
  await load()
}

async function complete(id: number) {
  await completeOrder(id)
  ElMessage.success('\u8ba2\u5355\u5df2\u5b8c\u6210')
  await load()
}

function openMergePay() {
  const ids = selectedIds()
  if (!ids.length) return ElMessage.warning('\u8bf7\u9009\u62e9\u5f85\u652f\u4ed8\u8ba2\u5355')
  mergeDialog.visible = true
}

function selectedIds() {
  return selected.value.filter(o => ['UNPAID', 'PENDING_PAYMENT'].includes(o.status)).map(o => o.id)
}

const mergeDialog = reactive({
  visible: false,
  method: 'ALIPAY' as 'ALIPAY' | 'WECHAT' | 'CARD' | 'BALANCE'
})

async function submitMerge() {
  const ids = selectedIds()
  if (!ids.length) {
    mergeDialog.visible = false
    return
  }
  const res = await createPayment(ids, mergeDialog.method)
  const pid = res.data.data.id

  mergeDialog.visible = false
  router.push(`/payment/${pid}`)
}

function onSelectionChange(rows: any[]) {
  selected.value = rows
}

onMounted(load)
</script>

<style scoped>
.order-page { padding-top: 34px; }
.order-header { display: flex; align-items: end; justify-content: space-between; gap: 24px; max-width: 1120px; margin: 0 auto 22px; }
.eyebrow { margin: 0 0 8px; color: #1677ff; font-size: 13px; font-weight: 950; letter-spacing: 0.08em; text-transform: uppercase; }
.order-header h1 { margin: 0; color: #1d2b46; font-size: 36px; font-weight: 950; letter-spacing: -0.05em; }
.order-header span { display: block; margin-top: 8px; color: #718096; font-weight: 700; }
.order-filter-card { margin-bottom: 22px !important; }
.order-filter-card :deep(.el-form) { display: flex; flex-wrap: wrap; align-items: end; gap: 12px 18px; }
.order-filter-card :deep(.el-form-item) { margin: 0; }
.order-table-card { max-width: 1120px; margin: 0 auto; border: 1px solid rgba(255, 255, 255, 0.78); border-radius: 28px; background: rgba(255, 255, 255, 0.8); box-shadow: 0 24px 70px rgba(91, 125, 171, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.86); overflow: hidden; backdrop-filter: blur(24px) saturate(150%); }
.order-table-card :deep(.el-table) { width: 100%; border-radius: 28px; background: transparent; --el-table-header-bg-color: rgba(248, 251, 255, 0.82); --el-table-tr-bg-color: transparent; --el-table-row-hover-bg-color: rgba(235, 244, 255, 0.72); --el-table-border-color: rgba(121, 139, 165, 0.12); }
.order-table-card :deep(.el-table__inner-wrapper::before) { display: none; }
.order-table-card :deep(th.el-table__cell) { height: 58px; color: #4a5870; font-size: 14px; font-weight: 900; background: rgba(248, 251, 255, 0.92) !important; }
.order-table-card :deep(td.el-table__cell) { height: 64px; color: #526078; font-size: 14px; font-weight: 700; border-bottom: 1px solid rgba(121, 139, 165, 0.1); }
.order-table-card :deep(.el-checkbox__inner) { border-radius: 5px; border-color: #c9d5e6; }
.type-pill { display: inline-flex; align-items: center; min-height: 28px; padding: 0 12px; border-radius: 999px; color: #176fff; background: #edf6ff; font-weight: 900; }
.amount-text { color: #1677ff; font-size: 16px; font-weight: 950; }
.table-actions { display: flex; flex-wrap: wrap; gap: 4px 10px; align-items: center; }
.table-actions :deep(.el-button) { margin-left: 0; font-weight: 900; }

.table-actions :deep(.el-button.is-link) {
  min-height: auto !important;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  font-weight: 900;
}

.table-actions :deep(.el-button--primary.is-link) {
  color: #1677ff !important;
}

.table-actions :deep(.el-button--info.is-link) {
  color: #64748b !important;
}

.table-actions :deep(.el-button--warning.is-link) {
  color: #f59e0b !important;
}

.table-actions :deep(.el-button--success.is-link) {
  color: #22c55e !important;
}

.table-actions :deep(.el-button.is-link:hover) {
  opacity: 0.78;
  text-decoration: underline;
}

@media (max-width: 720px) { .order-header { align-items: flex-start; flex-direction: column; } .order-header h1 { font-size: 30px; } }
</style>
