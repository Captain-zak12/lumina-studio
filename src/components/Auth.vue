<script setup lang="ts">
import { ref, computed } from 'vue'
import { supabaseOrNull } from '../supabase'

const email = ref('')
const password = ref('')
const username = ref('')
const purpose = ref('')
const loading = ref(false)
const isLogin = ref(true)

// Security Layers
const termsAccepted = ref(false)
const num1 = ref(Math.floor(Math.random() * 10) + 1)
const num2 = ref(Math.floor(Math.random() * 10) + 1)
const captchaAnswer = ref('')
const captchaValid = computed(() => parseInt(captchaAnswer.value) === num1.value + num2.value)

const props = defineProps<{ missingKeys: boolean }>()
const emit = defineEmits<{ 
  (e: 'bypass-auth'): void
  (e: 'open-legal'): void 
}>()

const handleEmailAuth = async () => {
  loading.value = true
  
  if (props.missingKeys) {
    // Beautiful Demo Mode: Mimic network request visually so user can test the SaaS funnel feel
    setTimeout(() => {
      loading.value = false
      emit('bypass-auth')
    }, 800)
    return
  }
  
  if (!supabaseOrNull) return
  
  const { error } = isLogin.value 
    ? await supabaseOrNull.auth.signInWithPassword({ email: email.value, password: password.value })
    : await supabaseOrNull.auth.signUp({ 
        email: email.value, 
        password: password.value,
        options: {
          data: {
            username: username.value,
            purpose: purpose.value,
            lumina_usage: { date: new Date().toISOString().split('T')[0], count: 0 }
          }
        }
      })
  
  if (error) {
    alert(error.message)
  } else if (!isLogin.value) {
    alert("Success! Your account was securely created. Please check your email for the verification link to log in.")
  }
  loading.value = false
}
</script>

<template>
  <div class="auth-wrapper">
    <div v-if="missingKeys" class="demo-banner glass">
      <h3>🟢 Demo Mode Active</h3>
      <p>Supabase API keys are missing. The portal is running securely in Demo Mode. Any email/password will successfully log you in so you can test the user experience native flow!</p>
    </div>

    <div class="auth-container glass">
      <h2>{{ isLogin ? 'Welcome Back' : 'Create Account' }}</h2>
      <p class="subtitle">Authenticate to access the V3 Developer Dashboard.</p>

      <form @submit.prevent="handleEmailAuth" class="email-form">
        <template v-if="!isLogin">
          <input type="text" v-model="username" placeholder="Choose Username" required class="input-field" />
          <select v-model="purpose" required class="input-field dropdown">
            <option value="" disabled selected>Select Primary Purpose</option>
            <option value="personal">Personal Projects (Student/Hobby)</option>
            <option value="business">Business & Startup (Commercial)</option>
          </select>
        </template>
        <input type="email" v-model="email" placeholder="Email address" required class="input-field" />
        <input type="password" v-model="password" placeholder="Password" required class="input-field" />
        
        <div class="security-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="termsAccepted" required />
            <span>I expressly agree to the <strong @click="emit('open-legal')" class="legal-link">Terms of Service & Privacy Policy</strong></span>
          </label>
          
          <div class="captcha-box">
             <span class="captcha-prompt">Security Check: <strong>{{ num1 }} + {{ num2 }}</strong> =</span>
             <input type="number" v-model="captchaAnswer" placeholder="?" required class="captcha-input" />
          </div>
        </div>

        <button type="submit" :disabled="loading || !termsAccepted || !captchaValid" class="primary-btn">
          {{ loading ? 'Authenticating...' : (isLogin ? 'Secure Sign In' : 'Create Secure Account') }}
        </button>
      </form>

      <p class="toggle-link" @click="isLogin = !isLogin">
        {{ isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in" }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 2rem;
  position: relative;
}

.demo-banner {
  position: absolute;
  top: -20px;
  background: rgba(34, 197, 94, 0.15);
  border: 1px solid rgba(34, 197, 94, 0.3);
  padding: 1.25rem 2rem;
  z-index: 10;
  text-align: center;
  border-radius: 12px;
  box-shadow: 0 0 30px rgba(0,0,0,0.2);
  max-width: 500px;
  animation: slideDown 0.5s ease;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.demo-banner h3 { color: #86efac; margin-bottom: 0.5rem; font-size: 1.1rem; }
.demo-banner p { color: #e2e8f0; font-size: 0.9rem; line-height: 1.5; }

.auth-container {
  max-width: 420px;
  width: 100%;
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

h2 { font-size: 1.75rem; margin-bottom: 0.5rem; }
.subtitle { color: var(--text-secondary); margin-bottom: 2rem; }

.email-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
}

.input-field {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--glass-border);
  padding: 0.85rem;
  border-radius: 8px;
  color: #fff;
  font-family: inherit;
  font-size: 0.95rem;
}
.dropdown {
  appearance: none;
  cursor: pointer;
  color: #cbd5e1;
}
.dropdown option {
  background: #0f0f14;
  color: #fff;
}

.input-field:focus { border-color: var(--accent-color); outline: none; }

.security-group {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 0.5rem 0;
  text-align: left;
  background: rgba(0,0,0,0.2);
  padding: 1rem;
  border-radius: 8px;
  border: 1px dashed rgba(255,255,255,0.1);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
  cursor: pointer;
}
.checkbox-label strong { color: #fff; text-decoration: underline; }
.checkbox-label input { width: 16px; height: 16px; cursor: pointer; accent-color: var(--accent-color); }

.legal-link { color: #3b82f6 !important; text-decoration: none !important; cursor: pointer; transition: color 0.2s; }
.legal-link:hover { color: #60a5fa !important; text-decoration: underline !important; }

.captcha-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(255,255,255,0.03);
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,0.05);
}
.captcha-prompt { font-size: 0.85rem; color: #cbd5e1; }
.captcha-prompt strong { color: #fff; font-size: 0.95rem; }
.captcha-input {
  width: 60px;
  background: rgba(0,0,0,0.5);
  border: 1px solid var(--glass-border);
  padding: 0.4rem;
  border-radius: 4px;
  color: #fff;
  text-align: center;
  font-family: monospace;
}
.captcha-input:focus { border-color: #22c55e; outline: none; }

.primary-btn {
  background: var(--accent-color);
  color: #fff;
  border: none;
  padding: 0.85rem;
  border-radius: 8px;
  font-weight: 600;
  margin-top: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.primary-btn:disabled {
  background: rgba(255,255,255,0.1);
  color: #64748b;
  cursor: not-allowed;
}

.primary-btn:hover:not(:disabled) { box-shadow: 0 0 15px rgba(59,130,246,0.5); }

.toggle-link {
  margin-top: 1.5rem;
  color: var(--accent-color);
  cursor: pointer;
  font-size: 0.9rem;
}
.toggle-link:hover { text-decoration: underline; }
</style>
