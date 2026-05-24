<script setup lang="ts">
import HeroPrompt from './components/HeroPrompt.vue'
import LoadingState from './components/LoadingState.vue'
import PreviewFrame from './components/PreviewFrame.vue'
import Auth from './components/Auth.vue'
import LandingPage from './components/LandingPage.vue'
import PricingModal from './components/PricingModal.vue'
import LegalTerms from './components/LegalTerms.vue'
import UserDashboard from './components/UserDashboard.vue'
import { supabaseOrNull } from './supabase'
import { onMounted, ref, nextTick, computed } from 'vue'

const showAuth = ref(false)
const showLegalDocs = ref(false)
const showDashboard = ref(false)
const generationCount = ref(0)
const showPricing = ref(false)
const targetDevice = ref<'desktop'|'mobile'>('desktop')

export interface AttachedFile {
  name: string;
  type: string;
  base64: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  files?: AttachedFile[];
}

const session = ref<any>(null)
const bypassAuth = ref(false)
const missingSupabaseKeys = computed(() => !supabaseOrNull)

const getUsageFromMeta = (meta: any) => {
  if (!meta?.lumina_usage) return 0;
  const today = new Date().toISOString().split('T')[0];
  if (meta.lumina_usage.date !== today) return 0;
  return meta.lumina_usage.count;
}

onMounted(() => {
  if (supabaseOrNull) {
    supabaseOrNull.auth.getSession().then(({ data }: any) => {
      session.value = data.session
      if (session.value?.user?.user_metadata) {
        generationCount.value = getUsageFromMeta(session.value.user.user_metadata)
      }
    })
    supabaseOrNull.auth.onAuthStateChange((_: any, _session: any) => {
      session.value = _session
      if (_session?.user?.user_metadata) {
        generationCount.value = getUsageFromMeta(_session.user.user_metadata)
      }
    })
  }
})

const messages = ref<Message[]>([])
const isGenerating = ref(false)
const generatedCode = ref<{ html: string, css: string, js: string } | null>(null)
const followupPrompt = ref('')
const chatContainer = ref<HTMLElement | null>(null)

// Sidebar Sidebar Attachment Logic
const sidebarFiles = ref<AttachedFile[]>([])
const sidebarFileInput = ref<HTMLInputElement | null>(null)

const readAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const handleSidebarUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files) return
  for (let i = 0; i < target.files.length; i++) {
    const file = target.files[i]
    try {
      const base64 = await readAsBase64(file)
      sidebarFiles.value.push({ name: file.name, type: file.type, base64 })
    } catch (e) {
      console.error(e)
    }
  }
  if (sidebarFileInput.value) sidebarFileInput.value.value = ''
}
const removeSidebarFile = (index: number) => sidebarFiles.value.splice(index, 1)

function resetApp() {
  messages.value = []
  generatedCode.value = null
}

function handleElementSelect(html: string) {
  const cleanHtml = html.replace(/\r?\n|\r/g, '');
  const shortHtml = cleanHtml.length > 50 ? cleanHtml.substring(0, 50) + '...>' : cleanHtml;
  followupPrompt.value = `[TARGET ELEMENT: ${shortHtml}] `
}

function sendFollowup() {
  if (!followupPrompt.value.trim() && sidebarFiles.value.length === 0) return;
  handleGenerate({ prompt: followupPrompt.value, files: sidebarFiles.value }, false)
}

const isInitialLoad = computed(() => isGenerating.value && messages.value.length === 1)

