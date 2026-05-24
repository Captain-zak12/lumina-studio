<script setup lang="ts">
import { ref, onMounted } from 'vue'

defineEmits(['get-started'])

const scrolled = ref(false)
const codeSnippet = ref('')
const fullCode = `<template>
  <DashboardLayout>
    <Sidebar :nav="routes" />
    <MainContent>
       <HeroMetricCard :value="4890" :trend="'+14%'" />
       <RevenueChart :data="monthlyData" />
       <!-- AI Injected DOM -->
    </MainContent>
  </DashboardLayout>
</template>

<style scoped>
.glass-panel { backdrop-filter: blur(16px); }
</style>`

onMounted(() => {
  window.addEventListener('scroll', () => {
    scrolled.value = window.scrollY > 50
  })

  let i = 0
  const typeWriter = () => {
    if (i < fullCode.length) {
      codeSnippet.value += fullCode.charAt(i)
      i++
      setTimeout(typeWriter, 12)
    } else {
      setTimeout(() => { i = 0; codeSnippet.value = '' }, 5000)
    }
  }
  setTimeout(typeWriter, 1000)
})
</script>

<template>
  <div class="landing-page dark-theme">
    <!-- Grid & Glow Backgrounds -->
    <div class="ambient-glow top-right"></div>
    <div class="ambient-glow bottom-left"></div>
    <div class="cyber-grid"></div>

    <nav :class="['navbar', { 'scrolled-glass': scrolled }]">
      <div class="logo">
         <div class="logo-mark"></div>
         Lumina<span class="logo-accent">Studio</span>
      </div>
      <div class="nav-links">
        <a href="#features">Platform</a>
        <a href="#workflow">Architecture</a>
        <div class="button-group">
          <button class="login-btn outline" @click="$emit('get-started')">Log In</button>
          <button class="login-btn primary-glow shine-effect" @click="$emit('get-started')">Start Engineering ➔</button>
        </div>
      </div>
    </nav>
    
    <header class="hero">
      <div class="hero-wallpaper-container">
         <div class="hero-wallpaper-replacement"></div>
         <div class="wallpaper-overlay"></div>
      </div>
      
      <div class="badge-container">
        <div class="glowing-badge">
          <span class="pulse-dot"></span>
          <span>Trusted by 500+ Engineers Worldwide</span>
        </div>
      </div>
      
      <h1 class="headline">Don't code UI.<br/><span class="highlight-gradient">Generate it natively.</span></h1>
      <p class="subheadline">Lumina is the world's most advanced AI structural IDE. Describe your vision, or upload a design mockup, and watch our multi-modal engine compile production-ready, pixel-perfect Vue/React web apps instantly.</p>
      
      <div class="hero-actions">
         <button class="cta-btn massive-glow shine-effect" @click="$emit('get-started')">Launch the Lumina Engine <span class="arrow">→</span></button>
         <div class="live-status">
            <span class="dot green"></span> System Online & Fast
         </div>
      </div>

      <div class="dashboard-preview">
         <div class="glass-orb orb-1"></div>
         <div class="glass-orb orb-2"></div>
         <div class="mac-header">
           <div class="traffic-lights">
              <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
           </div>
           <div class="url-bar">🔒 app.lumina-studio.in/editor</div>
         </div>
         <div class="preview-body">
            <aside class="mock-sidebar">
               <div class="mock-line title"></div>
               <div class="mock-line short"></div>
               <div class="mock-line"></div>
               <div class="mock-line short mt-auto"></div>
            </aside>
            <main class="mock-canvas">
               <div class="code-window">
                  <div class="code-header">App.vue</div>
                  <pre><code>{{ codeSnippet }}<span class="cursor">|</span></code></pre>
               </div>
               <div class="floating-vision-card">
                  <div class="scan-line"></div>
                  <div class="vision-info">
                    <span class="vision-icon">⚡</span>
                    <div>
                      <strong>AI Compiling</strong>
                      <span>96 nodes synthesized</span>
                    </div>
                  </div>
               </div>
            </main>
         </div>
      </div>
    </header>

    <section class="logos-section">
      <p class="trusted-text">STRUCTURAL TECHNOLOGIES ENABLING LUMINA</p>
      <div class="logo-ticker">
         <div class="ticker-track">
            <span class="brand">VUE 3</span>
            <span class="brand">SUPABASE</span>
            <span class="brand">GEMINI</span>
            <span class="brand">VITE</span>
            <span class="brand">TYPESCRIPT</span>
            <span class="brand">VERCEL</span>
            <!-- duplication for infinite scroll -->
            <span class="brand">VUE 3</span>
            <span class="brand">SUPABASE</span>
            <span class="brand">GEMINI</span>
            <span class="brand">VITE</span>
            <span class="brand">TYPESCRIPT</span>
            <span class="brand">VERCEL</span>
         </div>
      </div>
    </section>

    <section class="bento-grid-section" id="features">
      <div class="section-badge">Platform Capabilities</div>
      <h2 class="section-title">An entire engineering department,<br/>condensed into a <span class="highlight-wireframe">single API.</span></h2>
      
      <div class="bento-container">
         <div class="bento-card massive glass-card">
            <div class="bento-content">
               <h3>Multi-Modal Vision Recognition</h3>
               <p>Upload a raw `.png` of your Figma design, attach a `students.csv`, and prompt the engine. Lumina inherently understands geometry, extracting typography, padding, and layout architecture intelligently.</p>
            </div>
            <div class="bento-visual vision-graphic">
               <div class="wireframe-grid">
                  <div class="wb-box"></div>
                  <div class="wb-box active-scan">
                     <div class="scanning-laser"></div>
                  </div>
                  <div class="wb-box"></div>
               </div>
               <div class="floating-data-tag">Processing Flexbox...</div>
            </div>
         </div>
         
         <div class="bento-card glass-card">
            <div class="bento-content">
               <h3>Contextual DOM Inspector</h3>
               <p>Click directly onto the generated iframe to isolate and target specific Vue components natively into your chat.</p>
            </div>
            <div class="bento-visual inspector-graphic">
               <div class="mock-btn">
                 Button
                 <div class="inspect-tooltip">&lt;button class="primary"&gt;</div>
               </div>
               <div class="animated-cursor">👆</div>
            </div>
         </div>
         
         <div class="bento-card glass-card">
            <div class="bento-content">
               <h3>Iterative Threading</h3>
               <p>Lumina uniquely maintains component history natively via physical conversational memory state.</p>
            </div>
            <div class="bento-visual threading-graphic">
               <div class="thread-node t1">V1</div>
               <div class="thread-line"></div>
               <div class="thread-node t2 active">V2</div>
               <div class="thread-line"></div>
               <div class="thread-node t3">V3</div>
            </div>
         </div>
         
         <div class="bento-card horizontal glass-card">
            <div class="bento-content">
               <h3>Vanilla SPA Generation</h3>
               <p>The compiler perfectly wires multi-page logic, allowing you to generate massive robust applications securely inside index bundles without full reloads.</p>
            </div>
            <div class="bento-visual routing-graphic">
               <div class="route-box r-home">/layout</div>
               <div class="route-arrow">➔</div>
               <div class="route-box r-dash active-route">/dash</div>
               <div class="route-arrow">➔</div>
               <div class="route-box r-settings">/app</div>
            </div>
         </div>
      </div>
    </section>

    <section class="workflow-section" id="workflow">
      <h2 class="section-title">Deployment Protocol</h2>
      <div class="timeline">
         <div class="step-card glass-card">
            <div class="step-num">01</div>
            <h3>Define Context</h3>
            <p>Upload mockups and type requirements into the portal.</p>
         </div>
         <div class="timeline-connector"></div>
         <div class="step-card glass-card">
            <div class="step-num">02</div>
            <h3>Render Sandbox</h3>
            <p>The API completely compiles the string into an isolated iframe.</p>
         </div>
         <div class="timeline-connector"></div>
         <div class="step-card glass-card">
            <div class="step-num">03</div>
            <h3>Inspect & Iterate</h3>
            <p>Target flawed elements with the Inspector and continuously inject fixes.</p>
         </div>
      </div>
    </section>

    <section class="end-cta">
      <div class="cta-box glass-card">
         <div class="sparkles">✨</div>
         <h2>Ready to become a 10x Engineer?</h2>
         <p>Join the revolution and stop writing boilerplate UI forever.</p>
         <button class="cta-btn massive-glow" @click="$emit('get-started')">Evolve Your Workflow ➔</button>
      </div>
    </section>

    <footer class="footer">
      <div class="footer-content">
        <div class="logo">
           Lumina<span class="logo-accent">Studio</span>
        </div>
        <p>© 2026 Lumina Studio (lumina-studio.in). All rights expressly reserved.</p>
        <div class="footer-links">
           <a href="mailto:hello.lumina.studios@gmail.com">Contact Founder</a>
           <a href="mailto:support.lumina.studio.in@gmail.com">24/7 Tech Support</a>
           <a href="mailto:billing.lumina.studio.in@gmail.com">Billing</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap');

