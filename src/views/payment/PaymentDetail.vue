<template>
  <div class="page">
    <el-card class="panel" v-if="p">
      <div class="title">支付单 #{{ p.id }}</div>
      <div>原始金额：¥{{ p.amount }}</div>
      <div>折扣金额：¥{{ p.discount }}</div>
      <div>实付金额：¥{{ p.finalAmount }}</div>
      <div>支付方式：{{ methodLabel(p.method) }}</div>
      <div>状态：{{ p.status }}</div>
      <div style="margin-top:12px">
        <el-button type="success" @click="doPay" :disabled="p.status!=='PENDING'">立即支付</el-button>
        <el-button style="margin-left:8px" @click="openPlan" :disabled="p.status!=='PENDING'">创建分期</el-button>
      </div>
    </el-card>

    <el-card class="panel">
      <div class="title">关联订单</div>
      <el-table :data="orders" stripe>
        <el-table-column prop="id" label="订单号" />
        <el-table-column prop="type" label="类型" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="totalPrice" label="金额" />
      </el-table>
    </el-card>

    <el-card v-if="plan" class="panel">
      <div class="title">分期计划 #{{ plan.id }}（{{ plan.status }}）</div>
      <el-table :data="items" stripe>
        <el-table-column prop="seq" label="期次" />
        <el-table-column prop="dueDate" label="到期日" />
        <el-table-column prop="amount" label="金额" />
        <el-table-column prop="status" label="状态" />
      </el-table>
      <div style="margin-top:12px">
        <el-button type="primary" @click="payNext" :disabled="!items.some(i=>i.status==='UNPAID')">支付下一期</el-button>
      </div>
    </el-card>

    <el-dialog v-model="planDialog.visible" title="创建分期" width="420px" :close-on-click-modal="false">
      <el-form :model="planDialog.form" label-width="90px">
        <el-form-item label="期数"><el-input-number v-model="planDialog.form.terms" :min="2" /></el-form-item>
        <el-form-item label="间隔天数"><el-input-number v-model="planDialog.form.intervalDays" :min="7" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="planDialog.visible=false">取消</el-button>
        <el-button type="primary" @click="createPlan">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { getPayment, listPaymentOrders, payPayment, createInstallment, listPlanItems, getPaymentPlan, payPlanNext } from '../../api/payment'

const route = useRoute()
const p = ref<any>(null)
const orders = ref<any[]>([])
const plan = ref<any>(null)
const items = ref<any[]>([])

function methodLabel(m:string){ return m==='ALIPAY'?'支付宝':m==='WECHAT'?'微信支付':m==='CARD'?'银行卡':'余额' }

async function load(){
  const id = Number(route.params.id)
  p.value = (await getPayment(id)).data.data
  orders.value = (await listPaymentOrders(id)).data.data
  plan.value = (await getPaymentPlan(id)).data.data
  if (plan.value) items.value = (await listPlanItems(plan.value.id)).data.data
}

async function doPay(){ await payPayment(p.value.id); await load() }

const planDialog = reactive({ visible:false, form:{ terms:3, intervalDays:30 } })
function openPlan(){ planDialog.visible = true }
async function createPlan(){ const res = await createInstallment(p.value.id, planDialog.form.terms, planDialog.form.intervalDays); plan.value = res.data.data; items.value = (await listPlanItems(plan.value.id)).data.data; planDialog.visible = false }
async function payNext(){ if (!plan.value) return; await payPlanNext(plan.value.id); await load() }
async function fetchItems(){ items.value = (await listPlanItems(plan.value.id)).data.data }

onMounted(load)
</script>
<style scoped>
.page{ max-width:960px; margin:0 auto }
.panel{ border-radius:12px; margin-bottom:12px }
.title{ font-weight:600; font-size:16px; margin-bottom:8px }
</style>