async function handleGenerate(payload: string | { prompt: string, files: AttachedFile[] }, isInitial: boolean = true) {
  if (generationCount.value >= 3) {
    showPricing.value = true;
    return;
  }
  
  let promptText = '';
  let attachedFiles: AttachedFile[] = [];
  
  if (typeof payload === 'string') {
    promptText = payload;
  } else {
    promptText = payload.prompt;
    attachedFiles = payload.files;
  }

  if ((!promptText.trim() && attachedFiles.length === 0) || isGenerating.value) return;

  if (isInitial) {
    messages.value = [{ role: 'user', content: promptText, files: attachedFiles }]
  } else {
    messages.value.push({ role: 'user', content: promptText, files: attachedFiles })
    followupPrompt.value = ''
    sidebarFiles.value = []
  }

  isGenerating.value = true
  scrollToBottom()
  
  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        messages: messages.value,
        currentCode: generatedCode.value
      })
    })

    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `HTTP ${response.status}: ${errorText || 'No response body'}`;
        try {
          const parsed = JSON.parse(errorText);
          if (parsed.error && typeof parsed.error === 'object' && parsed.error.message) {
             errorMessage = `[${response.status}] ${parsed.error.message}`;
          } else if (typeof parsed.error === 'string' && parsed.error.trim()) {
             errorMessage = `[${response.status}] ${parsed.error}`;
          }
        } catch (_) {
          // not json — use raw text
          errorMessage = `[${response.status}] ${errorText || 'Empty error body'}`;
        }
        console.error('🔴 LUMINA API ERROR:', errorMessage);
        throw new Error(errorMessage);
    }

    const dataText = await response.text();
    if (!dataText) throw new Error("Empty response from server.");
    const data = JSON.parse(dataText);
    
    generatedCode.value = {
      html: data.html || '',
      css: data.css || '',
      js: data.js || ''
    }

    messages.value.push({ role: 'assistant', content: "I've successfully engineered the application natively based on your instructions! What would you like to target next?" })
    scrollToBottom()

    // Securely cache snapshot to Local History dynamically hooked globally to User
    if (session.value?.user?.id) {
       const key = `lumina_history_${session.value.user.id}`
       const existing = JSON.parse(localStorage.getItem(key) || '[]')
       existing.push({ timestamp: Date.now(), code: generatedCode.value, messages: messages.value })
       localStorage.setItem(key, JSON.stringify(existing))
    }
    
    // SaaS Monetization Tracker Layer
    generationCount.value += 1
    if (!bypassAuth.value && supabaseOrNull) {
      const today = new Date().toISOString().split('T')[0];
      supabaseOrNull.auth.updateUser({
        data: { lumina_usage: { date: today, count: generationCount.value } }
      })
    } else {
      localStorage.setItem('lumina_usage', generationCount.value.toString())
    }

  } catch (error: any) {
    const errorDetail = error?.message || error?.toString() || 'Unknown network variance.';
    console.error('🔴 LUMINA API ERROR:', errorDetail);
    
    // Remove the user's failed message so they can try again easily
    // Or we keep it, but add a professional fallback message
    messages.value.push({ 
      role: 'assistant', 
      content: `I apologize, but my generation engine experienced a brief interruption while compiling your request. This is usually due to high server load. Please try sending your request again, and I'll ensure it gets priority processing.` 
    });
    scrollToBottom();
  } finally {
    isGenerating.value = false
  }
}

function scrollToBottom() {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight + 100
    }
  })
}
</script>

