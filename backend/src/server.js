import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import { db, dbMode } from './db.js';
import { sendReceiptEmail } from './services/email.js';
import { generateAndSendOtp, verifyOtpHash } from './services/otp.js';
import {
  createRazorpayOrder,
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from './services/payments.js';

const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || 'vahana_dev_jwt_secret_replace_in_production';
const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || ALLOWED_ORIGINS.includes('*') || ALLOWED_ORIGINS.includes(origin)) {
        return cb(null, true);
      }
      return cb(null, true);
    },
    credentials: true,
  })
);

// Raw body capture for Razorpay webhook HMAC verification
app.use(
  express.json({
    limit: '2mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

function signToken(user) {
  return jwt.sign({ sub: user.id, phone: user.phone }, JWT_SECRET, { expiresIn: '30d' });
}

function sanitizeUser(u) {
  if (!u) return null;
  const { password_hash, ...safe } = u;
  return safe;
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await db.findUserById(decoded.sub);
    if (!user) return res.status(401).json({ error: 'Account no longer exists' });
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'vahana-whiteway-api',
    dbMode,
    timestamp: new Date().toISOString(),
  });
});

// 1. Send OTP (Login / Sign Up)
app.post('/api/auth/send-otp', authLimiter, async (req, res) => {
  try {
    const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
    const purpose = req.body.purpose === 'signup' ? 'signup' : 'login';
    if (phone.length !== 10) {
      return res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number' });
    }
    const existing = await db.findUserByPhone(phone);
    if (purpose === 'login' && !existing) {
      return res.status(404).json({ error: 'No account found for this mobile number' });
    }
    if (purpose === 'signup' && existing) {
      return res.status(409).json({ error: 'This mobile number is already registered' });
    }

    const result = await generateAndSendOtp(phone);
    await db.saveOtp({
      phone,
      codeHash: result.codeHash,
      purpose,
      expiresAt: result.expiresAt,
    });

    return res.json({
      sent: true,
      delivery: result.delivery,
      ...(result.devOtp ? { devOtp: result.devOtp } : {}),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to send OTP' });
  }
});

// 2. Sign Up (Mobile + OTP OR Mobile + Password)
app.post('/api/auth/signup', authLimiter, async (req, res) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
    const method = req.body.method === 'password' ? 'password' : 'otp';
    const hubId = String(req.body.hubId || 'tellapur');
    const referralCode = String(req.body.referralCode || '').trim().toUpperCase();

    if (fullName.length < 2) return res.status(400).json({ error: 'Full name is required' });
    if (phone.length !== 10) return res.status(400).json({ error: 'Valid 10-digit mobile required' });

    const existing = await db.findUserByPhone(phone);
    if (existing) return res.status(409).json({ error: 'Mobile number is already registered' });

    let passwordHash = null;
    if (method === 'otp') {
      const otpRow = await db.getLatestActiveOtp(phone);
      if (!otpRow || !(await verifyOtpHash(req.body.otp, otpRow.code_hash))) {
        return res.status(400).json({ error: 'Invalid or expired OTP' });
      }
      await db.consumeOtp(otpRow.id);
    } else {
      const password = String(req.body.password || '');
      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }
      passwordHash = await bcrypt.hash(password, 12);
    }

    const user = await db.createUser({
      fullName,
      phone,
      passwordHash,
      hubId,
      lastAuthMethod: method,
      referredBy: referralCode || null,
    });

    // Apply welcome referral cashback if VAHANA250
    let referralBonus = 0;
    if (referralCode === 'VAHANA250') {
      referralBonus = 250;
      await db.postWalletEntry({
        userId: user.id,
        entryType: 'credit',
        amountInr: 250,
        title: 'Welcome Referral Cashback (VAHANA250)',
        idempotencyKey: `ref_welcome_${user.id}`,
      });
    }

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
      referralBonus,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Sign-up failed' });
  }
});

// 3. Login (Mobile + OTP OR Mobile + Password)
app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
    const method = req.body.method === 'password' ? 'password' : 'otp';
    if (phone.length !== 10) return res.status(400).json({ error: 'Valid 10-digit mobile required' });

    const user = await db.findUserByPhone(phone);
    if (!user) return res.status(404).json({ error: 'No account found for this mobile number' });

    if (method === 'otp') {
      const otpRow = await db.getLatestActiveOtp(phone);
      if (!otpRow || !(await verifyOtpHash(req.body.otp, otpRow.code_hash))) {
        return res.status(401).json({ error: 'Invalid or expired OTP' });
      }
      await db.consumeOtp(otpRow.id);
    } else {
      if (!user.password_hash) {
        return res.status(400).json({ error: 'This account uses OTP login' });
      }
      const ok = await bcrypt.compare(String(req.body.password || ''), user.password_hash);
      if (!ok) return res.status(401).json({ error: 'Incorrect password' });
    }

    const updated = await db.updateUser(user.id, { last_auth_method: method });
    const token = signToken(updated);
    return res.json({ token, user: sanitizeUser(updated) });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Login failed' });
  }
});

// 4. Current User Profile & Preferences
app.get('/api/auth/me', requireAuth, async (req, res) => {
  const wallet = await db.getWallet(req.user.id);
  const subscriptions = await db.listSubscriptions(req.user.id);
  res.json({ user: sanitizeUser(req.user), wallet, subscriptions });
});

