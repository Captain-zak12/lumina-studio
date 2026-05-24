<script setup lang="ts">
import { watch, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{
  code: { html: string; css: string; js: string }
}>()

const emit = defineEmits<{
  (e: 'reset'): void;
  (e: 'select-element', htmlString: string): void;
}>()

const isInspectMode = ref(false)
const iframeRef = ref<HTMLIFrameElement | null>(null)
let currentBlobUrl = ''

function buildHtmlDocument(): string {
  const isFullDoc = props.code.html.trimStart().startsWith('<!DOCTYPE') || props.code.html.trimStart().startsWith('<html')

  const inspectScript = `<script>
    (function(){
      let im=false,hEl=null,oO='',oBg='';
      window.addEventListener('message',e=>{
        if(e.data&&e.data.type==='toggle-inspect'){
          im=e.data.value;
          if(!im&&hEl){hEl.style.outline=oO;hEl.style.backgroundColor=oBg;hEl.style.cursor='';hEl=null;}
        }
      });
      document.addEventListener('mouseover',e=>{
        if(!im||e.target.tagName==='BODY'||e.target.tagName==='HTML')return;
        hEl=e.target;oO=hEl.style.outline;oBg=hEl.style.backgroundColor;
        hEl.style.outline='2px dashed #3b82f6';hEl.style.backgroundColor='rgba(59,130,246,0.1)';hEl.style.cursor='crosshair';
      });
      document.addEventListener('mouseout',e=>{
        if(!im||!hEl)return;
        hEl.style.outline=oO;hEl.style.backgroundColor=oBg;hEl.style.cursor='';
      });
      document.addEventListener('click',e=>{
        if(!im)return;e.preventDefault();e.stopPropagation();
        if(!hEl)return;
        hEl.style.outline=oO;hEl.style.backgroundColor=oBg;hEl.style.cursor='';
        window.parent.postMessage({type:'element-selected',outerHTML:hEl.outerHTML},'*');
        im=false;window.parent.postMessage({type:'turn-off-inspect'},'*');
      },true);
    })();
  <\/script>`

  if (isFullDoc) {
    // Inject the inspect script before </body>
    return props.code.html.replace(/<\/body>/i, `${inspectScript}</body>`)
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${props.code.css}</style>
</head>
<body style="margin:0;padding:0;min-height:100vh;">
  ${props.code.html}
  <script>try{${props.code.js}}catch(e){console.error('JS:',e)}<\/script>
  ${inspectScript}
</body>
</html>`
}

function refreshIframe() {
  if (!iframeRef.value) return
  // Revoke old blob to prevent memory leaks
  if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl)
  const htmlContent = buildHtmlDocument()
  const blob = new Blob([htmlContent], { type: 'text/html' })
  currentBlobUrl = URL.createObjectURL(blob)
  iframeRef.value.src = currentBlobUrl
}

function toggleInspect() {
  isInspectMode.value = !isInspectMode.value
  if (iframeRef.value?.contentWindow) {
    iframeRef.value.contentWindow.postMessage({ type: 'toggle-inspect', value: isInspectMode.value }, '*')
  }
}

const copyCode = () => {
  const html = props.code.html
  const css  = props.code.css
  const js   = props.code.js
  const text = css || js
    ? `<!-- HTML -->\n${html}\n\n/* CSS */\n${css}\n\n/* JS */\n${js}`
    : html
  navigator.clipboard.writeText(text)
  alert('Source code copied to clipboard!')
}

function handleMessage(e: MessageEvent) {
  if (e.data?.type === 'element-selected') emit('select-element', e.data.outerHTML)
  if (e.data?.type === 'turn-off-inspect') isInspectMode.value = false
}

// Watch for code changes and refresh iframe
watch(() => props.code, refreshIframe, { deep: true })

onMounted(() => {
  window.addEventListener('message', handleMessage)
  refreshIframe()
})

onUnmounted(() => {
  window.removeEventListener('message', handleMessage)
  if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl)
})
</script>

<template>
  <div class="preview-layout">
    <div class="toolbar glass">
      <button class="icon-btn" @click="$emit('reset')" title="Back">
        ← New Generation
      </button>
      <div class="actions">
        <button :class="['action-btn', isInspectMode ? 'glow-blue' : 'glass']" @click="toggleInspect">
          {{ isInspectMode ? '🔍 Inspecting (Click to Cancel)' : '🔍 Inspect Element' }}
        </button>
        <button class="action-btn glass" @click="copyCode">Copy Source</button>
        <button class="action-btn glow">Deploy to Vercel</button>
      </div>
    </div>
    
    <div class="iframe-container glass" :class="{'inspecting': isInspectMode }">
      <iframe ref="iframeRef" sandbox="allow-scripts allow-modals allow-popups allow-top-navigation-by-user-activation allow-forms" width="100%" height="100%" frameborder="0"></iframe>
    </div>
  </div>
</template>

<style scoped>
.preview-layout {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.5rem;
  background: rgba(13, 15, 18, 0.8);
  border-radius: 12px;
}

.icon-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-weight: 500;
  display: flex;
  align-items: center;
}

.icon-btn:hover {
  color: #fff;
  transform: none;
  cursor: pointer;
}

.actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.action-btn {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  color: #fff;
  border: 1px solid var(--glass-border);
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn.glow {
  background: linear-gradient(135deg, #10b981, #059669);
  border: none;
}
.action-btn.glow:hover { box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4); }

.action-btn.glow-blue {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

.iframe-container {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  padding: 0;
  position: relative;
  transition: box-shadow 0.3s ease;
}

.iframe-container.inspecting {
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.5);
}

iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
}
</style>
