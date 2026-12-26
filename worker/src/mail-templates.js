function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function emailFrame(title, badge, preheader, content) {
  const safeTitle = escapeHtml(title);
  const safeBadge = escapeHtml(badge);
  const safePreheader = escapeHtml(preheader);
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f6fa;color:#112f47;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',Arial,sans-serif;-webkit-font-smoothing:antialiased">
<div style="display:none;max-height:0;max-width:0;opacity:0;overflow:hidden;font-size:1px;line-height:1px;color:#f3f6fa;mso-hide:all">${safePreheader}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f3f6fa;width:100%">
  <tr>
    <td align="center" style="padding:32px 16px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;width:100%;background-color:#ffffff;border:1px solid #d9e4ef;border-radius:16px;overflow:hidden">
        <tr>
          <td style="height:4px;background-color:#0b6198;font-size:0;line-height:0">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:24px 32px 20px;border-bottom:1px solid #edf2f7">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td style="vertical-align:middle">
                  <span style="font-size:18px;font-weight:800;letter-spacing:-0.02em;color:#0b6198">BotGo</span>
                </td>
                <td align="right" style="vertical-align:middle">
                  <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#eaf3fc;color:#0b6198;font-size:12px;font-weight:600;line-height:1.2">${safeBadge}</span>
                </td>
              </tr>
            </table>
            <h1 style="margin:14px 0 0;font-size:22px;line-height:1.35;font-weight:700;color:#112f47">${safeTitle}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:26px 32px 28px;font-size:15px;line-height:1.7;color:#2c4960">${content}</td>
        </tr>
        <tr>
          <td style="padding:16px 32px 22px;background-color:#f8fbfe;border-top:1px solid #edf2f7;font-size:12px;line-height:1.6;color:#6c8294">
            BotGo · <a href="https://botgo.win" style="color:#0b6198;text-decoration:none">botgo.win</a> · 此邮件由系统自动发送，请勿直接回复。
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

export function verificationMessage(code) {
  if (!/^\d{6}$/.test(code)) throw new Error('Invalid verification code');
  return {
    subject: `BotGo 验证码：${code}`,
    text: '你的 BotGo 验证码：' + code + '\n10 分钟内有效，请勿转发。若非本人操作，可忽略此邮件。',
    html: emailFrame(
      '邮箱验证码',
      '安全验证',
      `你的 BotGo 验证码是 ${code}，10 分钟内有效。`,
      `<p style="margin:0 0 18px;color:#385970">请将下方 6 位验证码填入 BotGo 页面以完成登录或验证：</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px">
  <tr>
    <td align="center" style="background-color:#f2f7fc;border:1px solid #cce0f4;border-radius:12px;padding:20px 16px">
      <div style="font-family:Consolas,'SFMono-Regular',Menlo,Monaco,monospace;font-size:34px;line-height:1.2;font-weight:700;letter-spacing:8px;padding-left:8px;color:#0a4d78;font-variant-numeric:tabular-nums">${code}</div>
      <div style="margin:10px 0 0;font-size:12px;line-height:1.4;color:#57748b">10 分钟内有效 · 仅限本次使用</div>
    </td>
  </tr>
</table>
<p style="margin:0;padding-top:14px;border-top:1px solid #edf2f7;font-size:13px;line-height:1.65;color:#5f788c">为了您的账号安全，请勿将验证码转发或透露给他人。如非本人操作，可安全忽略此邮件。</p>`
    ),
  };
}

const shopUrl = 'https://botgo.win/shop';

function detailTable(rows) {
  const cells = rows.map(([label, value], index) => {
    const top = index ? 5 : 14;
    const bottom = index === rows.length - 1 ? 14 : 5;
    return `
  <tr>
    <td width="1%" style="padding:${top}px 0 ${bottom}px 16px;font-size:13px;line-height:22px;color:#5f788c;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td>
    <td style="padding:${top}px 16px ${bottom}px 16px;font-size:14px;line-height:22px;font-weight:600;color:#112f47;vertical-align:top">${escapeHtml(value)}</td>
  </tr>`;
  }).join('');
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;background-color:#f4f8fc;border:1px solid #d5e5f4;border-radius:12px">${cells}
</table>`;
}

function actionButton(label, url) {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0">
  <tr>
    <td align="center" style="border-radius:9px;background-color:#0b6198">
      <a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 22px;font-size:14px;line-height:1.4;font-weight:700;color:#ffffff;text-decoration:none;border-radius:9px">${escapeHtml(label)}</a>
    </td>
  </tr>
</table>`;
}

export function shopAlertMessage(title, status, time, heldProduct = null) {
  const heading = heldProduct ? '有订单等待发货' : '商城故障提醒';
  const subject = heldProduct ? 'BotGo 商城有订单等待发货' : 'BotGo 商城故障提醒';
  const lead = heldProduct ? '客户已付款，自动采购未成功。' : title;
  const action = heldProduct
    ? '请在商城「订单管理」中重试自动下单、手动补录卡密或退款。'
    : '请打开商城检查商品、订单或上游服务状态。';
  const rows = heldProduct
    ? [['商品', heldProduct], ['原因', title], ['时间', time]]
    : [['状态码', status], ['时间', time]];
  return {
    subject,
    text: [subject, lead, ...rows.map(([label, value]) => label + '：' + value), action, shopUrl].join('\n'),
    html: emailFrame(
      heading,
      heldProduct ? '待处理' : '系统告警',
      heldProduct ? `${heldProduct}，${title}` : `${title}（状态码 ${status}）`,
      `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;font-weight:700;color:#112f47">${escapeHtml(lead)}</p>
${detailTable(rows)}
<p style="margin:0 0 20px;color:#385970">${escapeHtml(action)}</p>
${actionButton('打开 BotGo 商城', shopUrl)}`
    ),
  };
}

export function shopDeliveredMessage(product, amountCents) {
  const amount = '¥' + (amountCents / 100).toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');
  const url = shopUrl + '#orders';
  const hint = '登录 BotGo，在「我的订单」中查看卡密并兑换。';
  return {
    subject: `BotGo 订单已发货：${product}`,
    text: ['你的订单已发货', '商品：' + product, '金额：' + amount, hint, url].join('\n'),
    html: emailFrame(
      '你的订单已发货',
      '订单通知',
      `${product} 的卡密已就绪，可在「我的订单」查看。`,
      `${detailTable([['商品', product], ['金额', amount]])}
<p style="margin:0 0 20px;color:#385970">${hint}</p>
${actionButton('查看我的订单', url)}
<p style="margin:22px 0 0;padding-top:14px;border-top:1px solid #edf2f7;font-size:13px;line-height:1.65;color:#5f788c">为了安全，邮件中不包含卡密。</p>`
    ),
  };
}
