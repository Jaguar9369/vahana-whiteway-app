/**
 * Transactional Email Service (Resend API) for Vahana Whiteway Digital Receipts.
 */
export async function sendReceiptEmail({ to, customerName, receiptId, amountInr, itemsSummary }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RECEIPT_FROM_EMAIL || 'receipts@vahanawhiteway.com';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; color: #17223b;">
      <h2 style="color: #20377f; margin-bottom: 4px;">Vahana Whiteway — Farm to Family</h2>
      <p style="font-size: 13px; color: #4d5a75; margin-top: 0;">Digital Receipt #${receiptId}</p>
      <p>Hi ${customerName},</p>
      <p>Thank you for choosing pure, lab-tested dairy from Vahana Whiteway Farmer Producer Company.</p>
      <div style="background: #f4f7fc; border-radius: 12px; padding: 16px; margin: 16px 0;">
        <p style="margin: 0 0 8px;"><strong>Summary:</strong> ${itemsSummary}</p>
        <p style="margin: 0; font-size: 18px; color: #20377f;"><strong>Total Paid: ₹${amountInr}</strong></p>
      </div>
      <p style="font-size: 12px; color: #64748b;">
        Mysireddypally, Bommalaramaram, Nalgonda, Telangana – 508126 | Support: +91 79976 33335
      </p>
    </div>
  `;

  if (apiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `Vahana Whiteway Receipt #${receiptId} — ₹${amountInr}`,
        html,
      }),
    });
    if (!res.ok) throw new Error(`Email delivery failed (${res.status})`);
    const data = await res.json();
    return { status: 'sent', messageId: data.id };
  }

  return { status: 'queued_local_dev', messageId: `local_${Date.now()}` };
}
