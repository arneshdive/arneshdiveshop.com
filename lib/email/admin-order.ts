/**
 * "New paid order" notification to the shop's admins.
 */

import { eq, inArray, isNull, and } from 'drizzle-orm';
import { db } from '@/lib/db';
import { orders, shopSettings, users } from '@/lib/db/schema';
import { parseEmailList } from './recipients';
import { SITE_URL } from '@/lib/site-url';
import { formatCurrency } from '@/lib/utils/format';
import { describeShippingMethod } from '@/lib/shipping/couriers';
import { sendEmail } from './resend';

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

interface AdminOrderEmailData {
  orderNumber: string;
  customerName: string;
  itemCount: number;
  totalLabel: string;
  courierLabel: string | null;
  destination: string;
  adminUrl: string;
}

export function generateAdminOrderEmail(data: AdminOrderEmailData): { subject: string; html: string; text: string } {
  const subject = `Pesanan baru ${data.orderNumber} - ${data.totalLabel}`;
  const text = [
    `Pesanan baru sudah dibayar: ${data.orderNumber}`,
    `Pembeli: ${data.customerName}`,
    `Jumlah barang: ${data.itemCount}`,
    `Total: ${data.totalLabel}`,
    `Kurir pilihan pembeli: ${data.courierLabel ?? '-'}`,
    `Tujuan: ${data.destination}`,
    '',
    `Buka pesanan: ${data.adminUrl}`,
  ].join('\n');

  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;color:#6b7280;font-size:14px;">${k}</td><td style="padding:6px 0;color:#1f2937;font-size:14px;text-align:right;font-weight:500;">${escapeHtml(v)}</td></tr>`;

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${escapeHtml(subject)}</title></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background-color:#f9fafb;margin:0;padding:20px;">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
    <div style="background:#171717;padding:20px;text-align:center;"><h1 style="color:#fff;font-size:20px;margin:0;">ARNESH DIVE</h1></div>
    <div style="padding:28px;">
      <h2 style="color:#1f2937;font-size:18px;margin:0 0 4px 0;">Pesanan baru sudah dibayar</h2>
      <p style="color:#6b7280;font-size:14px;margin:0 0 20px 0;">${escapeHtml(data.orderNumber)}</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
        ${row('Pembeli', data.customerName)}
        ${row('Jumlah barang', String(data.itemCount))}
        ${row('Total', data.totalLabel)}
        ${row('Kurir pilihan pembeli', data.courierLabel ?? '-')}
        ${row('Tujuan', data.destination)}
      </table>
      <div style="text-align:center;">
        <a href="${data.adminUrl}" style="display:inline-block;background:#171717;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:500;">Buka Pesanan</a>
      </div>
    </div>
  </div>
</body></html>`;

  return { subject, html, text };
}

/**
 * Emails the configured recipients (or every active admin) that an order was paid. Best effort: never throws,
 * so a mail outage can't break payment handling.
 */
export async function notifyAdminsOfPaidOrder(orderId: string): Promise<void> {
  try {
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, orderId),
      with: { items: true },
    });
    if (!order) return;

    // Recipients set in Admin -> Pengaturan; with none set, every active admin.
    const [settings] = await db
      .select({ emails: shopSettings.orderNotificationEmails })
      .from(shopSettings)
      .where(eq(shopSettings.id, 'default'))
      .limit(1);
    let recipients = parseEmailList(settings?.emails).emails;
    if (recipients.length === 0) {
      const admins = await db
        .select({ email: users.email })
        .from(users)
        .where(and(inArray(users.role, ['admin', 'super_admin']), isNull(users.blockedAt)));
      recipients = admins.map((admin) => admin.email);
    }
    if (recipients.length === 0) return;

    const { subject, html, text } = generateAdminOrderEmail({
      orderNumber: order.orderNumber,
      customerName: `${order.shippingFirstName} ${order.shippingLastName}`.trim(),
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      totalLabel: formatCurrency(order.totalCents, order.currency as 'IDR' | 'USD'),
      courierLabel: describeShippingMethod(order.shippingMethod),
      destination: [order.shippingCity, order.shippingState, order.shippingCountry].filter(Boolean).join(', '),
      adminUrl: `${SITE_URL}/admin/orders`,
    });

    const results = await Promise.all(recipients.map((to) => sendEmail({ to, subject, html, text })));
    results.forEach((result, i) => {
      if (!result.success) console.error(`[admin-order-email] ${order.orderNumber} -> ${recipients[i]}: ${result.error}`);
    });
  } catch (error) {
    console.error(`[admin-order-email] failed for order ${orderId}:`, error);
  }
}
