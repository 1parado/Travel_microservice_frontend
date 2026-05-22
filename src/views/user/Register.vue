<template>
  <div class="login-wrap">
    <el-card class="login-card">
      <div class="title">注册新用户</div>
      <el-form :model="form" @submit.prevent="onSubmit" label-width="70px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width:100%" @click="onSubmit" :loading="loading">注册并登录</el-button>
        </el-form-item>
        <div style="text-align:center; font-size:14px">
          已有账号？ <el-link type="primary" @click="$router.push('/login')">立即登录</el-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../store/auth'
import { ElMessage } from 'element-plus'

const form = reactive({ username: '', password: '', phone: '', email: '' })
const router = useRouter()
const auth = useAuthStore()
const loading = ref(false)

async function onSubmit() {
  if (!form.username || !form.password) {
    return ElMessage.warning('用户名和密码不能为空')
  }
  loading.value = true
  try {
    await auth.register(form)
    ElMessage.success('注册成功')
    router.push('/flight')
  } catch (e: any) {
    ElMessage.error(e.response?.data?.msg || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrap { display: flex; align-items: center; justify-content: center; min-height: 60vh; }
.login-card { width: 420px; border-radius: 12px; }
.title { font-size: 18px; font-weight: 600; margin-bottom: 20px; text-align: center; }
</style>
