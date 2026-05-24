<script setup lang="ts">
import { ref, onMounted } from 'vue'

const props = defineProps<{ session: any }>()
const emit = defineEmits<{
  (e: 'load-project', project: any): void
  (e: 'close'): void
}>()

const history = ref<any[]>([])

onMounted(() => {
  if (!props.session?.user?.id) return;
  const raw = localStorage.getItem(`lumina_history_${props.session.user.id}`)
  if (raw) {
    let parsed = JSON.parse(raw)
    // Filter out logically expired projects strictly older than 3 Days (72 hours)
    const threeDaysAgo = Date.now() - (3 * 24 * 60 * 60 * 1000)
    parsed = parsed.filter((p: any) => p.timestamp > threeDaysAgo)
    history.value = parsed.sort((a: any, b: any) => b.timestamp - a.timestamp)
    
    // Garbage connect local system by saving highly pruned objects
    localStorage.setItem(`lumina_history_${props.session.user.id}`, JSON.stringify(parsed))
  }
})

function loadProject(project: any) {
  emit('load-project', project)
  emit('close')
}
</script>

<template>
  <div class="dashboard-wrapper glass">
    <div class="header">
      <h2>Welcome back, {{ session?.user?.user_metadata?.username || 'Founder' }}</h2>
      <button @click="emit('close')" class="close-btn">×</button>
    </div>
    
    <div class="user-stats">
      <div class="stat-card">
        <h4>Current Access</h4>
        <p class="plan-badge">Lumina Starter</p>
      </div>
      <div class="stat-card usage-card">
        <h4>Daily Generation Usage</h4>
        <p><strong>{{ session?.user?.user_metadata?.lumina_usage?.count || 0 }}</strong> / 3 per day</p>
      </div>
    </div>

    <div class="history-section">
      <h3>Your Active Vault (72 Hours)</h3>
      <p class="subtext">Previous iterations strictly vanish entirely automatically after exactly 3 days securely.</p>
      
      <div v-if="history.length === 0" class="empty-state">
        <p>Your vault is currently empty. Generate your first website to see it here!</p>
      </div>
      <div v-else class="grid">
        <div v-for="project in history" :key="project.timestamp" class="project-card glass" @click="loadProject(project)">
          <div class="preview-mini">
            <span class="icon">💻</span>
            <div class="meta">
              <span class="date">{{ new Date(project.timestamp).toLocaleDateString() }} {{ new Date(project.timestamp).toLocaleTimeString() }}</span>
              <span class="prompt">{{ project.messages?.[0]?.content?.substring(0, 60) || 'Website Project' }}…</span>
              <span class="size">{{ Math.round((project.code?.html?.length || 0) / 1024) }} KB</span>
            </div>
          </div>
          <div class="card-action">Load Pipeline →</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-wrapper {
  padding: 2.5rem;
  border-radius: 16px;
  background: rgba(13, 15, 18, 0.95);
  border: 1px solid var(--glass-border);
  box-shadow: 0 0 50px rgba(0,0,0,0.5);
  width: 90vw;
  max-width: 800px;
  max-height: 85vh;
  overflow-y: auto;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2.5rem; }
.header h2 { font-size: 1.8rem; margin: 0; background: linear-gradient(135deg, #fff, #94a3b8); -webkit-background-clip: text; -webkit-text-fill-color: transparent;}
.close-btn { background: none; border: none; font-size: 2rem; color: #64748b; cursor: pointer; transition: color 0.2s; }
.close-btn:hover { color: #fff; }

.user-stats { display: flex; gap: 1rem; margin-bottom: 3rem; }
.stat-card {
  background: rgba(255,255,255,0.03);
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.05);
  flex: 1;
}
.stat-card h4 { color: #94a3b8; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; }
.plan-badge { display: inline-block; padding: 0.3rem 0.8rem; background: rgba(59,130,246,0.2); color: #60a5fa; border-radius: 20px; font-size: 0.9rem; font-weight: 600;}
.usage-card p { font-size: 1.25rem; color: #fff; }
.usage-card strong { color: #22c55e; }

.history-section h3 { font-size: 1.4rem; margin-bottom: 0.25rem; }
.subtext { color: #64748b; font-size: 0.85rem; margin-bottom: 1.5rem; }

.empty-state {
  text-align: center;
  padding: 3rem;
  border: 1px dashed rgba(255,255,255,0.1);
  border-radius: 12px;
  color: #64748b;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.25rem;
}

.project-card {
  padding: 1.25rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  background: rgba(0,0,0,0.2);
}

.project-card:hover { transform: translateY(-3px); background: rgba(255,255,255,0.05); border-color: rgba(59,130,246,0.3); }

.preview-mini { display: flex; align-items: center; gap: 1rem; }
.icon { font-size: 2rem; background: rgba(255,255,255,0.05); padding: 0.75rem; border-radius: 8px; }
.meta { display: flex; flex-direction: column; gap: 0.3rem; }
.date { color: #fff; font-weight: 500; font-size: 0.95rem; }
.prompt { color: #94a3b8; font-size: 0.8rem; font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 220px; }
.size { color: #64748b; font-size: 0.8rem; }

.card-action {
  font-size: 0.85rem;
  color: #3b82f6;
  font-weight: 600;
  text-align: right;
}

@media (max-width: 768px) {
  .dashboard-wrapper {
    padding: 1.5rem 1rem;
    width: 95vw;
  }
  .header h2 {
    font-size: 1.4rem;
  }
  .user-stats {
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 2rem;
  }
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
