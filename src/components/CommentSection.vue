<template>
  <el-card class="panel">
    <div class="section">用户评论</div>
    <el-form :model="form" label-width="80px" @submit.prevent="submit">
      <el-form-item label="评分">
        <el-rate v-model="form.rating" :max="5" />
      </el-form-item>
      <el-form-item label="内容">
        <el-input v-model="form.content" type="textarea" :rows="3" placeholder="分享你的体验" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submit">发表</el-button>
      </el-form-item>
    </el-form>

    <el-divider />
    <el-empty v-if="items.length===0" description="暂无评论" />
    <div v-else>
      <div v-for="c in items" :key="c.id" class="c-item">
        <div class="meta">
          <el-rate :model-value="c.rating" disabled />
          <span class="time">{{ c.createdAt }}</span>
        </div>
        <div class="content">{{ c.content }}</div>
      </div>
    </div>
  </el-card>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { listComments, createComment } from '../api/comment'

const props = defineProps<{ type: 'FLIGHT'|'HOTEL'|'SCENIC'|'CAR'|'RESTAURANT'; targetId: number }>()
const items = ref<any[]>([])
const form = ref({ rating: 5, content: '' })

async function load(){ const r = await listComments({ type: props.type, targetId: props.targetId, page:1, size:10 }); items.value = r.data.data.items }
async function submit(){
  try {
    const token = localStorage.getItem('token')
    if (!token) { ElMessage.warning('请先登录'); return }
    await createComment({ type: props.type, targetId: props.targetId, rating: form.value.rating, content: form.value.content })
    form.value.content = ''
    await load()
    ElMessage.success('已发表')
  } catch (e) {
    ElMessage.error('发表失败')
  }
}
onMounted(load)
</script>
<style scoped>
.panel{ border-radius:12px; margin-top:16px }
.c-item{ padding:8px 0; border-bottom:1px solid #f0f2f5 }
.c-item:last-child{ border-bottom:none }
.meta{ display:flex; align-items:center; gap:12px; color:#909399 }
.content{ margin-top:6px; line-height:1.6 }
</style>