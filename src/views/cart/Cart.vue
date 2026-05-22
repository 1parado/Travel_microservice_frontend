<template>
  <div class="page">
    <el-card class="panel">
      <div class="title">购物车</div>
      <el-table :data="items" stripe>
        <el-table-column prop="id" label="ID" />
        <el-table-column prop="targetType" label="类型" />
        <el-table-column prop="targetId" label="目标ID" />
        <el-table-column prop="quantity" label="数量" />
        <el-table-column label="操作" width="180">
          <template #default="s">
            <el-button type="danger" @click="remove(s.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top:12px">
        <el-button @click="clear">清空</el-button>
        <el-button type="primary" @click="checkout">结算</el-button>
      </div>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listCart, removeCart, clearCart, checkoutCart } from '../../api/cart'
import { ElMessage } from 'element-plus'

const router = useRouter()
const items = ref<any[]>([])

async function load(){ items.value = (await listCart()).data.data }
async function remove(id:number){ await removeCart(id); await load() }
async function clear(){ await clearCart(); await load() }
async function checkout(){ const r = await checkoutCart(); if (r.data.data.length){ ElMessage.success('已创建订单'); router.push('/order') } }
onMounted(load)
</script>
<style scoped>
.page{ max-width:960px; margin:0 auto }
.panel{ border-radius:12px }
.title{ font-weight:600; font-size:16px; margin-bottom:8px }
</style>