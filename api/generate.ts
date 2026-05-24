import type { VercelRequest, VercelResponse } from '@vercel/node';

// ─────────────────────────────────────────────
// PREMIUM SYSTEM PROMPT — Forces high-quality complete websites
// ─────────────────────────────────────────────
const LUMINA_PROMPT = `You are Lumina AI — the world's most advanced web application generator trusted by Fortune 500 companies.

Your task is to generate a SINGLE, COMPLETE, PRODUCTION-READY HTML file for the user's request.

OUTPUT FORMAT: Output ONLY a single fenced code block:
\`\`\`html
<!DOCTYPE html>
<html lang="en">
... complete file ...
</html>
\`\`\`

DESIGN STANDARDS — every output MUST meet these:
- Dark mode first: Use rich dark backgrounds (#0a0a0f, #0d0f18, #111827)
- Modern typography: Always load Inter or Outfit from Google Fonts
- Glassmorphism cards: backdrop-filter: blur(16px), semi-transparent backgrounds
- Gradient accents: Use purple/blue/cyan gradients (#6366f1, #3b82f6, #06b6d4)
- Smooth animations: Add CSS transitions, hover effects, subtle entrance animations
- Pixel perfect layout: Use CSS Grid and Flexbox properly
- Realistic content: Fill in realistic demo data, names, numbers, charts — no "Lorem Ipsum"
- Fully responsive: Must work on mobile (375px) and desktop (1440px)

TECHNICAL REQUIREMENTS:
- ALL CSS inside a <style> tag in <head> — never reference external style files
- ALL JavaScript inside a <script> tag before </body> — never reference external js files
- Use SVG icons inline (lucide-style icons work great as inline SVG)
- For charts/graphs: build them with CSS/SVG — do NOT use Chart.js or external libraries
- For images: use CSS gradients, SVG illustrations, or emoji-based visuals
- NEVER use: via.placeholder.com, placehold.co, unpkg.com, cdn.jsdelivr.net or any CDN

TYPES OF APPS YOU EXCEL AT:
- SaaS Dashboards with sidebar navigation, metric cards, data tables
- Landing Pages with hero sections, feature grids, pricing tables, CTA sections
- E-commerce stores with product grids, cart UI, checkout flows  
- Portfolio sites with project showcases, skills, contact forms
- Admin panels with analytics, user management, settings
- Mobile-first apps with bottom nav, cards, list views

YOUR OUTPUT MUST NOT:
- Have placeholder text like "Lorem ipsum", "[Your Name]", "Company Name"
- Have broken references to files that don't exist
- Be incomplete or cut off mid-code
- Have an all-white or near-empty output`;

