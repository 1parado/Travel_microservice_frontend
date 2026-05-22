<template>
  <section class="assistant-page" aria-labelledby="assistant-title">
    <div class="assistant-hero">
      <AIAssistantIcon class="hero-ai-icon" />
      <h1 id="assistant-title">&#26053;&#34892;&#26234;&#33021;&#21161;&#25163;</h1>
      <p class="status"><span></span> &#22312;&#32447; | &#31186;&#22238;</p>
      <p class="intro">&#24110;&#20320;&#26597;&#33322;&#29677;&#12289;&#25214;&#37202;&#24215;&#12289;&#25512;&#33616;&#26223;&#28857;&#12289;&#35746;&#39184;&#21381;&#12289;&#26597;&#35746;&#21333;&#8230;</p>
    </div>

    <main ref="scrollContainer" class="assistant-thread" aria-live="polite">
      <article v-for="(message, index) in msgs" :key="index" :class="['chat-row', message.role]">
        <AIAssistantIcon v-if="message.role === 'assistant'" class="message-ai-icon" />
        <div class="chat-bubble">
          <p>{{ message.text }}</p>
          <time>{{ message.time || '10:30' }}</time>
          <div v-if="message.suggestions && message.suggestions.length" class="inline-suggestions">
            <button v-for="item in message.suggestions" :key="item.path" type="button" @click="go(item.path)">
              {{ item.label }}
            </button>
          </div>
        </div>
      </article>
    </main>

    <div class="quick-actions" aria-label="Quick actions">
      <button v-for="action in quickActions" :key="action.path" type="button" @click="go(action.path)">
        <el-icon><component :is="action.icon" /></el-icon>
        <span>{{ action.label }}</span>
      </button>
    </div>

    <form class="composer" @submit.prevent="send">
      <button class="plus-button" type="button" aria-label="Add context">+</button>
      <el-input ref="inputEl" v-model="input" class="assistant-input" placeholder="&#36755;&#20837;&#20320;&#30340;&#38382;&#39064;&#25110;&#38656;&#27714;&#8230;" />
      <el-button class="send-button" type="primary" circle native-type="submit" :disabled="!input.trim()">
        <el-icon><Top /></el-icon>
      </el-button>
    </form>

    <p class="disclaimer">&#20869;&#23481;&#30001; AI &#29983;&#25104;&#65292;&#20165;&#20379;&#21442;&#32771;</p>
  </section>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Calendar, Food, OfficeBuilding, Place, Promotion, Top } from '@element-plus/icons-vue'
import { chat } from '../../api/assistant'
import { addAiAssistantMessage, aiAssistantMessages } from '../../store/aiAssistantSession'
import AIAssistantIcon from '../../components/AIAssistantIcon.vue'

const router = useRouter()
const msgs = aiAssistantMessages
const input = ref('')
const scrollContainer = ref<HTMLElement | null>(null)
const inputEl = ref<any>(null)

const quickActions = [
  { label: '\u822a\u73ed\u67e5\u8be2', path: '/flight', icon: Promotion },
  { label: '\u627e\u9152\u5e97', path: '/hotel', icon: OfficeBuilding },
  { label: '\u63a8\u8350\u666f\u70b9', path: '/scenic', icon: Place },
  { label: '\u63a8\u8350\u7f8e\u98df', path: '/restaurant', icon: Food },
  { label: '\u67e5\u770b\u8ba2\u5355', path: '/order', icon: Calendar }
]

function go(path: string) {
  router.push(path)
}

async function send() {
  const text = input.value.trim()
  if (!text) return

  addAiAssistantMessage({ role: 'user', text, time: formatTime() })
  input.value = ''
  await nextTick()
  scrollToBottom()

  try {
    const response = await chat({ message: text })
    const data = response.data.data
    addAiAssistantMessage({
      role: 'assistant',
      text: data.answer || '\u597d\u7684\uff0c\u6211\u6b63\u5728\u4e3a\u4f60\u67e5\u8be2\u6700\u5408\u9002\u7684\u65c5\u884c\u65b9\u6848\u3002',
      time: formatTime(),
      suggestions: data.suggestions || []
    })
  } catch (error) {
    addAiAssistantMessage({ role: 'assistant', text: '\u62b1\u6b49\uff0c\u5f53\u524d\u52a9\u624b\u670d\u52a1\u7e41\u5fd9\uff0c\u8bf7\u7a0d\u540e\u518d\u8bd5\u3002', time: formatTime() })
  }

  await nextTick()
  scrollToBottom()
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function scrollToBottom() {
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
  }
}

watch(msgs, () => {
  nextTick(() => scrollToBottom())
}, { deep: true })

onMounted(() => {
  scrollToBottom()
})
</script>

<style scoped>
.assistant-page {
  position: relative;
  min-height: calc(100vh - 58px);
  padding: 42px 24px 24px;
  overflow: hidden;
  color: #18243a;
  background:
    radial-gradient(circle at 50% 0%, rgba(76, 134, 255, 0.13), transparent 28%),
    radial-gradient(circle at 12% 38%, rgba(25, 118, 255, 0.12), transparent 20%),
    linear-gradient(180deg, #f9fbff 0%, #f1f6ff 100%);
}

.assistant-page::before {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle, rgba(75, 113, 175, 0.08) 1px, transparent 1px);
  background-size: 34px 34px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.32), transparent 68%);
  content: '';
}

