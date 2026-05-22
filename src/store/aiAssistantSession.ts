import { ref, watch } from 'vue'

export interface AiAssistantMessage {
  role: 'assistant' | 'user'
  text: string
  time?: string
  suggestions?: Array<{ label: string; path: string }>
}

const STORAGE_KEY = 'travel-ai-assistant-session'
const initialMessage: AiAssistantMessage = {
  role: 'assistant',
  text: '\u4f60\u597d\uff0c\u6211\u53ef\u4ee5\u5e2e\u4f60\u67e5\u822a\u73ed\u3001\u627e\u9152\u5e97\u3001\u63a8\u8350\u666f\u70b9\u3001\u7f8e\u98df\u548c\u8ba2\u5355\u3002',
  time: '10:30'
}

function loadMessages() {
  if (typeof window === 'undefined') return [initialMessage]

  try {
    const cached = window.localStorage.getItem(STORAGE_KEY)
    if (!cached) return [initialMessage]
    const parsed = JSON.parse(cached)
    return Array.isArray(parsed) && parsed.length ? parsed : [initialMessage]
  } catch (error) {
    return [initialMessage]
  }
}

export const aiAssistantMessages = ref<AiAssistantMessage[]>(loadMessages())

if (typeof window !== 'undefined') {
  watch(aiAssistantMessages, (messages) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  }, { deep: true })
}

export function addAiAssistantMessage(message: AiAssistantMessage) {
  aiAssistantMessages.value.push(message)
}

export function resetAiAssistantMessages() {
  aiAssistantMessages.value = [initialMessage]
}
