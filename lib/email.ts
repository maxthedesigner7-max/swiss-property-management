// Reconstructed from the production build (module 200133).
import { Resend } from "resend";
function a(e) {
  return e
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
const n = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const r = process.env.RESEND_FROM_EMAIL ?? "Swiss Properties <noreply@swissproperties.net>";
function i(e, t) {
  let a;
  console.error(
    `[email] DROPPED ${e} → ${(a = t.lastIndexOf("@")) < 1 ? "***" : `${t[0]}***${t.slice(a)}`} (RESEND_API_KEY not configured)`,
  );
  return false;
}
export async function sendPaymentOverdueEmail(e) {
  if (!n) {
    return i("payment-overdue", e.tenantEmail);
  }
  try {
    await n.emails.send({
      from: r,
      to: e.tenantEmail,
      subject: `Payment Overdue — ${e.propertyName} Unit ${e.unitNumber}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#dc2626">Payment Overdue</h2>
          <p>Dear ${a(e.tenantName)},</p>
          <p>Your payment of <strong>AED ${a(e.amount)}</strong> for Unit ${a(e.unitNumber)} at ${a(e.propertyName)} is <strong>${e.daysOverdue} day${e.daysOverdue !== 1 ? "s" : ""} overdue</strong>.</p>
          <p>Please arrange payment as soon as possible. Contact us if you have any questions.</p>
          <p style="color:#6b7280;font-size:12px">Swiss Properties Management System</p>
        </div>
      `,
    });
    return true;
  } catch (e) {
    console.error("[email] sendPaymentOverdueEmail failed:", e);
    return false;
  }
}
export async function sendLeaseExpiringEmail(e) {
  if (!n) {
    return i("lease-expiring", e.tenantEmail);
  }
  try {
    await n.emails.send({
      from: r,
      to: e.tenantEmail,
      subject: `Lease Expiring Soon — ${e.propertyName} Unit ${e.unitNumber}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#d97706">Lease Expiring Soon</h2>
          <p>Dear ${a(e.tenantName)},</p>
          <p>Your lease for Unit ${a(e.unitNumber)} at ${a(e.propertyName)} expires on <strong>${a(e.endDate)}</strong>.</p>
          <p>Please contact us to discuss renewal options.</p>
          <p style="color:#6b7280;font-size:12px">Swiss Properties Management System</p>
        </div>
      `,
    });
    return true;
  } catch (e) {
    console.error("[email] sendLeaseExpiringEmail failed:", e);
    return false;
  }
}
export async function sendRentDueReminderEmail(e) {
  if (!n) {
    return i("rent-due-reminder", e.tenantEmail);
  }
  try {
    await n.emails.send({
      from: r,
      to: e.tenantEmail,
      subject: `Rent Due in ${e.daysUntilDue} Day${e.daysUntilDue !== 1 ? "s" : ""} — ${e.propertyName} Unit ${e.unitNumber}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#f59e0b;height:4px;border-radius:2px 2px 0 0"></div>
          <div style="padding:32px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 8px 8px">
            <h2 style="color:#92400e;margin-top:0">Rent Payment Reminder</h2>
            <p>Dear ${a(e.tenantName)},</p>
            <p>This is a friendly reminder that your rent payment is due in <strong>${e.daysUntilDue} day${e.daysUntilDue !== 1 ? "s" : ""}</strong>.</p>
            <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:16px;margin:20px 0">
              <p style="margin:0 0 8px;font-size:12px;color:#92400e;font-weight:600;text-transform:uppercase">Payment Details</p>
              <p style="margin:0 0 4px"><strong>Amount:</strong> AED ${a(e.amount)}</p>
              <p style="margin:0 0 4px"><strong>Due Date:</strong> ${a(e.dueDate)}</p>
              <p style="margin:0"><strong>Property:</strong> ${a(e.propertyName)}, Unit ${a(e.unitNumber)}</p>
            </div>
            <p>Please ensure payment is made by the due date to avoid any late fees.</p>
            <p>You can view your payment history and lease details on the <a href="${a(process.env.NEXTAUTH_URL ?? "")}/portal/dashboard" style="color:#f59e0b">tenant portal</a>.</p>
            <p style="color:#6b7280;font-size:12px;margin-top:24px">Swiss Properties Management System</p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (e) {
    console.error("[email] sendRentDueReminderEmail failed:", e);
    return false;
  }
}
export async function sendPasswordResetEmail(e) {
  if (!n) {
    return i("password-reset", e.toEmail);
  }
  try {
    await n.emails.send({
      from: r,
      to: e.toEmail,
      subject: `Reset your ${e.portalLabel} password`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#1d4ed8">Password Reset Request</h2>
          <p>Hi ${a(e.toName)},</p>
          <p>We received a request to reset your <strong>${a(e.portalLabel)}</strong> password.</p>
          <p>Click the button below to reset it. This link expires in <strong>1 hour</strong>.</p>
          <a href="${a(e.resetUrl)}"
             style="display:inline-block;background:#1d4ed8;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;margin:16px 0">
            Reset Password
          </a>
          <p style="color:#6b7280;font-size:12px">If you didn't request this, you can safely ignore this email. The link will expire automatically.</p>
          <p style="color:#6b7280;font-size:12px">Swiss Properties Management System</p>
        </div>
      `,
    });
    return true;
  } catch (e) {
    console.error("[email] sendPasswordResetEmail failed:", e);
    return false;
  }
}
export async function sendNewMessageEmail(e) {
  if (!n) {
    return i("new-message", e.tenantEmail);
  }
  try {
    await n.emails.send({
      from: r,
      to: e.tenantEmail,
      subject: `New Message: ${e.subject}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#f59e0b;height:4px;border-radius:2px 2px 0 0"></div>
          <div style="padding:32px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 8px 8px">
            <h2 style="color:#92400e;margin-top:0">New Message from Swiss Properties</h2>
            <p>Dear ${a(e.tenantName)},</p>
            <p>You have a new message regarding: <strong>${a(e.subject)}</strong></p>
            <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:16px;margin:20px 0">
              <p style="margin:0;white-space:pre-line">${a(e.body)}</p>
            </div>
            <a href="${a(e.portalUrl)}" style="display:inline-block;background:#f59e0b;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;margin:16px 0">
              View &amp; Reply in Portal
            </a>
            <p style="color:#6b7280;font-size:12px;margin-top:24px">Swiss Properties Management System</p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (e) {
    console.error("[email] sendNewMessageEmail failed:", e);
    return false;
  }
}
export async function sendPaymentReceivedEmail(e) {
  if (!n) {
    return i("payment-received", e.tenantEmail);
  }
  try {
    await n.emails.send({
      from: r,
      to: e.tenantEmail,
      subject: `Payment Received — ${e.propertyName} Unit ${e.unitNumber}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#16a34a">Payment Received</h2>
          <p>Dear ${a(e.tenantName)},</p>
          <p>We have received your payment of <strong>AED ${a(e.amount)}</strong> for Unit ${a(e.unitNumber)} at ${a(e.propertyName)}.</p>
          ${e.receiptNumber ? `<p>Receipt Number: <strong>${a(e.receiptNumber)}</strong></p>` : ""}
          <p>Thank you for your payment.</p>
          <p style="color:#6b7280;font-size:12px">Swiss Properties Management System</p>
        </div>
      `,
    });
    return true;
  } catch (e) {
    console.error("[email] sendPaymentReceivedEmail failed:", e);
    return false;
  }
}
if (!n) {
  console.error(
    "[email] RESEND_API_KEY is NOT SET — all outbound email is disabled. Password resets, rent reminders, overdue notices, lease-expiry notices and receipts will silently not be delivered.",
  );
}
export function isEmailConfigured() {
  return n !== null;
}