/* Base Layout & Theme */
.dark-theme {
  --bg-deep: #050505;
  --bg-surface: #0a0a0c;
  --glass-bg: rgba(255, 255, 255, 0.02);
  --glass-border: rgba(255, 255, 255, 0.08);
  --accent-base: #3b82f6;
  --accent-secondary: #8b5cf6;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  
  font-family: 'Inter', sans-serif;
  background-color: var(--bg-deep);
  color: var(--text-primary);
  overflow-x: hidden;
}

/* Atmospheric Backgrounds */
.cyber-grid {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background-size: 50px 50px;
  background-image: linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  mask-image: linear-gradient(to bottom, black 20%, transparent 80%);
  -webkit-mask-image: linear-gradient(to bottom, black 20%, transparent 80%);
  z-index: 0;
  pointer-events: none;
}

.ambient-glow {
  position: absolute;
  width: 600px;
  height: 600px;
  border-radius: 50%;
  filter: blur(140px);
  z-index: 0;
  pointer-events: none;
}
.top-right {
  top: -100px; right: -100px;
  background: radial-gradient(circle, rgba(59, 130, 246, 0.15), transparent 70%);
}
.bottom-left {
  bottom: 0px; left: -100px;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.12), transparent 70%);
}

.glass-card {
  background: rgba(15, 15, 20, 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
}

/* Nav */
.navbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 4rem;
  transition: all 0.3s ease;
  border-bottom: 1px solid transparent;
}
.scrolled-glass {
  background: rgba(5, 5, 5, 0.75);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--glass-border);
}