app.put('/api/profile', requireAuth, async (req, res) => {
  const allowed = {};
  if (typeof req.body.full_name === 'string' && req.body.full_name.trim().length >= 2) {
    allowed.full_name = req.body.full_name.trim();
  }
  if (typeof req.body.avatar_url === 'string' || req.body.avatar_url === null) {
    allowed.avatar_url = req.body.avatar_url;
  }
  if (typeof req.body.preferred_theme === 'string') {
    allowed.preferred_theme = req.body.preferred_theme;
  }
  if (typeof req.body.hub_id === 'string') allowed.hub_id = req.body.hub_id;
  if (typeof req.body.address_line === 'string') allowed.address_line = req.body.address_line;
  if (typeof req.body.drop_preference === 'string') allowed.drop_preference = req.body.drop_preference;
  if (req.body.receipt_prefs && typeof req.body.receipt_prefs === 'object') {
    allowed.receipt_prefs = req.body.receipt_prefs;
  }

  const updated = await db.updateUser(req.user.id, allowed);
  res.json({ user: sanitizeUser(updated) });
});

app.post('/api/profile/link-email', requireAuth, async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }
  const updated = await db.updateUser(req.user.id, { email, email_verified: true });
  res.json({ user: sanitizeUser(updated), verified: true });
});

// 5. Apple App Store Guideline 5.1.1(v) — Permanent In-App Account Deletion
app.delete('/api/account', requireAuth, async (req, res) => {
  try {
    await db.deleteUserAccount(req.user.id);
    return res.json({ deleted: true, message: 'Account and personal data permanently deleted.' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to delete account' });
  }
});

// 6. Subscriptions
app.get('/api/subscriptions', requireAuth, async (req, res) => {
  const subscriptions = await db.listSubscriptions(req.user.id);
  res.json({ subscriptions });
});

app.post('/api/subscriptions', requireAuth, async (req, res) => {
  try {
    const sub = await db.createSubscription({
      user_id: req.user.id,
      product_id: req.body.product_id,
      variant_id: req.body.variant_id,
      qty: Number(req.body.qty || 1),
      term: req.body.term === 'monthly' ? 'monthly' : 'annual',
      frequency: req.body.frequency || 'daily',
      custom_days: req.body.custom_days || [0, 1, 2, 3, 4, 5, 6],
      locked_unit_price: Number(req.body.locked_unit_price || 72),
      delivery_pref: req.body.delivery_pref || 'Leave in Insulated Bag',
      start_date: req.body.start_date || new Date().toISOString().split('T')[0],
    });
    res.status(201).json({ subscription: sub });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 7. Wallet & Razorpay Payments + Webhook
app.get('/api/wallet', requireAuth, async (req, res) => {
  const wallet = await db.getWallet(req.user.id);
  res.json(wallet);
});

app.post('/api/payments/create-order', requireAuth, async (req, res) => {
  try {
    const amountInr = Number(req.body.amountInr || 0);
    const bonusInr = Number(req.body.bonusInr || 0);
    const purpose = req.body.purpose || 'wallet_recharge';
    if (amountInr < 50) return res.status(400).json({ error: 'Minimum amount is ₹50' });

    const receiptId = `vww_${Date.now()}`;
    const rzp = await createRazorpayOrder({
      amountInr,
      receiptId,
      notes: { userId: req.user.id, purpose },
    });

    await db.savePaymentOrder({
      user_id: req.user.id,
      provider: 'razorpay',
      provider_order_id: rzp.orderId,
      purpose,
      amount_inr: amountInr,
      bonus_inr: bonusInr,
      status: 'created',
    });

    res.json(rzp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/payments/verify', requireAuth, async (req, res) => {
  try {
    const { orderId, paymentId, signature } = req.body;
    const valid = verifyRazorpaySignature({ orderId, paymentId, signature });
    if (!valid) return res.status(400).json({ error: 'Invalid payment signature' });

    const order = await db.findPaymentByProviderOrderId(orderId);
    if (!order || order.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status !== 'paid') {
      await db.markPaymentPaid(orderId, paymentId || `pay_demo_${Date.now()}`);
      const totalCredit = order.amount_inr + (order.bonus_inr || 0);
      await db.postWalletEntry({
        userId: req.user.id,
        entryType: 'credit',
        amountInr: totalCredit,
        title:
          order.bonus_inr > 0
            ? `UPI Recharge (+₹${order.bonus_inr} Bonus)`
            : 'UPI Wallet Recharge',
        idempotencyKey: `rzp_credit_${orderId}`,
      });

      if (req.user.email && req.user.email_verified && req.user.receipt_prefs?.wallet) {
        await sendReceiptEmail({
          to: req.user.email,
          customerName: req.user.full_name,
          receiptId: orderId,
          amountInr: order.amount_inr,
          itemsSummary: `Vahana Wallet Recharge (Credited ₹${totalCredit})`,
        }).catch(() => {});
      }
    }

    const wallet = await db.getWallet(req.user.id);
    res.json({ verified: true, wallet });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/payments/webhook', async (req, res) => {
  const sig = req.headers['x-razorpay-signature'];
  if (!verifyWebhookSignature(req.rawBody || '', sig)) {
    return res.status(400).json({ error: 'Invalid webhook signature' });
  }
  const event = req.body?.event;
  if (event === 'payment.captured') {
    const pay = req.body.payload?.payment?.entity;
    if (pay?.order_id) {
      const order = await db.findPaymentByProviderOrderId(pay.order_id);
      if (order && order.status !== 'paid') {
        await db.markPaymentPaid(pay.order_id, pay.id);
        await db.postWalletEntry({
          userId: order.user_id,
          entryType: 'credit',
          amountInr: order.amount_inr + (order.bonus_inr || 0),
          title: 'UPI Wallet Recharge (Webhook Confirmed)',
          idempotencyKey: `rzp_credit_${pay.order_id}`,
        });
      }
    }
  }
  res.json({ received: true });
});

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  app.listen(PORT, () => {
    console.log(`Vahana Whiteway API running on port ${PORT} (dbMode=${dbMode})`);
  });
}
