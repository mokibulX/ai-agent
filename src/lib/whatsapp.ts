type WhatsAppNotificationResult = {
  attempted: boolean;
  sent: boolean;
  reason?: string;
  waUrl?: string;
};

export function getOwnerWhatsAppNumber() {
  return process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^\d]/g, "") || "";
}

export async function sendOwnerWhatsAppNotification(message: string): Promise<WhatsAppNotificationResult> {
  const recipient = getOwnerWhatsAppNumber();
  if (!recipient) {
    return { attempted: false, sent: false, reason: "NEXT_PUBLIC_WHATSAPP_NUMBER is not configured." };
  }

  const waUrl = `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    return {
      attempted: false,
      sent: false,
      reason: "WhatsApp Cloud API token or phone number id is missing. Use the fallback WhatsApp link.",
      waUrl,
    };
  }

  const response = await fetch(`https://graph.facebook.com/v23.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: recipient,
      type: "text",
      text: {
        preview_url: false,
        body: message,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    return {
      attempted: true,
      sent: false,
      reason: error.error?.message || "WhatsApp Cloud API could not send the notification.",
      waUrl,
    };
  }

  return { attempted: true, sent: true, waUrl };
}