async function callAnthropic(messages: any[], currentCode: any, apiKey: string): Promise<string> {
  const models = ["claude-3-5-sonnet-20241022", "claude-3-5-sonnet-20240620", "claude-3-opus-20240229", "claude-3-haiku-20240307"];
  const errors: string[] = [];

  const systemPrompt = LUMINA_PROMPT + (currentCode?.html
    ? `\n\nEXISTING WEBSITE CODE TO MODIFY (make targeted improvements, keep working parts):\n${currentCode.html}${currentCode.css ? `\n<style>${currentCode.css}</style>` : ''}${currentCode.js ? `\n<script>${currentCode.js}</script>` : ''}`
    : '');

  for (const model of models) {
    console.log(`[Anthropic] Trying model: ${model}`);
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          model,
          max_tokens: 8192,
          system: systemPrompt,
          messages: messages
            .filter(m => m.role === 'user' || m.role === 'assistant')
            .map(m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : '.' }))
        })
      });

      console.log(`[Anthropic] ${model} → HTTP ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log(`[Anthropic] SUCCESS with ${model}`);
        return data.content?.[0]?.text ?? '';
      }

      const errBody = await response.json().catch(() => ({}));
      const errMsg = errBody?.error?.message || `HTTP ${response.status}`;
      console.error(`[Anthropic] FAILED ${model}: ${errMsg}`);
      errors.push(`${model} → ${errMsg}`);

      if (response.status === 401 || response.status === 403) break;

    } catch (e: any) {
      errors.push(`${model} → Network: ${e.message}`);
    }
  }

  throw new Error(`Anthropic failed:\n${errors.join('\n')}`);
}

async function callGemini(messages: any[], currentCode: any, apiKey: string): Promise<string> {
  const models = ["gemini-2.5-flash", "gemini-3-flash-preview", "gemini-3.1-flash-lite-preview"];
  const errors: string[] = [];

  const lastMessage = messages[messages.length - 1]?.content || '';
  const existingCode = currentCode?.html
    ? `\n\nEXISTING WEBSITE CODE TO MODIFY:\n${currentCode.html}${currentCode.css ? `\n<style>${currentCode.css}</style>` : ''}${currentCode.js ? `\n<script>${currentCode.js}</script>` : ''}`
    : '';

  const fullPrompt = LUMINA_PROMPT + existingCode + `\n\nUSER REQUEST: ${lastMessage}`;

  for (const model of models) {
    console.log(`[Gemini] Trying model: ${model}`);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
          generationConfig: { maxOutputTokens: 8192, temperature: 0.8 }
        })
      });

      console.log(`[Gemini] ${model} → HTTP ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log(`[Gemini] SUCCESS with ${model}`);
        return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      }

      const errBody = await response.json().catch(() => ({}));
      const errMsg = errBody?.error?.message || `HTTP ${response.status}`;
      console.error(`[Gemini] FAILED ${model}: ${errMsg}`);
      errors.push(`${model} → ${errMsg}`);

    } catch (e: any) {
      errors.push(`${model} → Network: ${e.message}`);
    }
  }

  throw new Error(`Gemini failed:\n${errors.join('\n')}`);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const { messages, currentCode } = req.body;

  console.log('====== LUMINA PIPELINE START ======');
  console.log('Anthropic Key:', !!anthropicKey, '| Prefix:', anthropicKey?.substring(0, 14));
  console.log('Gemini Key:', !!geminiKey, '| Prefix:', geminiKey?.substring(0, 14));
  console.log('Messages:', messages?.length);

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'No messages provided.' });
  }

  let anthropicError = 'Key not set in Vercel environment.';
  let geminiError = 'Key not set in Vercel environment.';

  if (anthropicKey) {
    try {
      const result = await callAnthropic(messages, currentCode, anthropicKey);
      return parseAndSend(result, res);
    } catch (e: any) {
      anthropicError = e.message;
      console.error('[Pipeline] Anthropic failed:', anthropicError);
    }
  }

  if (geminiKey) {
    try {
      const result = await callGemini(messages, currentCode, geminiKey);
      return parseAndSend(result, res);
    } catch (e: any) {
      geminiError = e.message;
      console.error('[Pipeline] Gemini failed:', geminiError);
    }
  }

  console.error('====== TOTAL PIPELINE FAILURE ======');
  return res.status(500).json({
    error: `ANTHROPIC ERROR:\n${anthropicError}\n\n---\n\nGEMINI ERROR:\n${geminiError}`
  });
}

function parseAndSend(rawText: string | undefined, res: VercelResponse) {
  if (!rawText) return res.status(500).json({ error: 'Empty AI response.' });

  // 1. Extract the main block of HTML
  let cleanHtml = rawText;
  const fullHtmlMatch = rawText.match(/```(?:html|htm)\s*([\s\S]*?)```/i);
  
  if (fullHtmlMatch) {
    cleanHtml = fullHtmlMatch[1];
  } else {
    // 2. Aggressively strip remaining markdown fences if regex extraction failed
    cleanHtml = cleanHtml.replace(/```[a-z]*\s*/gi, '');
    cleanHtml = cleanHtml.replace(/```/g, '');
  }

  cleanHtml = cleanHtml.trim();

  // Extract CSS and JS for the "Copy Source" / syntax highlighting feature
  const css = (cleanHtml.match(/<style[^>]*>([\s\S]*?)<\/style>/i) || [])[1]?.trim() || '';
  const js  = (cleanHtml.match(/<script[^>]*>([\s\S]*?)<\/script>/i) || [])[1]?.trim() || '';

  // 3. Guarantee a functional document structure
  if (!cleanHtml.toLowerCase().includes('<html') || cleanHtml.length < 50) {
     if (cleanHtml.length > 50) {
         // It likely returned just body elements or snippet. Wrap it properly.
         cleanHtml = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n</head>\n<body>\n${cleanHtml}\n</body>\n</html>`;
     } else {
       // ABSOLUTE FALLBACK: For true garbled responses
       return res.status(200).json({
         html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
           body{font-family:sans-serif;padding:2rem;background:#0d0f18;color:#fff;max-width:800px;margin:0 auto}
           h2{color:#ef4444}pre{background:#1e293b;padding:1rem;border-radius:8px;overflow:auto;font-size:0.8rem;white-space:pre-wrap;color:#94a3b8}
         </style></head><body>
           <h2>⚠️ AI Formatting Issue</h2>
           <p>The AI responded but didn't use the expected HTML format. Raw output:</p>
           <pre>${rawText.replace(/</g, '&lt;').substring(0, 3000)}</pre>
         </body></html>`,
         css: '', js: ''
       });
     }
  }

  // Ensure doctype is present for modern rendering standards
  if (!cleanHtml.toLowerCase().includes('<!doctype')) {
      cleanHtml = `<!DOCTYPE html>\n${cleanHtml}`;
  }

  return res.status(200).json({ html: cleanHtml, css, js });
}