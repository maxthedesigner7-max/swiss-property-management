import { Resend } from "resend";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM_ADDRESS = process.env.RESEND_FROM_EMAIL ?? "Swiss Properties <noreply@swissproperties.net>";
/** Logs (with the address masked) that an email was not sent because Resend isn't configured. */
function dropEmail(kind: string, recipient: string) {
  const at = recipient.lastIndexOf("@");
  const maskedRecipient = at < 1 ? "***" : `${recipient[0]}***${recipient.slice(at)}`;
  console.error(`[email] DROPPED ${kind} → ${maskedRecipient} (RESEND_API_KEY not configured)`);
  return false;
}

interface TenantUnitEmail {
  tenantEmail: string;
  tenantName: string;
  unitNumber: string;
  propertyName: string;
}
export async function sendPaymentOverdueEmail(email: TenantUnitEmail & { amount: string; daysOverdue: number }) {
  if (!resend) {
    return dropEmail("payment-overdue", email.tenantEmail);
  }
  try {
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: email.tenantEmail,
      subject: `Payment Overdue — ${email.propertyName} Unit ${email.unitNumber}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#dc2626">Payment Overdue</h2>
          <p>Dear ${escapeHtml(email.tenantName)},</p>
          <p>Your payment of <strong>AED ${escapeHtml(email.amount)}</strong> for Unit ${escapeHtml(email.unitNumber)} at ${escapeHtml(email.propertyName)} is <strong>${email.daysOverdue} day${email.daysOverdue !== 1 ? "s" : ""} overdue</strong>.</p>
          <p>Please arrange payment as soon as possible. Contact us if you have any questions.</p>
          <p style="color:#6b7280;font-size:12px">Swiss Properties Management System</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("[email] sendPaymentOverdueEmail failed:", error);
    return false;
  }
}
export async function sendLeaseExpiringEmail(email: TenantUnitEmail & { endDate: string }) {
  if (!resend) {
    return dropEmail("lease-expiring", email.tenantEmail);
  }
  try {
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: email.tenantEmail,
      subject: `Lease Expiring Soon — ${email.propertyName} Unit ${email.unitNumber}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#d97706">Lease Expiring Soon</h2>
          <p>Dear ${escapeHtml(email.tenantName)},</p>
          <p>Your lease for Unit ${escapeHtml(email.unitNumber)} at ${escapeHtml(email.propertyName)} expires on <strong>${escapeHtml(email.endDate)}</strong>.</p>
          <p>Please contact us to discuss renewal options.</p>
          <p style="color:#6b7280;font-size:12px">Swiss Properties Management System</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("[email] sendLeaseExpiringEmail failed:", error);
    return false;
  }
}
export async function sendRentDueReminderEmail(
  email: TenantUnitEmail & { amount: string; dueDate: string; daysUntilDue: number },
) {
  if (!resend) {
    return dropEmail("rent-due-reminder", email.tenantEmail);
  }
  try {
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: email.tenantEmail,
      subject: `Rent Due in ${email.daysUntilDue} Day${email.daysUntilDue !== 1 ? "s" : ""} — ${email.propertyName} Unit ${email.unitNumber}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#f59e0b;height:4px;border-radius:2px 2px 0 0"></div>
          <div style="padding:32px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 8px 8px">
            <h2 style="color:#92400e;margin-top:0">Rent Payment Reminder</h2>
            <p>Dear ${escapeHtml(email.tenantName)},</p>
            <p>This is a friendly reminder that your rent payment is due in <strong>${email.daysUntilDue} day${email.daysUntilDue !== 1 ? "s" : ""}</strong>.</p>
            <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:16px;margin:20px 0">
              <p style="margin:0 0 8px;font-size:12px;color:#92400e;font-weight:600;text-transform:uppercase">Payment Details</p>
              <p style="margin:0 0 4px"><strong>Amount:</strong> AED ${escapeHtml(email.amount)}</p>
              <p style="margin:0 0 4px"><strong>Due Date:</strong> ${escapeHtml(email.dueDate)}</p>
              <p style="margin:0"><strong>Property:</strong> ${escapeHtml(email.propertyName)}, Unit ${escapeHtml(email.unitNumber)}</p>
            </div>
            <p>Please ensure payment is made by the due date to avoid any late fees.</p>
            <p>You can view your payment history and lease details on the <a href="${escapeHtml(process.env.NEXTAUTH_URL ?? "")}/portal/dashboard" style="color:#f59e0b">tenant portal</a>.</p>
            <p style="color:#6b7280;font-size:12px;margin-top:24px">Swiss Properties Management System</p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("[email] sendRentDueReminderEmail failed:", error);
    return false;
  }
}
export async function sendPasswordResetEmail(email: {
  toEmail: string;
  toName: string;
  portalLabel: string;
  resetUrl: string;
}) {
  if (!resend) {
    return dropEmail("password-reset", email.toEmail);
  }
  try {
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: email.toEmail,
      subject: `Reset your ${email.portalLabel} password`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#1d4ed8">Password Reset Request</h2>
          <p>Hi ${escapeHtml(email.toName)},</p>
          <p>We received a request to reset your <strong>${escapeHtml(email.portalLabel)}</strong> password.</p>
          <p>Click the button below to reset it. This link expires in <strong>1 hour</strong>.</p>
          <a href="${escapeHtml(email.resetUrl)}"
             style="display:inline-block;background:#1d4ed8;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;margin:16px 0">
            Reset Password
          </a>
          <p style="color:#6b7280;font-size:12px">If you didn't request this, you can safely ignore this email. The link will expire automatically.</p>
          <p style="color:#6b7280;font-size:12px">Swiss Properties Management System</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("[email] sendPasswordResetEmail failed:", error);
    return false;
  }
}
export async function sendNewMessageEmail(email: {
  tenantEmail: string;
  tenantName: string;
  subject: string;
  body: string;
  portalUrl: string;
}) {
  if (!resend) {
    return dropEmail("new-message", email.tenantEmail);
  }
  try {
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: email.tenantEmail,
      subject: `New Message: ${email.subject}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#f59e0b;height:4px;border-radius:2px 2px 0 0"></div>
          <div style="padding:32px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 8px 8px">
            <h2 style="color:#92400e;margin-top:0">New Message from Swiss Properties</h2>
            <p>Dear ${escapeHtml(email.tenantName)},</p>
            <p>You have a new message regarding: <strong>${escapeHtml(email.subject)}</strong></p>
            <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:16px;margin:20px 0">
              <p style="margin:0;white-space:pre-line">${escapeHtml(email.body)}</p>
            </div>
            <a href="${escapeHtml(email.portalUrl)}" style="display:inline-block;background:#f59e0b;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;margin:16px 0">
              View &amp; Reply in Portal
            </a>
            <p style="color:#6b7280;font-size:12px;margin-top:24px">Swiss Properties Management System</p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("[email] sendNewMessageEmail failed:", error);
    return false;
  }
}
export async function sendPaymentReceivedEmail(
  email: TenantUnitEmail & { amount: string; receiptNumber?: string | null },
) {
  if (!resend) {
    return dropEmail("payment-received", email.tenantEmail);
  }
  try {
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: email.tenantEmail,
      subject: `Payment Received — ${email.propertyName} Unit ${email.unitNumber}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#16a34a">Payment Received</h2>
          <p>Dear ${escapeHtml(email.tenantName)},</p>
          <p>We have received your payment of <strong>AED ${escapeHtml(email.amount)}</strong> for Unit ${escapeHtml(email.unitNumber)} at ${escapeHtml(email.propertyName)}.</p>
          ${email.receiptNumber ? `<p>Receipt Number: <strong>${escapeHtml(email.receiptNumber)}</strong></p>` : ""}
          <p>Thank you for your payment.</p>
          <p style="color:#6b7280;font-size:12px">Swiss Properties Management System</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("[email] sendPaymentReceivedEmail failed:", error);
    return false;
  }
}
// Each sender returns true if the email was handed to Resend, false if it was dropped or failed (never throws).
if (!resend) {
  console.error(
    "[email] RESEND_API_KEY is NOT SET — all outbound email is disabled. Password resets, rent reminders, overdue notices, lease-expiry notices and receipts will silently not be delivered.",
  );
}
export function isEmailConfigured() {
  return resend !== null;
}
