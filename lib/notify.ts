// Reconstructed from the production build (module 684359).
import twilio from "twilio";
function i() {
  const e = process.env.TWILIO_ACCOUNT_SID;
  const i = process.env.TWILIO_AUTH_TOKEN;
  return e && i ? twilio(e, i) : null;
}
function o(e) {
  const t = e.replace(/\D/g, "");
  return e.startsWith("+")
    ? e
    : t.length === 9 && t.startsWith("5")
      ? `+971${t}`
      : t.length > 10
        ? `+${t}`
        : e;
}
export async function sendSms(e, t) {
  const s = i();
  const n = process.env.TWILIO_FROM_NUMBER;
  if (!s || !n) {
    return false;
  }
  try {
    const i = o(e);
    await s.messages.create({ from: n, to: i, body: t });
    return true;
  } catch (e) {
    console.error("[notify] SMS send failed:", e instanceof Error ? e.message : e);
    return false;
  }
}
export async function sendWhatsApp(e, t) {
  const s = i();
  const n = process.env.TWILIO_WHATSAPP_FROM;
  if (!s || !n) {
    return false;
  }
  try {
    const i = o(e);
    await s.messages.create({ from: n, to: `whatsapp:${i}`, body: t });
    return true;
  } catch (e) {
    console.error("[notify] WhatsApp send failed:", e instanceof Error ? e.message : e);
    return false;
  }
}
export async function sendTenantNotification(e, t) {
  return e
    ? (await sendWhatsApp(e, t))
      ? "whatsapp"
      : (await sendSms(e, t))
        ? "sms"
        : "none"
    : "none";
}
export const NotifyTemplates = {
  rentDue: (e) =>
    `Hi ${e.tenantName}, this is a reminder that your rent of AED ${e.amount} for Unit ${e.unitNumber} at ${e.propertyName} is due in ${e.daysUntilDue} day${e.daysUntilDue !== 1 ? "s" : ""} on ${e.dueDate}. Please ensure timely payment.`,
  paymentOverdue: (e) =>
    `Hi ${e.tenantName}, your rent payment of AED ${e.amount} for Unit ${e.unitNumber} at ${e.propertyName} is overdue by ${e.daysOverdue} day${e.daysOverdue !== 1 ? "s" : ""}. Please contact us immediately to avoid late fees.`,
  leaseExpiring: (e) =>
    `Hi ${e.tenantName}, your lease for Unit ${e.unitNumber} at ${e.propertyName} expires on ${e.endDate}. Please contact us to discuss renewal options.`,
  maintenanceUpdate: (e) =>
    `Hi ${e.tenantName}, your maintenance request "${e.title}" has been updated to status: ${e.status}. We will keep you informed of further progress.`,
};
