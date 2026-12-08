import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { prisma } from "@/lib/db";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "1" } });
  const whatsappNumber = settings?.whatsappNumber ?? "254111240296";
  
  return (
    <>
      <Header />
      <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
      <Footer />
      <WhatsAppButton number={whatsappNumber} />
    </>
  );
}