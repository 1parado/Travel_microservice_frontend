<template>
  <div class="page" v-if="p">
    <el-card class="panel">
      <div class="title">{{ p.title }}</div>
      <div class="sub">{{ p.city }} · {{ tagsText(p.tags) }}</div>
      <div class="content">{{ p.content }}</div>
      <div v-if="imgs.length" class="imgs">
        <img v-for="(u,i) in imgs" :key="i" :src="u" />
      </div>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getPost } from '../../api/post'

const route = useRoute()
const p = ref<any>(null)
const imgs = ref<string[]>([])

function tagsText(t:string){ try{ const arr = JSON.parse(t||'[]'); return Array.isArray(arr)? arr.join('、'): t }catch{ return t }}
onMounted(async ()=>{
  p.value = (await getPost(Number(route.params.id))).data.data
  try{ const arr = JSON.parse(p.value.images||'[]'); imgs.value = Array.isArray(arr)? arr: [] }catch{ imgs.value = [] }
})
</script>
<style scoped>
.page{ max-width:960px; margin:0 auto }
.panel{ border-radius:12px }
.title{ font-weight:600; font-size:18px }
.sub{ color:#606266; margin-top:4px }
.content{ margin-top:8px; line-height:1.8 }
.imgs{ margin-top:8px; display:flex; gap:8px; flex-wrap:wrap }
.imgs img{ width:180px; height:120px; object-fit:cover; border-radius:8px }
</style>