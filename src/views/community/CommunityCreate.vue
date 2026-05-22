<template>
  <div class="page">
    <el-card class="panel">
      <div class="title">发布攻略 / 游记</div>
      <el-form :model="form" label-width="90px">
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="正文"><el-input type="textarea" v-model="form.content" :rows="6" /></el-form-item>
        <el-form-item label="图片URL数组"><el-input v-model="form.images" placeholder='例如 ["http://...","http://..."]' /></el-form-item>
        <el-form-item label="标签数组"><el-input v-model="form.tags" placeholder='例如 ["美食","亲子"]' /></el-form-item>
        <el-form-item label="城市"><el-input v-model="form.city" placeholder='例如 Shanghai' /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit">发布</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createPost } from '../../api/post'

const router = useRouter()
const form = reactive({ title:'', content:'', images:'[]', tags:'[]', city:'' })

async function submit(){
  const token = localStorage.getItem('token')
  if (!token) { ElMessage.warning('请先登录'); router.push('/login'); return }
  await createPost(form)
  ElMessage.success('发布成功')
  router.push('/community')
}
</script>
<style scoped>
.page{ max-width:960px; margin:0 auto }
.panel{ border-radius:12px }
.title{ font-weight:600; font-size:16px; margin-bottom:8px }
</style>