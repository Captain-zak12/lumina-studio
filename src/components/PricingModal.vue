<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ (e: 'close'): void; (e: 'plan-activated', plan: string): void }>()

const loading = ref('')
const error   = ref('')

// Razorpay plan amounts in paise (₹ × 100)
const PLANS: Record<string, { amount: number; name: string; desc: string }> = {
  basic:  { amount: 49900,  name: 'Lumina Basic',  desc: 'Perfect for students' },
  pro:    { amount: 89900,  name: 'Lumina Pro',    desc: 'Save 50 hours of coding' },
  agency: { amount: 149900, name: 'Lumina Agency', desc: 'For Agencies & Founders' },
}

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).Razorpay) return resolve()
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Razorpay SDK. Check your internet connection.'))
    document.head.appendChild(script)
  })
}

async function handlePay(plan: string) {
  error.value = ''
  loading.value = plan

  try {
    const planConfig = PLANS[plan]
    await loadRazorpayScript()

    const orderRes = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan })
    })
    const orderData = await orderRes.json()
    if (!orderRes.ok) throw new Error(orderData.error || 'Failed to initialize payment order.')

    await new Promise<void>((resolve, reject) => {
      const rzp = new (window as any).Razorpay({
        key:         orderData.keyId,
        amount:      orderData.amount,
        currency:    'INR',
        name:        'Lumina Studio',
        description: planConfig.name,
        image:       'https://lumina-studio.in/favicon.ico',
        order_id:    orderData.orderId,
        theme:       { color: '#3b82f6' },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
                plan,
              })
            })
            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.verified) throw new Error(verifyData.error || 'Payment verification failed')
            
            localStorage.setItem('lumina_plan', plan)
            localStorage.setItem('lumina_payment_id', response.razorpay_payment_id || '')
            localStorage.setItem('lumina_plan_activated_at', Date.now().toString())
            emit('plan-activated', plan)
            resolve()
          } catch (e: any) { reject(e) }
        },
        modal: {
          ondismiss: () => reject(new Error('DISMISSED'))
        }
      })
      rzp.on('payment.failed', (r: any) => {
        reject(new Error(r.error?.description || 'Payment failed. Please try again.'))
      })
      rzp.open()
    })

    emit('close')

  } catch (e: any) {
    if (e.message !== 'DISMISSED') {
      error.value = e.message || 'Payment failed. Please try again.'
    }
  } finally {
    loading.value = ''
  }
}
</script>

<template>
  <div class="pricing-layout">
    <div class="pricing-modal glass">
      <button class="close-btn" @click="emit('close')">✕</button>
      <div class="glow-bg"></div>
      <div class="lock-icon">🔒</div>
      <h2>Unlock <span class="highlight">Unlimited Power</span></h2>
      <p class="subtitle">You've successfully tested the Lumina Engine. Upgrade to Pro to unlock unlimited engineering velocity and build better websites for your customers.</p>
      
      <div class="pricing-cards">
         <div class="card basic glass-panel">
            <h3>Lumina Basic</h3>
            <div class="price">₹499<span>/mo</span></div>
            <div class="card-desc">Perfect for students.</div>
            <ul>
               <li><span class="check">✓</span> 50 Fast Gen Limits</li>
               <li><span class="check">✓</span> Pure HTML/CSS Export</li>
               <li><span class="check">✓</span> Community Support Discord</li>
               <li class="disabled"><span>✕</span> Live Visual Inspector</li>
            </ul>
            <button @click="handlePay('basic')" :disabled="!!loading" class="plan-btn outline">
              {{ loading === 'basic' ? '⏳ Processing...' : 'Get Basic' }}
            </button>
         </div>
         
         <div class="card pro glow-card">
            <div class="popular-badge">Most Popular</div>
            <h3>Lumina Pro</h3>
            <div class="price">₹899<span>/mo</span></div>
            <div class="card-desc">Save 50 hours of coding.</div>
            <ul>
               <li><span class="check">★</span> Unlimited Generations</li>
               <li><span class="check">★</span> Vision Processing Maps</li>
               <li><span class="check">★</span> Full DOM Click-to-Edit</li>
               <li><span class="check">★</span> Commercial Ownership</li>
            </ul>
            <button @click="handlePay('pro')" :disabled="!!loading" class="plan-btn massive-glow">
              {{ loading === 'pro' ? '⏳ Processing...' : 'Unlock Pro Builder' }}
            </button>
         </div>

         <div class="card premium glass-panel">
            <h3>Lumina Agency</h3>
            <div class="price">₹1499<span>/mo</span></div>
            <div class="card-desc">For Agencies &amp; Founders.</div>
            <ul>
               <li><span class="check">⚡</span> Priority GPU Infrastructure</li>
               <li><span class="check">⚡</span> Native React/Vue Exporters</li>
               <li><span class="check">⚡</span> Private Enterprise Repos</li>
               <li><span class="check">⚡</span> Priority WhatsApp Support</li>
            </ul>
            <button @click="handlePay('agency')" :disabled="!!loading" class="plan-btn outline">
              {{ loading === 'agency' ? '⏳ Processing...' : 'Get Enterprise' }}
            </button>
         </div>
      </div>

      <div v-if="error" class="pay-error">⚠️ {{ error }}</div>
      
      <div class="trust-footer">
         <p class="stripe-text">🔒 Payments processed securely by <strong>Razorpay</strong>. Cancel anytime.</p>
         <p class="support-text">Need help? <a href="mailto:support.lumina.studio.in@gmail.com">support.lumina.studio.in@gmail.com</a></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pricing-layout {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(5, 5, 8, 0.85);
  backdrop-filter: blur(25px);
  z-index: 1000;
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.97); }
  to { opacity: 1; transform: scale(1); }
}

