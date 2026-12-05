import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DB_PATH = path.resolve(__dirname, '../data/local-store.json');

const usePostgres = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgres'));

let pool = null;
if (usePostgres) {
  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PGSSL === 'require' ? { rejectUnauthorized: false } : undefined,
    max: 20,
  });
}

function defaultStore() {
  return {
    users: [],
    otps: [],
    subscriptions: [],
    overrides: [],
    vacations: [],
    deliveries: [],
    wallets: {},
    ledger: [],
    payments: [],
    emailReceipts: [],
  };
}

function readLocal() {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
      const initial = defaultStore();
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf-8'));
  } catch {
    return defaultStore();
  }
}

function writeLocal(data) {
  fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2));
}

export const dbMode = usePostgres ? 'postgresql' : 'local-json';

export const db = {
  async findUserByPhone(phone) {
    if (usePostgres) {
      const { rows } = await pool.query('SELECT * FROM users WHERE phone = $1 LIMIT 1', [phone]);
      return rows[0] || null;
    }
    const store = readLocal();
    return store.users.find((u) => u.phone === phone) || null;
  },

  async findUserById(id) {
    if (usePostgres) {
      const { rows } = await pool.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
      return rows[0] || null;
    }
    const store = readLocal();
    return store.users.find((u) => u.id === id) || null;
  },

  async createUser({ fullName, phone, passwordHash, hubId, address, lastAuthMethod, referredBy }) {
    const id = crypto.randomUUID();
    const referralCode = `VWW${phone.slice(-4)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;
    const user = {
      id,
      full_name: fullName,
      phone,
      password_hash: passwordHash || null,
      email: null,
      email_verified: false,
      avatar_url: null,
      hub_id: hubId || 'tellapur',
      address_line: address || `Hyderabad (${hubId || 'Tellapur'})`,
      drop_preference: 'Leave in Insulated Bag',
      preferred_theme: 'vahana-royal',
      receipt_prefs: { daily: true, invoices: true, wallet: true },
      referral_code: referralCode,
      referred_by_code: referredBy || null,
      last_auth_method: lastAuthMethod || 'otp',
      created_at: new Date().toISOString(),
    };

    if (usePostgres) {
      await pool.query(
        `INSERT INTO users (id, full_name, phone, password_hash, referral_code, referred_by_code, last_auth_method)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [id, fullName, phone, passwordHash || null, referralCode, referredBy || null, user.last_auth_method]
      );
      await pool.query(
        `INSERT INTO addresses (user_id, hub_id, hub_name, address_line, drop_preference)
         VALUES ($1,$2,$3,$4,$5)`,
        [id, user.hub_id, user.hub_id, user.address_line, user.drop_preference]
      );
      await pool.query(`INSERT INTO wallet_accounts (user_id, balance_inr) VALUES ($1, 0)`, [id]);
      return user;
    }

    const store = readLocal();
    store.users.push(user);
    store.wallets[id] = { user_id: id, balance_inr: 0, autopay_enabled: false };
    writeLocal(store);
    return user;
  },

  async updateUser(id, patch) {
    if (usePostgres) {
      const fields = [];
      const values = [];
      let idx = 1;
      for (const [k, v] of Object.entries(patch)) {
        fields.push(`${k} = $${idx++}`);
        values.push(v);
      }
      if (fields.length === 0) return this.findUserById(id);
      values.push(id);
      const { rows } = await pool.query(
        `UPDATE users SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
        values
      );
      return rows[0] || null;
    }

    const store = readLocal();
    const idx = store.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    store.users[idx] = { ...store.users[idx], ...patch, updated_at: new Date().toISOString() };
    writeLocal(store);
    return store.users[idx];
  },

  // Apple App Store Guideline 5.1.1(v) — Permanent Account & Data Deletion
  async deleteUserAccount(userId) {
    if (usePostgres) {
      await pool.query('DELETE FROM users WHERE id = $1', [userId]);
      return true;
    }
    const store = readLocal();
    store.users = store.users.filter((u) => u.id !== userId);
    store.subscriptions = store.subscriptions.filter((s) => s.user_id !== userId);
    store.vacations = store.vacations.filter((v) => v.user_id !== userId);
    store.deliveries = store.deliveries.filter((d) => d.user_id !== userId);
    store.ledger = store.ledger.filter((l) => l.user_id !== userId);
    store.payments = store.payments.filter((p) => p.user_id !== userId);
    store.emailReceipts = store.emailReceipts.filter((r) => r.user_id !== userId);
    delete store.wallets[userId];
    writeLocal(store);
    return true;
  },

  async saveOtp({ phone, codeHash, purpose, expiresAt }) {
    const record = {
      id: crypto.randomUUID(),
      phone,
      code_hash: codeHash,
      purpose,
      expires_at: expiresAt.toISOString(),
      consumed_at: null,
      created_at: new Date().toISOString(),
    };
    if (usePostgres) {
      await pool.query(
        `INSERT INTO otp_codes (id, phone, code_hash, purpose, expires_at) VALUES ($1,$2,$3,$4,$5)`,
        [record.id, phone, codeHash, purpose, expiresAt]
      );
      return record;
    }
    const store = readLocal();
    store.otps = store.otps.filter((o) => o.phone !== phone);
    store.otps.push(record);
    writeLocal(store);
    return record;
  },

  async getLatestActiveOtp(phone) {
    if (usePostgres) {
      const { rows } = await pool.query(
        `SELECT * FROM otp_codes WHERE phone = $1 AND consumed_at IS NULL AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1`,
        [phone]
      );
      return rows[0] || null;
    }
    const store = readLocal();
    const now = Date.now();
    return (
      store.otps
        .filter((o) => o.phone === phone && !o.consumed_at && new Date(o.expires_at).getTime() > now)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] || null
    );
  },

  async consumeOtp(otpId) {
    if (usePostgres) {
      await pool.query('UPDATE otp_codes SET consumed_at = NOW() WHERE id = $1', [otpId]);
      return;
    }
    const store = readLocal();
    const item = store.otps.find((o) => o.id === otpId);
    if (item) item.consumed_at = new Date().toISOString();
    writeLocal(store);
  },

  async listSubscriptions(userId) {
    if (usePostgres) {
      const { rows } = await pool.query(
        'SELECT * FROM subscriptions WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      return rows;
    }
    return readLocal().subscriptions.filter((s) => s.user_id === userId);
  },

  async createSubscription(sub) {
    const rec = {
      id: crypto.randomUUID(),
      status: 'active',
      created_at: new Date().toISOString(),
      ...sub,
    };
    if (usePostgres) {
      await pool.query(
        `INSERT INTO subscriptions (id, user_id, product_id, variant_id, qty, term, frequency, custom_days, locked_unit_price, delivery_pref, start_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          rec.id,
          rec.user_id,
          rec.product_id,
          rec.variant_id,
          rec.qty,
          rec.term,
          rec.frequency,
          rec.custom_days || [0, 1, 2, 3, 4, 5, 6],
          rec.locked_unit_price,
          rec.delivery_pref || 'Leave in Insulated Bag',
          rec.start_date,
        ]
      );
      return rec;
    }
    const store = readLocal();
    store.subscriptions.unshift(rec);
    writeLocal(store);
    return rec;
  },

  async getWallet(userId) {
    if (usePostgres) {
      const { rows: wRows } = await pool.query('SELECT * FROM wallet_accounts WHERE user_id = $1', [userId]);
      const { rows: lRows } = await pool.query(
        'SELECT * FROM wallet_ledger WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
        [userId]
      );
      return {
        balance_inr: wRows[0]?.balance_inr ?? 0,
        autopay_enabled: wRows[0]?.autopay_enabled ?? false,
        ledger: lRows,
      };
    }
    const store = readLocal();
    const w = store.wallets[userId] || { user_id: userId, balance_inr: 0, autopay_enabled: false };
    const ledger = store.ledger.filter((l) => l.user_id === userId).slice(0, 50);
    return { ...w, ledger };
  },

  async postWalletEntry({ userId, entryType, amountInr, title, idempotencyKey }) {
    if (usePostgres) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        if (idempotencyKey) {
          const dup = await client.query(
            'SELECT * FROM wallet_ledger WHERE idempotency_key = $1',
            [idempotencyKey]
          );
          if (dup.rows[0]) {
            await client.query('COMMIT');
            return dup.rows[0];
          }
        }
        const { rows } = await client.query(
          'SELECT balance_inr FROM wallet_accounts WHERE user_id = $1 FOR UPDATE',
          [userId]
        );
        const current = rows[0]?.balance_inr ?? 0;
        const nextBalance = entryType === 'credit' ? current + amountInr : current - amountInr;
        if (nextBalance < 0) throw new Error('Insufficient wallet balance');

        await client.query(
          'UPDATE wallet_accounts SET balance_inr = $1, updated_at = NOW() WHERE user_id = $2',
          [nextBalance, userId]
        );
        const entryId = crypto.randomUUID();
        const { rows: inserted } = await client.query(
          `INSERT INTO wallet_ledger (id, user_id, entry_type, amount_inr, balance_after_inr, title, idempotency_key)
           VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
          [entryId, userId, entryType, amountInr, nextBalance, title, idempotencyKey || null]
        );
        await client.query('COMMIT');
        return inserted[0];
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    const store = readLocal();
    if (idempotencyKey) {
      const dup = store.ledger.find((l) => l.idempotency_key === idempotencyKey);
      if (dup) return dup;
    }
    const w = store.wallets[userId] || { user_id: userId, balance_inr: 0, autopay_enabled: false };
    const nextBalance = entryType === 'credit' ? w.balance_inr + amountInr : w.balance_inr - amountInr;
    if (nextBalance < 0) throw new Error('Insufficient wallet balance');
    w.balance_inr = nextBalance;
    store.wallets[userId] = w;
    const entry = {
      id: crypto.randomUUID(),
      user_id: userId,
      entry_type: entryType,
      amount_inr: amountInr,
      balance_after_inr: nextBalance,
      title,
      idempotency_key: idempotencyKey || null,
      created_at: new Date().toISOString(),
    };
    store.ledger.unshift(entry);
    writeLocal(store);
    return entry;
  },

  async savePaymentOrder(order) {
    const rec = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...order };
    if (usePostgres) {
      await pool.query(
        `INSERT INTO payment_orders (id, user_id, provider, provider_order_id, purpose, amount_inr, bonus_inr, status, metadata)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          rec.id,
          rec.user_id,
          rec.provider || 'razorpay',
          rec.provider_order_id,
          rec.purpose,
          rec.amount_inr,
          rec.bonus_inr || 0,
          rec.status || 'created',
          JSON.stringify(rec.metadata || {}),
        ]
      );
      return rec;
    }
    const store = readLocal();
    store.payments.unshift(rec);
    writeLocal(store);
    return rec;
  },

  async findPaymentByProviderOrderId(providerOrderId) {
    if (usePostgres) {
      const { rows } = await pool.query(
        'SELECT * FROM payment_orders WHERE provider_order_id = $1 LIMIT 1',
        [providerOrderId]
      );
      return rows[0] || null;
    }
    return readLocal().payments.find((p) => p.provider_order_id === providerOrderId) || null;
  },

  async markPaymentPaid(providerOrderId, providerPaymentId) {
    if (usePostgres) {
      const { rows } = await pool.query(
        `UPDATE payment_orders SET status = 'paid', provider_payment_id = $1, paid_at = NOW()
         WHERE provider_order_id = $2 RETURNING *`,
        [providerPaymentId, providerOrderId]
      );
      return rows[0] || null;
    }
    const store = readLocal();
    const p = store.payments.find((x) => x.provider_order_id === providerOrderId);
    if (!p) return null;
    p.status = 'paid';
    p.provider_payment_id = providerPaymentId;
    p.paid_at = new Date().toISOString();
    writeLocal(store);
    return p;
  },
};
