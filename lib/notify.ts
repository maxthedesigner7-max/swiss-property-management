import twilio from "twilio";

function getTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  return accountSid && authToken ? twilio(accountSid, authToken) : null;
}

/** E.164 form of a phone number; a bare 9-digit UAE mobile (5XXXXXXXX) gets +971. */
function toE164(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return phone.startsWith("+")
    ? phone
    : digits.length === 9 && digits.startsWith("5")
      ? `+971${digits}`
      : digits.length > 10
        ? `+${digits}`
        : phone;
}

/** Sends an SMS via Twilio. Returns false (never throws) if Twilio isn't configured or the send fails. */
export async function sendSms(phone: string, message: string) {
  const client = getTwilioClient();
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!client || !from) {
    return false;
  }
  try {
    const to = toE164(phone);
    await client.messages.create({ from, to, body: message });
    return true;
  } catch (error) {
    console.error("[notify] SMS send failed:", error instanceof Error ? error.message : error);
    return false;
  }
}

/** Sends a WhatsApp message via Twilio. Returns false (never throws) if not configured or the send fails. */
export async function sendWhatsApp(phone: string, message: string) {
  const client = getTwilioClient();
  const from = process.env.TWILIO_WHATSAPP_FROM;
  if (!client || !from) {
    return false;
  }
  try {
    const to = toE164(phone);
    await client.messages.create({ from, to: `whatsapp:${to}`, body: message });
    return true;
  } catch (error) {
    console.error("[notify] WhatsApp send failed:", error instanceof Error ? error.message : error);
    return false;
  }
}

/** Tries WhatsApp first, then SMS, and reports which channel delivered the message. */
export async function sendTenantNotification(
  phone: string | null | undefined,
  message: string,
): Promise<"whatsapp" | "sms" | "none"> {
  if (!phone) {
    return "none";
  }
  if (await sendWhatsApp(phone, message)) {
    return "whatsapp";
  }
  if (await sendSms(phone, message)) {
    return "sms";
  }
  return "none";
}

interface TenantUnit {
  tenantName: string;
  unitNumber: string;
  propertyName: string;
}

export const NotifyTemplates = {
  rentDue: (rent: TenantUnit & { amount: string | number; daysUntilDue: number; dueDate: string }) =>
    `Hi ${rent.tenantName}, this is a reminder that your rent of AED ${rent.amount} for Unit ${rent.unitNumber} at ${rent.propertyName} is due in ${rent.daysUntilDue} day${rent.daysUntilDue !== 1 ? "s" : ""} on ${rent.dueDate}. Please ensure timely payment.`,
  paymentOverdue: (payment: TenantUnit & { amount: string | number; daysOverdue: number }) =>
    `Hi ${payment.tenantName}, your rent payment of AED ${payment.amount} for Unit ${payment.unitNumber} at ${payment.propertyName} is overdue by ${payment.daysOverdue} day${payment.daysOverdue !== 1 ? "s" : ""}. Please contact us immediately to avoid late fees.`,
  leaseExpiring: (lease: TenantUnit & { endDate: string }) =>
    `Hi ${lease.tenantName}, your lease for Unit ${lease.unitNumber} at ${lease.propertyName} expires on ${lease.endDate}. Please contact us to discuss renewal options.`,
  maintenanceUpdate: (request: { tenantName: string; title: string; status: string }) =>
    `Hi ${request.tenantName}, your maintenance request "${request.title}" has been updated to status: ${request.status}. We will keep you informed of further progress.`,
};
