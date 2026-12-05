import assert from 'assert';
import { app } from '../server.js';

const server = app.listen(0);
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

async function req(method, path, body, token) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  return { status: res.status, data };
}

try {
  // 1. Health
  const h = await req('GET', '/api/health');
  assert.strictEqual(h.status, 200);
  assert.strictEqual(h.data.ok, true);

  // 2. Send Sign-up OTP
  const phone = `98765${String(Math.floor(10000 + Math.random() * 89999))}`;
  const otpRes = await req('POST', '/api/auth/send-otp', { phone, purpose: 'signup' });
  assert.strictEqual(otpRes.status, 200);
  assert.ok(otpRes.data.devOtp);

  // 3. Sign up with OTP + VAHANA250 referral bonus
  const signupRes = await req('POST', '/api/auth/signup', {
    fullName: 'Priya Sharma',
    phone,
    method: 'otp',
    otp: otpRes.data.devOtp,
    hubId: 'kokapet',
    referralCode: 'VAHANA250',
  });
  assert.strictEqual(signupRes.status, 201);
  assert.strictEqual(signupRes.data.referralBonus, 250);
  const token = signupRes.data.token;

  // 4. Link Email & Update Theme
  const emailRes = await req('POST', '/api/profile/link-email', { email: 'priya@example.com' }, token);
  assert.strictEqual(emailRes.status, 200);
  assert.strictEqual(emailRes.data.user.email_verified, true);

  const profRes = await req('PUT', '/api/profile', { preferred_theme: 'morning-sage' }, token);
  assert.strictEqual(profRes.data.user.preferred_theme, 'morning-sage');

  // 5. Create Annual Subscription
  const subRes = await req(
    'POST',
    '/api/subscriptions',
    { product_id: 'a2-gir-milk', variant_id: '1l', qty: 1, term: 'annual', locked_unit_price: 144 },
    token
  );
  assert.strictEqual(subRes.status, 201);

  // 6. Create & Verify Razorpay Demo Order -> Wallet Credit (250 referral + 1000 + 50 bonus = 1300)
  const ordRes = await req('POST', '/api/payments/create-order', { amountInr: 1000, bonusInr: 50 }, token);
  assert.strictEqual(ordRes.status, 200);
  const verRes = await req(
    'POST',
    '/api/payments/verify',
    { orderId: ordRes.data.orderId, paymentId: 'pay_test_1', signature: 'local_demo_verified' },
    token
  );
  assert.strictEqual(verRes.status, 200);
  assert.strictEqual(verRes.data.wallet.balance_inr, 1300);

  // 7. Apple Guideline 5.1.1(v) — Permanent Account Deletion
  const delRes = await req('DELETE', '/api/account', null, token);
  assert.strictEqual(delRes.status, 200);
  assert.strictEqual(delRes.data.deleted, true);

  // Confirm deleted token is immediately rejected
  const meAfterDel = await req('GET', '/api/auth/me', null, token);
  assert.strictEqual(meAfterDel.status, 401);

  console.log('✅ All 7 backend API smoke tests PASSED (Auth, OTP, Referral, Profile, Subscriptions, Razorpay Ledger, Account Deletion)!');
} finally {
  server.close();
}
