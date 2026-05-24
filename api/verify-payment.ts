import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHmac } from 'crypto';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return res.status(500).json({ error: 'Razorpay secret not configured.' });

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing payment verification fields.' });
  }

  // Razorpay signature verification — HMAC-SHA256 of orderId|paymentId
  const body      = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expected  = createHmac('sha256', keySecret).update(body).digest('hex');
  const isValid   = expected === razorpay_signature;

  console.log(`[Razorpay] Verify payment ${razorpay_payment_id} for order ${razorpay_order_id}: ${isValid ? 'VALID ✓' : 'INVALID ✗'}`);

  if (!isValid) {
    return res.status(400).json({ error: 'Payment signature verification failed. Possible fraud attempt.' });
  }

  // Payment is genuine — return the plan to unlock
  return res.status(200).json({
    verified: true,
    plan,
    paymentId: razorpay_payment_id,
    message: `Payment verified. ${plan} plan activated.`
  });
}