.logo {
  display: flex;
  align-items: center;
  font-weight: 800;
  font-size: 1.5rem;
  letter-spacing: -0.04em;
  color: #fff;
  z-index: 2;
}
.logo-mark {
  width: 20px; height: 20px;
  background: linear-gradient(135deg, var(--accent-base), var(--accent-secondary));
  border-radius: 4px;
  margin-right: 0.5rem;
  box-shadow: 0 0 15px rgba(59, 130, 246, 0.5);
}
.logo-accent { color: var(--text-secondary); }

.nav-links {
  display: flex;
  align-items: center;
  gap: 2.5rem;
  z-index: 2;
}
.nav-links a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  transition: color 0.2s;
}
.nav-links a:hover { color: #fff; }
.button-group { display: flex; gap: 1rem; }

/* Buttons */
.login-btn, .cta-btn {
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-btn { padding: 0.6rem 1.25rem; font-size: 0.9rem; }
.login-btn.outline {
  background: transparent;
  border: 1px solid var(--glass-border);
  color: #fff;
}
.login-btn.outline:hover { background: rgba(255,255,255,0.05); }

.primary-glow {
  background: #fff;
  color: #000;
  border: none;
}
.primary-glow:hover {
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

.cta-btn { padding: 1rem 2rem; font-size: 1.05rem; }
.massive-glow {
  background: linear-gradient(135deg, var(--accent-base), var(--accent-secondary));
  color: #fff;
  border: none;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}
.massive-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(59, 130, 246, 0.5);
}
.massive-glow .arrow { margin-left: 0.5rem; transition: transform 0.2s; }
.massive-glow:hover .arrow { transform: translateX(4px); }

/* Shine Effect for Premium CTA's */
.shine-effect {
  position: relative;
  overflow: hidden;
}
.shine-effect::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(45deg) translateY(-100%);
  animation: sweep 4s infinite cubic-bezier(0.2, 0.8, 0.2, 1.2);
  pointer-events: none;
}
@keyframes sweep {
  0% { transform: rotate(45deg) translateY(-100%); }
  30%, 100% { transform: rotate(45deg) translateY(100%); }
}

.live-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #64748b;
  margin-top: 1.5rem;
}

