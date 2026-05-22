<template>
  <div v-if="!dismissed && !isAssistantRoute" class="ai-widget" :class="{ expanded }">
    <button v-if="!expanded" class="ai-fab" type="button" aria-label="&#25171;&#24320; AI &#21161;&#25163;" @click="expanded = true">
      <AIAssistantIcon class="fab-icon" />
      <span>AI</span>
    </button>

    <section v-else class="ai-panel" aria-label="AI &#26053;&#34892;&#21161;&#25163;">
      <header class="panel-header">
        <div class="panel-title">
          <AIAssistantIcon class="panel-icon" />
          <div>
            <strong>&#26053;&#34892; AI</strong>
            <span>&#22312;&#32447; | &#31186;&#22238;</span>
          </div>
        </div>
        <div class="panel-actions">
          <button type="button" aria-label="&#26368;&#23567;&#21270; AI &#21161;&#25163;" title="&#26368;&#23567;&#21270; AI &#21161;&#25163;" @click="expanded = false">
            <el-icon><Minus /></el-icon>
          </button>
          <button type="button" aria-label="&#26368;&#22823;&#21270; AI &#21161;&#25163;" title="&#26368;&#22823;&#21270; AI &#21161;&#25163;" @click="maximize">
            <el-icon><FullScreen /></el-icon>
          </button>
          <button type="button" aria-label="&#20851;&#38381; AI &#21161;&#25163;" title="&#20851;&#38381; AI &#21161;&#25163;" @click="expanded = false">
            <el-icon><Close /></el-icon>
          </button>
        </div>
      </header>

      <div ref="scrollEl" class="panel-messages" aria-live="polite">
        <div v-for="(message, index) in messages" :key="index" :class="['mini-message', message.role]">
          {{ message.text }}
        </div>
      </div>

      <div class="panel-suggestions">
        <button type="button" @click="askPreset('\u5e2e\u6211\u67e5\u822a\u73ed')">&#33322;&#29677;</button>
        <button type="button" @click="askPreset('\u63a8\u8350\u4e00\u5bb6\u9152\u5e97')">&#37202;&#24215;</button>
        <button type="button" @click="router.push('/assistant')">&#23436;&#25972;&#23545;&#35805;</button>
      </div>

      <form class="panel-composer" @submit.prevent="send">
        <el-input v-model="input" placeholder="&#38543;&#26102;&#38382;&#25105;&#8230;" />
        <el-button type="primary" circle native-type="submit" :disabled="!input.trim()">
          <el-icon><Top /></el-icon>
        </el-button>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Close, FullScreen, Minus, Top } from '@element-plus/icons-vue'
import { chat } from '../api/assistant'
import AIAssistantIcon from './AIAssistantIcon.vue'
import { addAiAssistantMessage, aiAssistantMessages } from '../store/aiAssistantSession'

const route = useRoute()
const router = useRouter()
const expanded = ref(false)
const dismissed = ref(false)
const input = ref('')
const scrollEl = ref<HTMLElement | null>(null)
const messages = aiAssistantMessages

const isAssistantRoute = computed(() => route.path === '/assistant')

async function askPreset(text: string) {
  input.value = text
  await send()
}

async function send() {
  const text = input.value.trim()
  if (!text) return

  addAiAssistantMessage({ role: 'user', text, time: formatTime() })
  input.value = ''
  await scrollToBottom()

  try {
    const response = await chat({ message: text })
    addAiAssistantMessage({ role: 'assistant', text: response.data.data?.answer || '\u6211\u6b63\u5728\u5e2e\u4f60\u67e5\u8be2\u3002', time: formatTime(), suggestions: response.data.data?.suggestions || [] })
  } catch (error) {
    addAiAssistantMessage({ role: 'assistant', text: '\u52a9\u624b\u670d\u52a1\u6682\u65f6\u7e41\u5fd9\uff0c\u4f60\u4e5f\u53ef\u4ee5\u6253\u5f00\u5b8c\u6574\u5bf9\u8bdd\u9875\u3002', time: formatTime() })
  }

  await scrollToBottom()
}


function maximize() {
  expanded.value = false
  router.push('/assistant')
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
async function scrollToBottom() {
  await nextTick()
  if (scrollEl.value) {
    scrollEl.value.scrollTop = scrollEl.value.scrollHeight
  }
}
</script>

<style scoped>
.ai-widget {
  position: fixed;
  right: 26px;
  bottom: 26px;
  z-index: 1000;
}

.ai-fab {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-width: 98px;
  height: 66px;
  padding: 0 18px 0 8px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 999px;
  color: #1e2b45;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 22px 54px rgba(44, 98, 172, 0.28);
  cursor: pointer;
  backdrop-filter: blur(22px);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.ai-fab:hover {
  transform: translateY(-4px);
  box-shadow: 0 28px 70px rgba(44, 98, 172, 0.34);
}

.fab-icon {
  --ai-icon-size: 52px;
}

.ai-fab span {
  font-size: 17px;
  font-weight: 950;
}

.ai-panel {
  width: min(380px, calc(100vw - 32px));
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.84);
  box-shadow: 0 26px 78px rgba(44, 98, 172, 0.28);
  backdrop-filter: blur(26px) saturate(150%);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid rgba(120, 139, 166, 0.12);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.panel-icon {
  --ai-icon-size: 42px;
}

.panel-title strong,
.panel-title span {
  display: block;
}

.panel-title strong {
  color: #1d2b46;
  font-size: 17px;
  font-weight: 950;
}

.panel-title span {
  margin-top: 2px;
  color: #10b981;
  font-size: 12px;
  font-weight: 800;
}

.panel-actions {
  display: flex;
  gap: 6px;
}

.panel-actions button {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 50%;
  color: #61708a;
  background: #f2f6fb;
  cursor: pointer;
  font-size: 16px;
  font-weight: 900;
}

.panel-actions .el-icon {
  font-size: 16px;
}

.panel-messages {
  display: grid;
  max-height: 300px;
  gap: 10px;
  padding: 16px;
  overflow-y: auto;
}

.mini-message {
  max-width: 86%;
  padding: 11px 14px;
  border-radius: 18px;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.5;
}

.mini-message.assistant {
  color: #27344f;
  background: #f3f7ff;
  border-bottom-left-radius: 6px;
}

.mini-message.user {
  justify-self: end;
  color: #fff;
  background: linear-gradient(135deg, #2368ff, #2dbdff);
  border-bottom-right-radius: 6px;
}

.panel-suggestions {
  display: flex;
  gap: 8px;
  padding: 0 16px 14px;
}

.panel-suggestions button {
  flex: 1;
  min-height: 34px;
  border: 0;
  border-radius: 999px;
  color: #176fff;
  background: #edf6ff;
  cursor: pointer;
  font-size: 12px;
  font-weight: 900;
}

.panel-composer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 42px;
  gap: 10px;
  padding: 14px 16px 16px;
  border-top: 1px solid rgba(120, 139, 166, 0.12);
}

.panel-composer :deep(.el-input__wrapper) {
  border-radius: 999px !important;
  background: #f6f9fd !important;
  box-shadow: none !important;
}

.panel-composer .el-button {
  width: 42px !important;
  height: 42px !important;
  border: 0 !important;
  background: linear-gradient(135deg, #2368ff, #2dbdff) !important;
}

@media (max-width: 640px) {
  .ai-widget {
    right: 16px;
    bottom: 16px;
  }
}
</style>

