<template>
  <div class="redirecting">
    <p>正在跳转...</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

const route = useRoute()

onMounted(() => {
  const code = route.params.code as string
  if (code) {
    // Redirect to backend resolve endpoint
    window.location.href = `/api/short-link/resolve/${code}`
  } else {
    ElMessage.error('无效的链接')
  }
})
</script>

<style scoped>
.redirecting {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  font-size: 18px;
  color: #666;
}
</style>
