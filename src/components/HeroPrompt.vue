<script setup lang="ts">
import { ref } from 'vue'

export interface AttachedFile {
  name: string;
  type: string;
  base64: string;
}

const emit = defineEmits<{
  (e: 'generate', payload: { prompt: string, files: AttachedFile[] }): void
}>()

const promptText = ref('')
const attachedFiles = ref<AttachedFile[]>([])
const fileInput = ref<HTMLInputElement | null>(null)

const readAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files) return
  
  for (let i = 0; i < target.files.length; i++) {
    const file = target.files[i]
    try {
      const base64 = await readAsBase64(file)
      // Gemini inlineData supports Images, PDFs, and standard Audio/Video.
      attachedFiles.value.push({ name: file.name, type: file.type, base64 })
    } catch (e) {
      console.error("Failed to read file", file.name)
    }
  }
  if (fileInput.value) fileInput.value.value = ''
}

const removeFile = (index: number) => {
  attachedFiles.value.splice(index, 1)
}

const submitPrompt = () => {
  if (!promptText.value.trim() && attachedFiles.value.length === 0) return
  emit('generate', { prompt: promptText.value, files: attachedFiles.value })
}

const suggest = (text: string) => {
  promptText.value = text
}
</script>

<template>
  <div class="hero-container">
    <h1 class="hero-title">Build anything in seconds.</h1>
    <p class="hero-subtitle">Describe your vision or attach mockups/data, and our AI will engineer the complete frontend natively.</p>
    
    <div class="glass search-box">
      <button class="attach-btn" @click="fileInput?.click()" title="Attach Images, Excel, or PDFs to power the AI Vision">
        📎
      </button>
      <input 
        type="file" 
        multiple 
        ref="fileInput" 
        style="display: none" 
        @change="handleFileUpload" 
        accept="image/*, application/pdf, text/csv, text/plain" 
      />
      
      <div class="input-wrapper">
        <div class="attachments-row" v-if="attachedFiles.length > 0">
          <span v-for="(file, i) in attachedFiles" :key="i" class="file-chip">
            {{ file.name }}
            <button @click.prevent="removeFile(i)" class="remove-btn">×</button>
          </span>
        </div>
        <input 
          v-model="promptText" 
          @keydown.enter="submitPrompt"
          type="text" 
          placeholder="e.g. Build a premium student dashboard matching the attached layout..." 
          class="prompt-input" 
        />
      </div>

      <button class="generate-btn" @click="submitPrompt" :disabled="!promptText.trim() && attachedFiles.length === 0">
        Generate <span class="arrow">→</span>
      </button>
    </div>
    
    <div class="suggestions">
      <span class="suggestion-chip glass" @click="suggest('High-end SaaS Dashboard UI')">SaaS Dashboard</span>
      <span class="suggestion-chip glass" @click="suggest('Creative Developer Portfolio')">Portfolio Site</span>
      <span class="suggestion-chip glass" @click="suggest('Minimalist Creator Link-in-bio')">Link-in-bio</span>
    </div>
  </div>
</template>

<style scoped>
.hero-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 900px;
  width: 100%;
  animation: fadeUp 0.6s ease-out forwards;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.hero-title {
  font-size: 4rem;
  line-height: 1.1;
  font-weight: 800;
  margin-bottom: 1rem;
  letter-spacing: -0.03em;
  background: linear-gradient(to right, #ffffff, #a8b2d1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-subtitle {
  font-size: 1.25rem;
  color: var(--text-secondary);
  margin-bottom: 3rem;
  max-width: 600px;
  line-height: 1.6;
}

.search-box {
  display: flex;
  width: 100%;
  padding: 0.5rem;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.03);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  align-items: center;
  min-height: 64px;
}

.search-box:focus-within {
  border-color: rgba(59, 130, 246, 0.5);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2), 0 0 20px var(--accent-glow);
}

.attach-btn {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  padding: 0 1rem;
  cursor: pointer;
  color: var(--text-secondary);
  transition: color 0.2s;
  flex-shrink: 0;
}
.attach-btn:hover { color: #fff; }

.input-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0.5rem 0;
  min-width: 0;
}

.attachments-row {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0 1rem;
  margin-bottom: 0.4rem;
}

.file-chip {
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(59, 130, 246, 0.3);
  padding: 0.25rem 0.6rem;
  border-radius: 8px;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #fff;
  white-space: nowrap;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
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
.remove-btn:hover { color: #ef4444; }

.prompt-input {
  width: 100%;
  background: transparent;
  border: none;
  padding: 0.25rem 1rem;
  font-size: 1.125rem;
  color: #fff;
}

.prompt-input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.generate-btn {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  border: none;
  padding: 0 2rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1.05rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 48px;
  margin-right: 0.5rem;
  flex-shrink: 0;
  cursor: pointer;
}

.generate-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #60a5fa, #3b82f6);
  box-shadow: 0 0 15px var(--accent-glow);
}
.generate-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.arrow { transition: transform 0.2s; }
.generate-btn:hover:not(:disabled) .arrow { transform: translateX(4px); }

.suggestions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  flex-wrap: wrap;
  justify-content: center;
}

.suggestion-chip {
  padding: 0.6rem 1.25rem;
  border-radius: 99px;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.suggestion-chip:hover {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
}
</style>