<template>
  <div class="app-layout">
    
    <!-- Public Funnel -->
    <template v-if="!session && !bypassAuth">
      <LandingPage v-if="!showAuth" @get-started="showAuth = true" />
      
      <div v-else class="auth-wrapper-full">
         <header class="glass-header auth-header">
           <div class="logo back-btn" @click="showAuth = false">← Back to Home</div>
         </header>
         <main class="auth-main">
            <Auth :missingKeys="missingSupabaseKeys" @bypass-auth="bypassAuth = true; showAuth = false" @open-legal="showLegalDocs = true" />
        </main>
        
        <LegalTerms v-if="showLegalDocs" @close="showLegalDocs = false" />
      </div>
    </template>

    <!-- Private AI Studio -->
    <template v-else>
      <header class="glass-header">
        <div class="logo">⚡ Lumina Studio</div>
        <div class="header-actions">
          <button v-if="session" @click="showDashboard = true" class="logout-btn glass">Dashboard</button>
          <button v-if="session" @click="supabaseOrNull?.auth.signOut()" class="logout-btn glass">Log Out</button>
          <button v-if="bypassAuth && !session" @click="bypassAuth = false; showAuth = false" class="logout-btn glass">Exit Dev Mode</button>
        </div>
      </header>

      <div v-show="showDashboard" class="dashboard-overlay">
         <UserDashboard :session="session" @close="showDashboard = false" @load-project="(p) => { generatedCode = p.code; messages = p.messages || [{ role: 'assistant', content: 'Project structure restored natively from User Vault.' }]; showDashboard = false; }" />
      </div>

      <!-- Initial Landing View -->
      <main class="main-content" v-if="!messages.length">
        <HeroPrompt @generate="(p) => handleGenerate(p, true)" />
      </main>

      <!-- Workspace View -->
      <main class="workspace-content" v-else>
        <aside class="chat-sidebar glass">
          <div class="chat-history" ref="chatContainer">
            <div v-for="(msg, i) in messages" :key="i" :class="['chat-bubble', msg.role]">
              <span class="role-label">{{ msg.role === 'user' ? 'You' : 'AI Engineer' }}</span>
              <p>{{ msg.content }}</p>
              
              <div v-if="msg.files && msg.files.length > 0" class="history-files">
                 <span class="history-chip" v-for="(f, idx) in msg.files" :key="idx">📎 {{ f.name }}</span>
              </div>
            </div>
            <LoadingState v-if="isGenerating" small />
          </div>
          
          <div class="chat-input-area">
            <!-- Attachments Gallery -->
            <div class="attachments-list" v-if="sidebarFiles.length > 0">
              <span v-for="(file, i) in sidebarFiles" :key="i" class="file-chip">
                {{ file.name }}
                <button @click.prevent="removeSidebarFile(i)" class="remove-btn">×</button>
              </span>
            </div>
            
            <div class="input-controls">
              <!-- File Input Trigger -->
              <button class="attach-btn" @click="sidebarFileInput?.click()" title="Attach files natively">📎</button>
              <input type="file" multiple ref="sidebarFileInput" style="display: none" @change="handleSidebarUpload" accept="image/*,.pdf,.xlsx,.csv,.txt" />
              
              <!-- Chat Prompt -->
              <input 
                v-model="followupPrompt" 
                @keydown.enter="sendFollowup"
                :disabled="isGenerating"
                placeholder="Attach mockups or type changes..."
                class="followup-input"
              />
              
              <!-- Send Button -->
              <button class="send-btn" :disabled="isGenerating || (!followupPrompt.trim() && sidebarFiles.length === 0)" @click="sendFollowup">
                ↵
              </button>
            </div>
          </div>
        </aside>

        <section :class="['preview-area', targetDevice]">
          <PricingModal v-if="showPricing" @close="showPricing = false" />
          
          <template v-else>
            <LoadingState v-if="isInitialLoad" />
            
            <div v-if="generatedCode && !isInitialLoad" class="device-frame-wrapper">
               <PreviewFrame 
                 :code="generatedCode" 
                 @reset="resetApp" 
                 @select-element="handleElementSelect" 
               />
            </div>

            <!-- Fallback if no code yet but not initial loading -->
            <div v-else-if="!generatedCode && !isGenerating" class="empty-preview glass">
              <span class="pulse-icon">✨</span>
              <p>Ready to engineer. Describe your vision to begin.</p>
            </div>
          </template>
        </section>
      </main>
    </template>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.glass-header {
  padding: 1rem 2rem;
  background: rgba(13, 15, 18, 0.7);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--glass-border);
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.auth-wrapper-full {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.back-btn { cursor: pointer; transition: opacity 0.2s; }
.back-btn:hover { opacity: 0.8; }
.header-actions { display: flex; gap: 1rem; }

.auth-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.bypass-btn {
  margin-top: 1rem;
  background: transparent;
  border: 1px solid var(--glass-border);
  color: var(--text-secondary);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
}
.bypass-btn:hover {
  background: rgba(255,255,255,0.05);
  color: #fff;
}
.logout-btn {
  background: transparent;
  padding: 0.5rem 1rem;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: 6px;
  border: 1px solid var(--glass-border);
}
.logout-btn:hover { color: #fff; background: rgba(255,255,255,0.05); }

.dashboard-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.85);
  backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo {
  font-weight: 700;
  font-size: 1.25rem;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: -0.02em;
}

/* Landing Layout */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

/* Workspace Layout */
.workspace-content {
  flex: 1;
  display: flex;
  gap: 1.5rem;
  padding: 1.5rem;
  height: calc(100vh - 80px); /* header height approx */
  max-width: 1800px;
  width: 100%;
  margin: 0 auto;
}

.chat-sidebar {
  width: 380px;
  min-width: 380px;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(13, 15, 18, 0.6);
  border: 1px solid var(--glass-border);
}

.chat-history {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.chat-history::-webkit-scrollbar { width: 6px; }
.chat-history::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 4px; }

.chat-bubble {
  padding: 1rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  font-size: 0.95rem;
  border: 1px solid var(--glass-border);
  line-height: 1.5;
}

.chat-bubble.user {
  background: rgba(59, 130, 246, 0.1);
  border-color: rgba(59, 130, 246, 0.2);
}

.role-label {
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
  display: block;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.history-files {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(255,255,255,0.1);
}
.history-chip {
  font-size: 0.75rem;
  background: rgba(0,0,0,0.3);
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  color: var(--text-secondary);
}

.chat-input-area {
  padding: 1rem;
  border-top: 1px solid var(--glass-border);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: rgba(0, 0, 0, 0.2);
}

.attachments-list {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding-bottom: 0.5rem;
}

.file-chip {
  background: rgba(59, 130, 246, 0.2);
  border: 1px solid rgba(59, 130, 246, 0.3);
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #fff;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remove-btn {
  background: none;
  border: none;
  color: #fca5a5;
  font-weight: bold;
  font-size: 1rem;
  line-height: 1;
  padding: 0;
  cursor: pointer;
}

.input-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.attach-btn {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text-secondary);
  transition: color 0.2s;
  padding: 0 0.25rem;
}
.attach-btn:hover { color: #fff; }

.followup-input {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--glass-border);
  border-radius: 8px;
  padding: 0.75rem 1rem;
  color: #fff;
  font-size: 0.95rem;
}

.followup-input:focus { border-color: var(--accent-color); }

.send-btn {
  background: var(--accent-color);
  color: white;
  border: none;
  border-radius: 8px;
  width: 45px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: bold;
  cursor: pointer;
}
.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.preview-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  position: relative;
  overflow: hidden;
}

.device-frame-wrapper {
  flex: 1;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  box-sizing: border-box;
}

.empty-preview {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 1rem;
  border-radius: 12px;
  color: var(--text-secondary);
}

.pulse-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  animation: pulseGlow 2s infinite;
}

@keyframes pulseGlow {
  0% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.1); opacity: 0.8; }
  100% { transform: scale(1); opacity: 0.5; }
}

/* Mobile Responsive Matrix */
@media (max-width: 768px) {
  .workspace-content {
    flex-direction: column;
    padding: 0.5rem;
    height: calc(100svh - 80px);
    overflow: hidden;
  }
  
  .chat-sidebar {
    width: 100%;
    min-width: 100%;
    height: 45%; 
    flex: none;
  }

  .preview-area {
    width: 100%;
    height: 55%;
    flex: none;
    padding-top: 0.5rem;
  }

  .glass-header {
    padding: 0.75rem;
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .header-actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  
  .logout-btn {
    font-size: 0.75rem;
    padding: 0.4rem 0.6rem;
  }
  
  .followup-input {
    padding: 0.6rem;
    font-size: 0.85rem;
  }
  
  .send-btn {
    width: 40px;
    height: 40px;
  }
}
</style>
