<script setup lang="ts">
import { ref, onMounted } from 'vue'

const props = defineProps<{ small?: boolean }>()

const tips = [
  "Instantiating multi-modal vision models...",
  "Compiling tailwind utility classes...",
  "Synthesizing DOM structures...",
  "Applying structural animations...",
  "Engineering pixel-perfect layouts..."
]

const currentTip = ref(tips[0])

onMounted(() => {
  if (!props.small) {
    let idx = 0
    setInterval(() => {
      idx = (idx + 1) % tips.length
      currentTip.value = tips[idx]
    }, 2500)
  }
})
</script>

<template>
  <div :class="['loading-container', { glass: !small, small: small }]">
    
    <!-- Large Premium Loader -->
    <div v-if="!small" class="premium-loader">
      <div class="orb-container">
        <div class="orb"></div>
        <div class="orb-ring"></div>
        <div class="orb-ring delayed"></div>
      </div>
      
      <h2 class="loading-text">
        <span class="magic-sparkle">✨</span> Lumina Engine Active
      </h2>
      
      <div class="tip-carousel">
        <p :key="currentTip" class="slide-up-txt">{{ currentTip }}</p>
      </div>

      <div class="progress-bar-container">
        <div class="progress-bar-fill"></div>
      </div>
    </div>

    <!-- Small Chat Loader -->
    <div v-else class="small-loader">
       <div class="typing-indicator">
         <span></span><span></span><span></span>
       </div>
       <p class="loading-subtext-small">AI Engineer is compiling...</p>
    </div>
    
  </div>
</template>

<style scoped>
.loading-container {
  padding: 4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-width: 450px;
  animation: fadeIn 0.4s ease;
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}

.loading-container.small {
  padding: 1rem;
  min-width: auto;
  border: none;
  box-shadow: none;
  background: transparent;
  align-items: flex-start;
}

@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.98); }
  to { opacity: 1; transform: scale(1); }
}

/* Premium Orb Loader */
.orb-container {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto 2.5rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.orb {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899);
  border-radius: 50%;
  box-shadow: 0 0 30px rgba(139, 92, 246, 0.6);
  animation: pulseOrb 2s infinite ease-in-out alternate;
  z-index: 2;
}

.orb-ring, .orb-ring.delayed {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 2px solid rgba(139, 92, 246, 0.3);
  border-radius: 50%;
  animation: ripple 2.5s infinite cubic-bezier(0.1, 0.8, 0.3, 1);
  z-index: 1;
}

.orb-ring.delayed {
  animation-delay: 1.25s;
}

@keyframes pulseOrb {
  0% { transform: scale(0.8); }
  100% { transform: scale(1.1); box-shadow: 0 0 50px rgba(236, 72, 153, 0.8); }
}

@keyframes ripple {
  0% { transform: scale(0.4); opacity: 1; }
  100% { transform: scale(1.5); opacity: 0; }
}

/* Typography */
.loading-text {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  background: linear-gradient(to right, #ffffff, #94a3b8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: center;
}

.magic-sparkle {
  font-size: 1.5rem;
  animation: spin 3s linear infinite;
}

@keyframes spin { 100% { transform: rotate(360deg); } }

.tip-carousel {
  height: 24px;
  overflow: hidden;
  margin-bottom: 2rem;
}

.slide-up-txt {
  color: #64748b;
  font-size: 0.95rem;
  font-weight: 500;
  animation: slideUp 0.4s ease forwards;
  margin: 0;
}

@keyframes slideUp {
  0% { opacity: 0; transform: translateY(10px); }
  100% { opacity: 1; transform: translateY(0); }
}

/* Progress Bar */
.progress-bar-container {
  width: 100%;
  height: 4px;
  background: rgba(255,255,255,0.05);
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  width: 30%;
  background: linear-gradient(90deg, transparent, #3b82f6, #ec4899, transparent);
  border-radius: 4px;
  animation: shiftLoader 1.5s infinite linear;
}

@keyframes shiftLoader {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(300%); }
}

/* Small Chat Loader */
.small-loader {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  background: rgba(255,255,255,0.03);
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.05);
}

.typing-indicator {
  display: flex;
  gap: 4px;
}

.typing-indicator span {
  width: 6px;
  height: 6px;
  background: #3b82f6;
  border-radius: 50%;
  animation: typeBounce 1.4s infinite both;
}

.typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
.typing-indicator span:nth-child(2) { animation-delay: -0.16s; }

@keyframes typeBounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); box-shadow: 0 0 8px rgba(59,130,246,0.6); }
}

.loading-subtext-small {
  color: #94a3b8;
  font-size: 0.85rem;
  margin: 0;
  font-weight: 500;
}
</style>
