import { shopAlertMessage, shopDeliveredMessage } from './mail-templates.js';

const headlines = new Map([
  ['catalog', '商品目录读取异常'],
  ['checkout', '商城结账失败'],
  ['stock', '结账时上游缺货'],
  ['quote', '上游报价超过商城售价'],
  ['balance', '上游商城余额不足'],
  ['permission', '上游商城下单权限或限额异常'],
  ['supplier_busy', '上游商城触发限流或熔断'],
  ['precheck', '付款前无法确认上游库存或报价'],
  ['reconcile', '上游下单超时，订单待核对'],
  ['cards', '卡密核验服务异常'],
  ['orders', '订单服务异常'],
  ['fulfillment', '订单管理服务异常'],
]);

// Emails name the plan only; the region stays in the admin order list.
const planName = productName => productName.split(' · ', 1)[0];

export async function notifyShopDelivery(env, sendEmail, row) {
  try {
    const account = await env.DB.prepare('SELECT email FROM accounts WHERE id = ?').bind(row.account_id).first();
    if (!account?.email) return;
    await sendEmail(env, account.email, shopDeliveredMessage(planName(row.product_name), row.amount_cents));
  } catch {
    console.warn(JSON.stringify({ event: 'shop_delivery_email_failed', order: row.id }));
  }
}

export async function notifyShopFailure(env, sendEmail, kind, status, heldProduct = null) {
  const recipient = env.SHOP_ALERT_EMAIL?.trim() || env.ADMIN_EMAIL?.trim();
  if (!recipient || !headlines.has(kind)) return;
  const now = Date.now();
  const retryAfter = now + 30 * 60_000;
  const time = new Date(now + 8 * 3600_000).toISOString().slice(0, 16).replace('T', ' ') + ' UTC+8';
  try {
    // Each held order is a paying customer waiting, so it is never throttled.
    if (heldProduct) {
      await sendEmail(env, recipient, shopAlertMessage(headlines.get(kind), status, time, planName(heldProduct)));
      return;
    }
    const inserted = await env.DB.prepare(`
      INSERT INTO shop_alert_throttle (kind, retry_after_ms) VALUES (?, ?)
      ON CONFLICT(kind) DO UPDATE SET retry_after_ms = excluded.retry_after_ms
      WHERE retry_after_ms <= ?
    `).bind(kind, retryAfter, now).run();
    if (!inserted.meta.changes) return;
    try {
      await sendEmail(env, recipient, shopAlertMessage(headlines.get(kind), status, time));
    } catch (error) {
      await env.DB.prepare('UPDATE shop_alert_throttle SET retry_after_ms = ? WHERE kind = ? AND retry_after_ms = ?')
        .bind(Date.now() + 5 * 60_000, kind, retryAfter).run();
      throw error;
    }
  } catch {
    console.warn(JSON.stringify({ event: 'shop_alert_delivery_failed', kind, status }));
  }
}
