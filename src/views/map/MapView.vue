<template>
  <div class="map-page">
    <el-card class="panel">
      <el-form :inline="true" :model="f" @submit.prevent="load">
        <el-form-item label="类型">
          <el-select v-model="f.type" style="width:160px">
            <el-option label="全部" value="ALL" />
            <el-option label="酒店" value="HOTEL" />
            <el-option label="景区" value="SCENIC" />
          </el-select>
        </el-form-item>
        <el-form-item label="半径">
          <el-slider v-model="f.radius" :min="1000" :max="10000" :step="500" style="width:240px" />
        </el-form-item>
        <el-form-item>
          <el-button @click="locate">定位</el-button>
          <el-button type="primary" @click="load">查找附近</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <div id="map" class="map"></div>
  </div>
  
</template>
<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { getNearby } from '../../api/map'

const f = reactive({ type: 'ALL' as 'HOTEL'|'SCENIC'|'ALL', radius: 5000 })
const state = reactive({ lat: 31.2304, lng: 121.4737 })

function locate() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((pos) => {
      state.lat = pos.coords.latitude
      state.lng = pos.coords.longitude
      initMap()
    }, () => { ElMessage.warning('无法获取定位，已使用默认上海坐标') })
  } else {
    ElMessage.warning('浏览器不支持定位')
  }
}

let map: any
let markers: any[] = []

function initMap() {
  const L = (window as any).L
  if (!L) return
  if (!map) {
    map = L.map('map').setView([state.lat, state.lng], 13)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map)
  } else {
    map.setView([state.lat, state.lng], 13)
  }
}

function clearMarkers() {
  const L = (window as any).L
  if (!L) return
  markers.forEach(m => m.remove())
  markers = []
}

async function load() {
  try {
    const res = await getNearby({ lat: state.lat, lng: state.lng, radius: f.radius, type: f.type })
    const data = res.data.data
    clearMarkers()
    const L = (window as any).L
    if (!L) return
    if (f.type === 'ALL' || f.type === 'HOTEL') {
      for (const h of data.hotels || []) {
        const m = L.marker([h.latitude, h.longitude]).addTo(map)
        m.bindPopup(`<b>${h.name}</b><br/>${h.city}`)
        markers.push(m)
      }
    }
    if (f.type === 'ALL' || f.type === 'SCENIC') {
      for (const s of data.scenic || []) {
        const m = L.marker([s.latitude, s.longitude], { icon: L.icon({ iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png' }) }).addTo(map)
        m.bindPopup(`<b>${s.name}</b><br/>${s.city}`)
        markers.push(m)
      }
    }
  } catch (e) {
    ElMessage.error('获取附近地点失败')
  }
}

onMounted(() => { initMap(); load() })
</script>
<style scoped>
.map-page{ max-width:1280px; margin:0 auto }
.panel{ border-radius:12px; margin-bottom:12px }
.map{ height:600px; border-radius:12px; overflow:hidden }
</style>