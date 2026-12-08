import { prisma } from "@/lib/db";
import { SettingsForm } from "./SettingsForm";

export default async function AdminSettingsPage() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "1" } });

  const defaultValues = {
    brandName: settings?.brandName ?? "J&R Ecommerce",
    whatsappNumber: settings?.whatsappNumber ?? "254111240296",
    supportPhone: settings?.supportPhone ?? "+254 700 000 000",
    supportEmail: settings?.supportEmail ?? "hello@jrecommerce.co.ke",
    address: settings?.address ?? "Nairobi, Kenya",
    announcement: settings?.announcement ?? "Complimentary delivery over KSh 5,000 | M-Pesa | Card | Cash on delivery"
  };

  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <div className="border-b border-line pb-8">
        <p className="jr-eyebrow text-gold">Configuration</p>
        <h1 className="jr-heading-lg mt-2 text-espresso">Store Settings</h1>
        <p className="mt-2 text-sm text-muted">Update your brand identity, contact details, and site-wide announcements.</p>
      </div>

      <SettingsForm defaultValues={defaultValues} />
    </div>
  );
}