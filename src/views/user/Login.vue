<template>
  <div class="login-wrap">
    <el-card class="login-card">
      <div class="title">登录</div>
      <el-form :model="form" @submit.prevent="onSubmit">
        <el-form-item label="用户名"><el-input v-model="form.username" placeholder="请输入用户名" /></el-form-item>
        <el-form-item label="密码"><el-input v-model="form.password" type="password" placeholder="请输入密码" /></el-form-item>
        <el-form-item><el-button type="primary" style="width:100%" @click="onSubmit">登录</el-button></el-form-item>
        <div style="text-align:center; font-size:14px">
          没有账号？ <el-link type="primary" @click="$router.push('/register')">立即注册</el-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../store/auth'

const form = reactive({ username: '', password: '' })
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

async function onSubmit() {
  await auth.login(form.username, form.password)
  const redirect = route.query.redirect as string
  if (redirect) {
    router.push(redirect)
  } else {
    router.push('/flight')
  }
}
</script>
<style scoped>
.login-wrap{ display:flex; align-items:center; justify-content:center; min-height:60vh }
.login-card{ width:420px; border-radius:12px }
.title{ font-size:18px; font-weight:600; margin-bottom:12px }
</style>
