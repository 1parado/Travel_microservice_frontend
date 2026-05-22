<template>
  <el-card class="card">
    <div class="title">{{ title }}</div>
    <div class="sub">{{ subtitle }}</div>
    <div class="desc">{{ description }}</div>
    <div v-if="price !== undefined" class="price">¥{{ price }}</div>
    <slot name="actions" />
  </el-card>
</template>
<script setup lang="ts">
defineProps<{ title:string; subtitle?:string; description?:string; price?:number|string }>()
</script>
<style scoped>
.price{ margin-top:8px; font-weight:600; color:#409eff }
</style>

