import nodemailer from "nodemailer";
import { getSettings } from "./db";

export interface LeadNotificationPayload {
  id: number;
  source: string;
  name: string;
  phone: string;
  email?: string;
  product_name?: string;
  details?: Record<string, string>;
  comment?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function notifyNewLead(payload: LeadNotificationPayload): Promise<{
  emailSent: boolean;
  telegramSent: boolean;
}> {
  const settings = getSettings();
  const [emailSent, telegramSent] = await Promise.all([
    sendEmailNotification(payload, settings.leads_email_to),
    sendTelegramNotification(
      payload,
      settings.telegram_bot_token || process.env.TELEGRAM_BOT_TOKEN || "",
      settings.telegram_chat_id || process.env.TELEGRAM_CHAT_ID || ""
    ),
  ]);

  return { emailSent, telegramSent };
}

async function sendEmailNotification(payload: LeadNotificationPayload, fallbackRecipients: string): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = fallbackRecipients || process.env.LEADS_EMAIL_TO;

  if (!host || !user || !pass || !to) {
    console.info("[Leads] SMTP не настроен в .env — заявка сохранена в SQLite (id=" + payload.id + ")");
    return false;
  }

  try {
    const port = Number(process.env.SMTP_PORT || 465);
    const secure = process.env.SMTP_SECURE !== "false";

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const detailsRows = payload.details
      ? Object.entries(payload.details)
          .filter(([, v]) => Boolean(v))
          .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#666;">${escapeHtml(k)}</td><td style="padding:6px 12px;font-weight:600;">${escapeHtml(v)}</td></tr>`)
          .join("")
      : "";

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;color:#181A1B;">
        <h2 style="margin:0 0 16px;color:#B86B43;">Новая заявка #${payload.id} — Маркиза ТД</h2>
        <table style="width:100%;border-collapse:collapse;border:1px solid #E5E0D8;">
          <tr><td style="padding:8px 12px;color:#666;border-bottom:1px solid #eee;">Источник</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${escapeHtml(payload.source)}</td></tr>
          <tr><td style="padding:8px 12px;color:#666;border-bottom:1px solid #eee;">Имя</td><td style="padding:8px 12px;font-weight:600;border-bottom:1px solid #eee;">${escapeHtml(payload.name)}</td></tr>
          <tr><td style="padding:8px 12px;color:#666;border-bottom:1px solid #eee;">Телефон</td><td style="padding:8px 12px;font-weight:600;border-bottom:1px solid #eee;">${escapeHtml(payload.phone)}</td></tr>
          ${payload.email ? `<tr><td style="padding:8px 12px;color:#666;border-bottom:1px solid #eee;">Email</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${escapeHtml(payload.email)}</td></tr>` : ""}
          ${payload.product_name ? `<tr><td style="padding:8px 12px;color:#666;border-bottom:1px solid #eee;">Система / товар</td><td style="padding:8px 12px;font-weight:600;border-bottom:1px solid #eee;">${escapeHtml(payload.product_name)}</td></tr>` : ""}
          ${detailsRows}
          ${payload.comment ? `<tr><td style="padding:8px 12px;color:#666;">Комментарий</td><td style="padding:8px 12px;">${escapeHtml(payload.comment)}</td></tr>` : ""}
        </table>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"Маркиза ТД" <${user}>`,
      to,
      subject: `Заявка #${payload.id}: ${payload.product_name || payload.source} — ${payload.name}`,
      html,
    });

    return true;
  } catch (err) {
    console.error("[Leads] Ошибка отправки email:", err);
    return false;
  }
}

async function sendTelegramNotification(
  payload: LeadNotificationPayload,
  botToken: string,
  chatId: string
): Promise<boolean> {
  if (!botToken || !chatId) return false;

  try {
    const lines = [
      `<b>Новая заявка #${payload.id} — Маркиза ТД</b>`,
      `📌 <b>Источник:</b> ${escapeHtml(payload.source)}`,
      `👤 <b>Имя:</b> ${escapeHtml(payload.name)}`,
      `📞 <b>Телефон:</b> ${escapeHtml(payload.phone)}`,
    ];
    if (payload.email) lines.push(`✉️ <b>Email:</b> ${escapeHtml(payload.email)}`);
    if (payload.product_name) lines.push(`🏗 <b>Система:</b> ${escapeHtml(payload.product_name)}`);
    if (payload.details) {
      for (const [k, v] of Object.entries(payload.details)) {
        if (v) lines.push(`• <b>${escapeHtml(k)}:</b> ${escapeHtml(v)}`);
      }
    }
    if (payload.comment) lines.push(`💬 <b>Комментарий:</b> ${escapeHtml(payload.comment)}`);

    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "HTML",
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("[Leads] Ошибка отправки в Telegram:", err);
    return false;
  }
}
