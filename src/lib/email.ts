import { prisma } from "@/lib/db";

type SendEmailArgs = {
  to: string;
  subject: string;
  html: string;
  text: string;
  brandName?: string;
};

export async function sendEmail(args: SendEmailArgs) {
  const apiKey = process.env.RESEND_API_KEY;
  const senderName = args.brandName || "J&R Ecommerce";

  if (apiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: `${senderName} <onboarding@resend.dev>`,
          to: args.to,
          subject: args.subject,
          html: args.html,
          text: args.text
        })
      });

      if (res.ok) {
        await logOutbox("email", args.to, args.subject, args.text, "sent");
        return { ok: true };
      } else {
        const err = await res.json();
        console.error("Resend API Error:", err);
      }
    } catch (e) {
      console.error("Resend network error:", e);
    }
  }

  // Dev mode: log to outbox
  await logOutbox("email", args.to, args.subject, args.text, "dev-logged");
  console.log(`\n[EMAIL] To: ${args.to}\nSubject: ${args.subject}\n${args.text}\n`);
  return { ok: true };
}

async function logOutbox(type: string, to: string, subject: string, body: string, status: string) {
  const key = `outbox_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await prisma.setting.upsert({
      where: { key },
      create: {
        key,
        valueJson: { type, to, subject, body, status, sentAt: new Date().toISOString() }
      },
      update: {}
    });
  } catch (e) {
    console.error("Outbox write failed:", e);
  }
}