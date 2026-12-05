import bcrypt from 'bcryptjs';

/**
 * Production India DLT SMS OTP Adapter (MSG91) with safe local fallback.
 * Set MSG91_AUTH_KEY and MSG91_TEMPLATE_ID in production .env to send live SMS.
 */
export async function generateAndSendOtp(phone) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;

  if (authKey && templateId) {
    const res = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        authkey: authKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: templateId,
        mobile: `91${phone}`,
        otp: code,
      }),
    });
    if (!res.ok) {
      throw new Error(`SMS provider error (${res.status})`);
    }
    return { codeHash, expiresAt, delivery: 'sms_sent' };
  }

  // Local test mode (never expose devOtp when NODE_ENV === 'production' with live keys)
  return {
    codeHash,
    expiresAt,
    delivery: 'local_dev',
    devOtp: code,
  };
}

export async function verifyOtpHash(plainCode, codeHash) {
  return bcrypt.compare(String(plainCode), codeHash);
}
