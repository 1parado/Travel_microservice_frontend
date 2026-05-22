<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ status: string }>()

const map: Record<string, { type: string; text: string }> = {
  UNPAID: { type: 'warning', text: '\u5f85\u652f\u4ed8' },
  FINISHED: { type: 'success', text: '\u5df2\u5b8c\u6210' },
  INIT: { type: 'info', text: '\u521d\u59cb\u5316' },
  PENDING_PAYMENT: { type: 'warning', text: '\u5f85\u652f\u4ed8' },
  PAID: { type: 'primary', text: '\u5df2\u652f\u4ed8' },
  CONFIRMED: { type: 'success', text: '\u5df2\u786e\u8ba4' },
  COMPLETED: { type: 'success', text: '\u5df2\u5b8c\u6210' },
  CANCELLED: { type: 'info', text: '\u5df2\u53d6\u6d88' },
  REFUNDING: { type: 'warning', text: '\u9000\u6b3e\u4e2d' },
  REFUNDED: { type: 'info', text: '\u5df2\u9000\u6b3e' },
  TIMEOUT_CANCELLED: { type: 'info', text: '\u8d85\u65f6\u53d6\u6d88' }
}

const tagType = computed(() => map[props.status]?.type || 'info')
const tagText = computed(() => map[props.status]?.text || props.status)
</script>

<template>
  <el-tag :type="tagType" effect="light" round>{{ tagText }}</el-tag>
</template>

<style scoped>
.el-tag { min-width: 64px; justify-content: center; border: 0; font-weight: 900; }
</style>