.terminal-btn {
  background: rgba(0,0,0,0.4);
  color: var(--text-secondary);
  border: 1px solid var(--glass-border);
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.9rem;
  padding: 1rem 1.5rem;
}
.terminal-btn:hover { border-color: rgba(255,255,255,0.2); color: #fff; }
.cmd-prompt { color: #22c55e; margin-right: 0.5rem; font-weight: bold; }

.hero-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 2rem;
}

/* Hero Section */
.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8rem 1rem 4rem;
  text-align: center;
  z-index: 10;
}

.hero-wallpaper-container {
  position: absolute;
  top: -10%; left: 0; width: 100%; height: 120%;
  z-index: -1;
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: 0.35;
  pointer-events: none;
}

.hero-wallpaper-replacement {
  width: 100%;
  height: 100%;
  max-width: 1200px;
  background: radial-gradient(circle at center, rgba(59, 130, 246, 0.08), transparent 70%);
  filter: blur(80px);
  animation: floatWallpaper 15s ease-in-out infinite alternate;
}

.wallpaper-overlay {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: linear-gradient(to bottom, rgba(5,5,5,0.1) 0%, var(--bg-deep) 100%);
}

.badge-container {
  margin-bottom: 2rem;
  animation: fadeDown 0.8s ease backwards;
}
.glowing-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.3);
  padding: 0.4rem 1rem;
  border-radius: 99px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #60a5fa;
  box-shadow: 0 0 20px rgba(59, 130, 246, 0.2);
}
.pulse-dot {
  width: 8px; height: 8px;
  background: #3b82f6;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.headline {
  font-size: clamp(3rem, 6vw, 5.5rem);
  line-height: 1.05;
  font-weight: 800;
  letter-spacing: -0.04em;
  margin-bottom: 1.5rem;
  color: #fff;
  animation: fadeUp 1s ease 0.1s backwards;
}
.highlight-gradient {
  background: linear-gradient(135deg, #fff, #9ca3af);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  position: relative;
}

.subheadline {
  font-size: 1.15rem;
  color: var(--text-secondary);
  max-width: 650px;
  line-height: 1.7;
  margin-bottom: 3rem;
  animation: fadeUp 1s ease 0.2s backwards;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  animation: fadeUp 1s ease 0.3s backwards;
}

/* Dashboard Mockup */
.dashboard-preview {
  margin-top: 5rem;
  width: 100%;
  max-width: 1000px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #000;
  box-shadow: 0 30px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05);
  position: relative;
  z-index: 2;
  animation: floatMockup 8s ease-in-out infinite;
  overflow: hidden;
}