.assistant-hero,
.assistant-thread,
.quick-actions,
.composer,
.disclaimer {
  position: relative;
  z-index: 1;
}

.assistant-hero {
  display: grid;
  justify-items: center;
  text-align: center;
}

.hero-ai-icon {
  --ai-icon-size: 58px;
  margin-bottom: 16px;
}

.assistant-hero h1 {
  margin: 0;
  font-size: 32px;
  font-weight: 950;
  letter-spacing: -0.05em;
}

.status {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 8px 0 0;
  color: #10b981;
  font-size: 16px;
  font-weight: 900;
}

.status span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 14px currentColor;
}

.intro {
  max-width: 760px;
  margin: 14px 0 0;
  color: #8a96aa;
  font-size: 16px;
  font-weight: 700;
}

.assistant-thread {
  display: grid;
  align-content: start;
  gap: 22px;
  width: min(1120px, calc(100vw - 64px));
  height: clamp(430px, 52vh, 680px);
  margin: 36px auto 26px;
  overflow-y: auto;
  padding: 28px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 34px;
  background: rgba(255, 255, 255, 0.34);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 22px 70px rgba(80, 125, 178, 0.12);
  backdrop-filter: blur(18px);
  scrollbar-gutter: stable;
}

.chat-row {
  display: flex;
  align-items: flex-start;
  gap: 18px;
}

.chat-row.user {
  justify-content: flex-end;
}

.message-ai-icon {
  --ai-icon-size: 44px;
  flex: 0 0 auto;
}

.chat-bubble {
  max-width: min(760px, 74%);
  padding: 26px 30px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.76);
  box-shadow: 0 18px 50px rgba(72, 100, 145, 0.14);
  backdrop-filter: blur(22px);
}

.chat-row.user .chat-bubble {
  color: #fff;
  background: linear-gradient(135deg, #2368ff, #2dbdff);
}

.chat-bubble p {
  margin: 0;
  white-space: pre-wrap;
  font-size: 18px;
  font-weight: 780;
  line-height: 1.75;
}

.chat-bubble time {
  display: block;
  margin-top: 18px;
  color: #8c97aa;
  font-size: 16px;
  font-weight: 700;
}

.chat-row.user time {
  color: rgba(255, 255, 255, 0.78);
}

.inline-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.inline-suggestions button,
.quick-actions button {
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 999px;
  color: #243147;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 12px 28px rgba(82, 111, 150, 0.12);
  cursor: pointer;
  backdrop-filter: blur(18px);
}

.inline-suggestions button {
  padding: 9px 14px;
  font-weight: 800;
}


.assistant-thread::-webkit-scrollbar {
  width: 10px;
}

.assistant-thread::-webkit-scrollbar-thumb {
  border: 3px solid transparent;
  border-radius: 999px;
  background: rgba(100, 116, 139, 0.38);
  background-clip: content-box;
}

.assistant-thread::-webkit-scrollbar-track {
  background: transparent;
}

.quick-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
  max-width: 1040px;
  margin: 0 auto 22px;
}

.quick-actions button {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 0 24px;
  font-size: 16px;
  font-weight: 900;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.quick-actions button:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 38px rgba(82, 111, 150, 0.18);
}

.quick-actions .el-icon {
  color: #1c7cff;
  font-size: 24px;
}

.composer {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) 58px;
  align-items: center;
  gap: 16px;
  max-width: 1120px;
  min-height: 78px;
  margin: 0 auto;
  padding: 0 18px 0 28px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 18px 55px rgba(72, 100, 145, 0.14);
  backdrop-filter: blur(24px);
}

.plus-button {
  border: 0;
  color: #7f8da3;
  background: transparent;
  font-size: 32px;
  cursor: pointer;
}

.assistant-input :deep(.el-input__wrapper) {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

.assistant-input :deep(.el-input__inner) {
  height: 54px;
  color: #1f2a3d;
  font-size: 18px;
  font-weight: 700;
}

.send-button {
  width: 58px !important;
  height: 58px !important;
  border: 0 !important;
  color: #fff !important;
  background: linear-gradient(135deg, #2368ff, #2dbdff) !important;
  box-shadow: 0 14px 28px rgba(38, 118, 255, 0.28) !important;
}

.send-button.is-disabled {
  background: #d9dee8 !important;
  box-shadow: none !important;
}

.disclaimer {
  margin: 26px 0 0;
  color: #9aa6b8;
  text-align: center;
  font-size: 15px;
  font-weight: 700;
}

@media (max-width: 900px) {
  .assistant-page {
    padding-top: 32px;
  }

  .assistant-thread {
    width: min(100%, calc(100vw - 32px));
    height: 52vh;
    margin-top: 28px;
    padding: 20px;
  }

  .composer {
    margin-top: 0;
  }
}

@media (max-width: 640px) {
  .quick-actions {
    gap: 12px;
  }

  .quick-actions button {
    min-height: 48px;
    padding: 0 18px;
    font-size: 15px;
  }

  .assistant-thread {
    height: 50vh;
    padding: 16px;
    border-radius: 24px;
  }

  .chat-bubble {
    max-width: 86%;
    padding: 18px 20px;
  }

  .composer {
    grid-template-columns: 32px minmax(0, 1fr) 46px;
    min-height: 68px;
    padding-left: 18px;
  }

  .send-button {
    width: 46px !important;
    height: 46px !important;
  }
}
</style>