.pricing-modal {
  position: relative;
  max-width: 1250px;
  width: 100%;
  padding: 4rem;
  border-radius: 24px;
  text-align: center;
  background: rgba(15, 15, 20, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 40px 100px rgba(0,0,0,0.8);
  overflow: hidden;
  max-height: 95vh;
  overflow-y: auto;
}

.close-btn {
  position: absolute;
  top: 1.5rem; right: 1.5rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: #94a3b8;
  width: 40px; height: 40px;
  border-radius: 50%;
  font-size: 1.25rem;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; z-index: 100;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.close-btn:hover { background: rgba(255,255,255,0.1); color: #fff; transform: rotate(90deg) scale(1.1); }

.glow-bg {
  position: absolute; top: -50%; left: 50%;
  transform: translateX(-50%);
  width: 400px; height: 400px;
  background: rgba(139, 92, 246, 0.15);
  filter: blur(100px); border-radius: 50%;
  z-index: 0; pointer-events: none;
}

.lock-icon { font-size: 3.5rem; margin-bottom: 1rem; animation: float 4s ease-in-out infinite; }
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}

h2 { font-size: 2.75rem; font-weight: 800; margin-bottom: 1rem; position: relative; z-index: 1; }
.highlight { background: linear-gradient(135deg, #3b82f6, #a855f7); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.subtitle { color: var(--text-secondary); font-size: 1.15rem; margin-bottom: 3.5rem; position: relative; z-index: 1; max-width: 600px; margin-left: auto; margin-right: auto; line-height: 1.6; }

.pricing-cards { display: flex; gap: 2rem; justify-content: center; align-items: stretch; position: relative; z-index: 1; }

.card { flex: 1; padding: 3rem 2.5rem; border-radius: 16px; text-align: left; display: flex; flex-direction: column; }
.glass-panel { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); }
.glow-card {
  background: linear-gradient(180deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9));
  border: 1px solid rgba(59, 130, 246, 0.5);
  box-shadow: 0 0 50px rgba(59, 130, 246, 0.2);
  transform: scale(1.05); position: relative;
}

.popular-badge {
  position: absolute; top: -14px; left: 50%; transform: translateX(-50%);
  background: linear-gradient(135deg, #3b82f6, #2563eb); color: #fff;
  padding: 0.5rem 1.25rem; border-radius: 99px; font-size: 0.85rem;
  font-weight: bold; letter-spacing: 0.1em; text-transform: uppercase;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

h3 { font-size: 1.5rem; font-weight: 600; margin-bottom: 0.5rem; color: #fff; }
.price { font-size: 3.5rem; font-weight: 800; margin-bottom: 2rem; color: #fff; }
.price span { font-size: 1.1rem; color: var(--text-secondary); font-weight: 500; }
ul { list-style: none; padding: 0; margin-bottom: 2.5rem; flex: 1; }
li { margin-bottom: 1.2rem; font-size: 1rem; display: flex; align-items: center; gap: 0.75rem; color: #e2e8f0; }
li.disabled { color: #475569; }
.check { color: #3b82f6; font-weight: bold; }

.plan-btn {
  width: 100%; padding: 1.25rem; border-radius: 12px;
  font-size: 1.05rem; font-weight: 600; text-align: center;
  cursor: pointer; transition: all 0.3s; display: block; border: none;
}
.plan-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.massive-glow {
  background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: #fff;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}
.massive-glow:hover:not(:disabled) { transform: translateY(-3px); box-shadow: 0 10px 30px rgba(59, 130, 246, 0.6); }
.plan-btn.outline {
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(255,255,255,0.05); color: #fff;
}
.plan-btn.outline:hover:not(:disabled) { background: rgba(255,255,255,0.1); }

.pay-error {
  margin-top: 1.5rem; padding: 1rem 1.5rem;
  background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 10px; color: #fca5a5; font-size: 0.95rem;
}

.card-desc { font-size: 0.95rem; color: var(--text-secondary); margin-bottom: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 1rem; }
.trust-footer { margin-top: 3.5rem; position: relative; z-index: 1; display: flex; flex-direction: column; gap: 0.75rem; }
.stripe-text { font-size: 0.95rem; color: #64748b; }
.stripe-text strong { color: #94a3b8; }
.support-text { font-size: 0.85rem; color: #475569; }
.support-text a { color: #3b82f6; text-decoration: none; font-weight: 500; }
.support-text a:hover { color: #60a5fa; text-decoration: underline; }

@media (max-width: 900px) {
  .pricing-modal { padding: 2rem; max-width: 95vw; }
  h2 { font-size: 2rem; }
  .pricing-cards { flex-direction: column; gap: 1rem; }
  .card { padding: 2rem; }
  .glow-card { transform: scale(1); }
  .popular-badge { font-size: 0.75rem; padding: 0.4rem 1rem; }
}
</style>
