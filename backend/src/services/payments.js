import crypto from 'crypto';

/**
 * Production Razorpay & UPI Autopay Payment Adapter.
 * Uses HMAC-SHA256 constant-time signature verification for checkout and webhooks.
 */
export async function createRazorpayOrder({ amountInr, receiptId, notes = {} }) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (keyId && keySecret) {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100), // paise
        currency: 'INR',
        receipt: receiptId,
        notes,
      }),
    });
    if (!res.ok) {
      throw new Error(`Razorpay order creation failed (${res.status})`);
    }
    const data = await res.json();
    return {
      mode: 'live',
      keyId,
      orderId: data.id,
      amountPaise: data.amount,
      currency: data.currency,
    };
  }

  // Simulated local order for development/staging without live keys
  return {
    mode: 'local_demo',
    keyId: 'rzp_test_local_demo',
    orderId: `order_vww_${crypto.randomBytes(6).toString('hex')}`,
    amountPaise: Math.round(amountInr * 100),
    currency: 'INR',
  };
}

export function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    // Allow local demo verification only when Razorpay secret is unconfigured
    return signature === 'local_demo_verified';
  }
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const sigBuf = Buffer.from(String(signature || ''), 'utf8');
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
}

export function verifyWebhookSignature(rawBody, signatureHeader) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signatureHeader || ''), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
