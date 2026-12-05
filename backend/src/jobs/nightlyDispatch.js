import 'dotenv/config';
import pg from 'pg';

/**
 * 10:00 PM IST Nightly Cutoff Dispatch Job
 * Materializes tomorrow morning's 5:30–7:00 AM doorstep delivery manifest
 * grouped by Hyderabad hub (Tellapur, Kokapet, Kompally, Narsingi, etc.).
 *
 * Schedule via cron / Cloud Scheduler at 22:00 IST daily:
 *   0 22 * * * node src/jobs/nightlyDispatch.js
 */
async function runNightlyDispatch() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const deliveryDate = tomorrow.toISOString().split('T')[0];
  const dow = tomorrow.getDay();
  const dayOfMonth = tomorrow.getDate();

  if (!process.env.DATABASE_URL) {
    console.log(`[Nightly Dispatch] Dry-run mode for ${deliveryDate} (set DATABASE_URL for live PostgreSQL).`);
    return;
  }

  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const { rows: subs } = await pool.query(
      `SELECT s.*, u.full_name, a.hub_id, a.address_line, a.drop_preference,
              o.override_type, o.override_qty,
              EXISTS (
                SELECT 1 FROM vacation_pauses vp
                WHERE vp.user_id = s.user_id AND $1::date BETWEEN vp.start_date AND vp.end_date
              ) AS on_vacation
       FROM subscriptions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN addresses a ON a.user_id = s.user_id AND a.is_default = TRUE
       LEFT JOIN subscription_overrides o ON o.subscription_id = s.id AND o.delivery_date = $1::date
       WHERE s.status = 'active' AND s.start_date <= $1::date`,
      [deliveryDate]
    );

    const byUser = new Map();
    for (const s of subs) {
      if (s.on_vacation || s.override_type === 'skip') continue;
      const runs =
        s.frequency === 'daily' ||
        (s.frequency === 'alternate' && dayOfMonth % 2 === 1) ||
        (s.frequency === 'weekdays' && dow >= 1 && dow <= 5) ||
        (s.frequency === 'weekends' && (dow === 0 || dow === 6)) ||
        (s.frequency === 'monthly-once' && dayOfMonth === 1) ||
        (s.frequency === 'custom' && (s.custom_days || []).includes(dow));
      if (!runs) continue;

      const qty = s.override_type === 'qty_change' ? Number(s.override_qty) : Number(s.qty);
      if (qty <= 0) continue;

      if (!byUser.has(s.user_id)) {
        byUser.set(s.user_id, {
          userId: s.user_id,
          hubId: s.hub_id || 'tellapur',
          address: s.address_line || 'Hyderabad',
          dropPref: s.drop_preference || s.delivery_pref,
          items: [],
          total: 0,
        });
      }
      const bucket = byUser.get(s.user_id);
      const lineTotal = qty * s.locked_unit_price;
      bucket.items.push({ productId: s.product_id, variantId: s.variant_id, qty, unitPrice: s.locked_unit_price });
      bucket.total += lineTotal;
    }

    for (const entry of byUser.values()) {
      await pool.query(
        `INSERT INTO daily_deliveries (delivery_date, user_id, hub_id, address_snapshot, drop_preference, items_json, total_amount_inr)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (delivery_date, user_id) DO UPDATE
         SET items_json = EXCLUDED.items_json, total_amount_inr = EXCLUDED.total_amount_inr`,
        [deliveryDate, entry.userId, entry.hubId, entry.address, entry.dropPref, JSON.stringify(entry.items), entry.total]
      );
    }

    console.log(`[Nightly Dispatch] Materialized ${byUser.size} household deliveries for ${deliveryDate}.`);
  } finally {
    await pool.end();
  }
}

runNightlyDispatch().catch((err) => {
  console.error('[Nightly Dispatch] Failed:', err);
  process.exit(1);
});
