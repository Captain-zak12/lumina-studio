import type { VercelRequest, VercelResponse } from '@vercel/node';

const PLANS: Record<string, { amount: number; name: string }> = {
  basic:   { amount: 49900,  name: 'Lumina Basic'  },   // ₹499 in paise
  pro:     { amount: 89900,  name: 'Lumina Pro'    },   // ₹899 in paise
  agency:  { amount: 149900, name: 'Lumina Agency' },   // ₹1499 in paise
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const keyId     = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(500).json({ error: 'Razorpay keys not configured in Vercel environment.' });
  }

  const { plan } = req.body;
  const selectedPlan = PLANS[plan];

  if (!selectedPlan) {
    return res.status(400).json({ error: `Unknown plan: ${plan}. Valid plans: basic, pro, agency` });
  }

  try {
    // Create order via Razorpay REST API — using btoa() (works in all Vercel runtimes)
    const credentials = btoa(`${keyId}:${keySecret}`);
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount:   selectedPlan.amount,
        currency: 'INR',
        receipt:  `lumina_${plan}_${Date.now()}`,
        notes: {
          plan,
          product: 'Lumina Studio Subscription',
        }
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const errMsg = err?.error?.description || err?.error?.message || `Razorpay HTTP ${response.status}`;
      console.error('[Razorpay] Order creation failed:', response.status, JSON.stringify(err));
      // 401 = bad API key (not set in Vercel env vars)
      if (response.status === 401) {
        return res.status(500).json({ error: 'Razorpay authentication failed. Make sure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set in Vercel → Settings → Environment Variables, then redeploy.' });
      }
      return res.status(400).json({ error: errMsg });
    }

    const order = await response.json();
    console.log(`[Razorpay] Order created: ${order.id} for plan=${plan} amount=${selectedPlan.amount}`);

    return res.status(200).json({
      orderId:    order.id,
      amount:     order.amount,
      currency:   order.currency,
      planName:   selectedPlan.name,
      keyId,              // Public key is safe to return
    });

  } catch (e: any) {
    console.error('[Razorpay] Network error:', e.message);
    return res.status(500).json({ error: `Network error: ${e.message}` });
  }
}