.glass-orb {
  position: absolute;
  width: 200px; height: 200px;
  background: var(--accent-base);
  filter: blur(100px);
  z-index: -1;
  opacity: 0.5;
}
.orb-1 { top: -50px; left: -50px; background: #8b5cf6; }
.orb-2 { bottom: -50px; right: -50px; background: #3b82f6; }

.mac-header {
  display: flex;
  align-items: center;
  padding: 1rem 1.5rem;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.traffic-lights { display: flex; gap: 8px; }
.traffic-lights .dot { width: 12px; height: 12px; border-radius: 50%; }
.traffic-lights .red { background: #ff5f56; }
.traffic-lights .yellow { background: #ffbd2e; }
.traffic-lights .green { background: #27c93f; }
.url-bar {
  flex: 1;
  text-align: center;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.75rem;
  color: var(--text-secondary);
  background: rgba(0,0,0,0.5);
  margin: 0 4rem;
  padding: 0.25rem;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,0.05);
}

.preview-body {
  display: flex;
  height: 400px;
  background: #0a0a0c;
}

.mock-sidebar {
  width: 200px;
  border-right: 1px solid rgba(255, 255, 255, 0.05);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.mock-line { height: 12px; border-radius: 6px; background: rgba(255, 255, 255, 0.1); width: 100%; }
.mock-line.short { width: 60%; }
.mock-line.title { height: 16px; margin-bottom: 1.5rem; background: rgba(255, 255, 255, 0.2); }
.mt-auto { margin-top: auto; }

.mock-canvas {
  flex: 1;
  padding: 2rem;
  position: relative;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,0.01) 0px, rgba(255,255,255,0.01) 2px, transparent 2px, transparent 10px);
}

.code-window {
  width: 100%; height: 100%;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.9rem;
  color: #a78bfa;
  line-height: 1.6;
  text-align: left;
}
.cursor {
  display: inline-block;
  width: 10px;
  animation: blink 1s step-end infinite;
}

.floating-vision-card {
  position: absolute;
  top: 30px; right: 30px;
  background: rgba(15, 15, 20, 0.9);
  border: 1px solid rgba(59, 130, 246, 0.4);
  backdrop-filter: blur(10px);
  padding: 1rem;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  overflow: hidden;
  animation: floatMockup 4s ease-in-out infinite alternate;
}
.scan-line {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: var(--accent-base);
  box-shadow: 0 0 10px var(--accent-base);
  animation: scan 2s linear infinite;
}
.vision-info { display: flex; align-items: center; gap: 1rem; text-align: left; }
.vision-icon { font-size: 1.5rem; }
.vision-info strong { display: block; font-size: 0.85rem; color: #fff; }
.vision-info span { font-size: 0.75rem; color: #60a5fa; }

/* Ticker Section */
.logos-section {
  padding: 3rem 0;
  border-top: 1px solid var(--glass-border);
  border-bottom: 1px solid var(--glass-border);
  background: rgba(255,255,255,0.01);
  overflow: hidden;
  text-align: center;
}
.trusted-text { font-size: 0.75rem; letter-spacing: 0.1em; color: var(--text-secondary); margin-bottom: 2rem; }
.logo-ticker {
  width: 100%;
  overflow: hidden;
  mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
}
.ticker-track {
  display: flex;
  width: 200%;
  animation: ticker 30s linear infinite;
}
.brand {
  flex: 1;
  font-size: 1.25rem;
  font-weight: 800;
  color: rgba(255,255,255,0.3);
  letter-spacing: -0.02em;
}

/* Bento Grid */
.bento-grid-section {
  padding: 8rem 4rem;
  max-width: 1400px;
  margin: 0 auto;
}
.section-badge {
  display: inline-block;
  color: var(--accent-base);
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.section-title {
  font-size: 3.5rem;
  font-weight: 800;
  margin-bottom: 4rem;
  line-height: 1.1;
  letter-spacing: -0.03em;
}
.highlight-wireframe {
  background: linear-gradient(to right, #3b82f6, #2dd4bf);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.bento-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: minmax(280px, auto);
  gap: 1.5rem;
}
.bento-card {
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  transition: border-color 0.3s, transform 0.3s;
  position: relative;
  overflow: hidden;
}
.bento-card:hover { border-color: rgba(255,255,255,0.2); transform: translateY(-3px); }
.massive { grid-column: span 2; grid-row: span 2; display: flex; flex-direction: column; }
.horizontal { grid-column: span 2; }
.bento-content { z-index: 2; position: relative; }
.bento-card h3 { font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem; color: #fff; }
.bento-card p { font-size: 1.05rem; color: var(--text-secondary); line-height: 1.6; }
.icon-wrap { font-size: 2.5rem; margin-bottom: 1.5rem; }

/* BENTO ANIMATIONS */
.bento-visual { flex: 1; margin-top: 2rem; border-radius: 12px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.05); position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; min-height: 180px; }

/* Vision Graphic */
.vision-graphic { background: radial-gradient(circle at center, rgba(59,130,246,0.1), transparent 70%); }
.wireframe-grid { display: flex; gap: 1rem; width: 80%; }
.wb-box { height: 120px; flex: 1; background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.2); border-radius: 8px; position: relative; overflow: hidden; }
.active-scan { border-color: var(--accent-base); box-shadow: 0 0 20px rgba(59,130,246,0.2); }
.scanning-laser { position: absolute; top: 0; left: 0; width: 100%; height: 2px; background: #3b82f6; box-shadow: 0 0 15px #3b82f6, 0 0 30px #3b82f6; animation: scanLaser 3s ease-in-out infinite alternate; }
.floating-data-tag { position: absolute; bottom: 20px; background: rgba(59,130,246,0.9); color: #fff; padding: 0.5rem 1rem; border-radius: 99px; font-size: 0.8rem; font-family: 'JetBrains Mono', monospace; font-weight: bold; animation: floatMockup 3s ease-in-out infinite alternate; box-shadow: 0 5px 15px rgba(59,130,246,0.4); }

/* Inspector Graphic */
.inspector-graphic { background: radial-gradient(circle at center, rgba(139,92,246,0.1), transparent 70%); }
.mock-btn { background: #3b82f6; color: #fff; padding: 1rem 2rem; border-radius: 8px; font-weight: 600; position: relative; animation: buttonPulse 4s infinite; transition: all 0.3s; border: 2px solid transparent; }
.inspect-tooltip { position: absolute; top: -50px; left: 50%; transform: translateX(-50%); background: #1a1a2e; color: #a78bfa; padding: 0.5rem 1rem; border-radius: 6px; font-family: monospace; font-size: 0.8rem; opacity: 0; animation: tooltipShow 4s infinite; border: 1px solid #8b5cf6; white-space: nowrap; }
.animated-cursor { position: absolute; font-size: 2rem; top: 70%; left: 60%; transform: translate(-50%, -50%); animation: cursorMove 4s infinite cubic-bezier(0.4, 0, 0.2, 1); filter: drop-shadow(0 5px 10px rgba(0,0,0,0.5)); z-index: 10; }

/* Threading Graphic */
.threading-graphic { background: radial-gradient(circle at center, rgba(34,197,94,0.1), transparent 70%); flex-direction: row; gap: 1rem; padding: 2rem; }
.thread-node { width: 50px; height: 50px; background: rgba(255,255,255,0.05); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 2px solid rgba(255,255,255,0.1); position: relative; z-index: 2; color: #64748b; }
.thread-node.active { background: #22c55e; color: #000; border-color: #4ade80; box-shadow: 0 0 25px rgba(34,197,94,0.5); animation: nodePulse 2s infinite; }
.thread-line { height: 2px; width: 40px; background: rgba(255,255,255,0.1); position: relative; }
.thread-line::after { content: ''; position: absolute; top: 0; left: 0; height: 100%; width: 0%; background: #22c55e; animation: loadLine 4s infinite; }

/* Routing Graphic */
.routing-graphic { background: repeating-linear-gradient(90deg, transparent 0px, transparent 40px, rgba(255,255,255,0.02) 40px, rgba(255,255,255,0.02) 80px); flex-direction: row; gap: 1rem; padding: 2rem; }
.route-box { padding: 0.75rem 1.5rem; background: #000; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; font-family: monospace; color: #94a3b8; transition: all 0.3s; }
.route-box.active-route { border-color: #eab308; color: #eab308; background: rgba(234,179,8,0.1); box-shadow: 0 0 20px rgba(234,179,8,0.2); animation: routeHop 6s infinite; }
.route-arrow { color: rgba(255,255,255,0.2); }

/* Workflow Timeline */
.workflow-section {
  padding: 8rem 4rem;
  background: rgba(255,255,255,0.01);
  border-top: 1px solid var(--glass-border);
  text-align: center;
}
.timeline {
  display: flex;
  justify-content: center;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  gap: 2rem;
}
.step-card {
  flex: 1;
  padding: 3rem 2rem;
  text-align: left;
  border: 1px solid rgba(255,255,255,0.05);
  position: relative;
}
.step-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 3rem;
  font-weight: 800;
  color: rgba(255,255,255,0.05);
  position: absolute;
  top: 1rem; right: 1.5rem;
}
.step-card h3 { font-size: 1.35rem; margin-bottom: 0.5rem; font-weight: 700; color: #e2e8f0; }
.step-card p { color: var(--text-secondary); line-height: 1.5; font-size: 0.95rem; }
.timeline-connector {
  width: 50px; height: 1px;
  background: var(--glass-border);
}

/* Footer & CTA */
.end-cta { padding: 8rem 2rem; display: flex; justify-content: center; }
.cta-box {
  max-width: 800px; width: 100%;
  padding: 5rem 2rem;
  text-align: center;
  border: 1px solid rgba(59, 130, 246, 0.3);
  background: radial-gradient(circle, rgba(59,130,246,0.05), transparent 70%);
}
.cta-box h2 { font-size: 3rem; font-weight: 800; margin-bottom: 1rem; }
.cta-box p { color: var(--text-secondary); margin-bottom: 3rem; font-size: 1.15rem; }
.cta-box button { margin: 0 auto; }
.sparkles { font-size: 2rem; margin-bottom: 1rem; }

.footer {
  padding: 3rem 4rem;
  border-top: 1px solid var(--glass-border);
  text-align: center;
}
.footer-content { display: flex; flex-direction: column; align-items: center; gap: 1rem; }
.footer p { color: #475569; font-size: 0.9rem; margin-bottom: 0.5rem;}
.footer-links { display: flex; gap: 2rem; margin-top: 0.5rem; }
.footer-links a { color: #64748b; text-decoration: none; font-size: 0.85rem; transition: color 0.2s; }
.footer-links a:hover { color: #fff; text-decoration: underline;}

/* Keyframes */
@keyframes floatWallpaper {
  0% { transform: scale(1) translateY(0); opacity: 0.4; filter: drop-shadow(0 0 40px rgba(59,130,246,0.3)); }
  50% { transform: scale(1.05) translateY(-15px); opacity: 0.7; filter: drop-shadow(0 0 60px rgba(139,92,246,0.5)); }
  100% { transform: scale(1) translateY(0); opacity: 0.4; filter: drop-shadow(0 0 40px rgba(59,130,246,0.3)); }
}

@keyframes fadeDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes scanLaser { 0% { top: 0; } 100% { top: calc(100% - 2px); } }
@keyframes cursorMove { 0%, 100% { top: 80%; left: 80%; } 20%, 30% { top: 60%; left: 55%; transform: translate(-50%, -50%) scale(0.9); } 50%, 60% { top: 25%; left: 35%; transform: translate(-50%, -50%) scale(1); } }
@keyframes buttonPulse { 0%, 15%, 40%, 100% { border-color: transparent; background: #3b82f6; box-shadow: none; } 20%, 35% { border-color: #8b5cf6; background: #2563eb; box-shadow: 0 0 30px rgba(139,92,246,0.5); } }
@keyframes tooltipShow { 0%, 15%, 40%, 100% { opacity: 0; transform: translateX(-50%) translateY(10px); } 20%, 35% { opacity: 1; transform: translateX(-50%) translateY(0); } }
@keyframes nodePulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; box-shadow: 0 0 10px rgba(34,197,94,0.2); } }
@keyframes loadLine { 0% { width: 0%; opacity: 1; } 80% { width: 100%; opacity: 1; } 100% { width: 100%; opacity: 0; } }
@keyframes routeHop { 0%, 100% { transform: translateY(0); } 30% { border-color: #eab308; color: #eab308; background: rgba(234,179,8,0.1); } 45% { transform: translateY(-5px); } 60% { border-color: rgba(255,255,255,0.1); color: #94a3b8; background: #000; box-shadow: none; } }
@keyframes fadeUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
@keyframes floatMockup { 0% { transform: translateY(0); } 50% { transform: translateY(-15px); } 100% { transform: translateY(0); } }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
@keyframes scan { 0% { top: 0; } 100% { top: 100%; } }
@keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(59,130,246,0.7); } 70% { box-shadow: 0 0 0 10px rgba(59,130,246,0); } 100% { box-shadow: 0 0 0 0 rgba(59,130,246,0); } }
@keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }

@media (max-width: 1024px) {
  .hero { padding: 4rem 1rem; }
  .headline { font-size: 3.5rem; }
  .bento-container { grid-template-columns: 1fr; }
  .massive, .horizontal { grid-column: span 1; }
  .timeline { flex-direction: column; }
  .timeline-connector { width: 1px; height: 50px; }
  .navbar { padding: 1rem; }
  .nav-links { display: none; }
}
</style>
