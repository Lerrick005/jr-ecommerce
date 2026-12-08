"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateSettings(prevState: any, formData: FormData) {
  try {
    const brandName = formData.get("brandName") as string;
    const whatsappNumber = formData.get("whatsappNumber") as string;
    const supportEmail = formData.get("supportEmail") as string;
    const supportPhone = formData.get("supportPhone") as string;
    const address = formData.get("address") as string;
    const announcement = formData.get("announcement") as string;

    await prisma.storeSettings.upsert({
      where: { id: "1" },
      update: { brandName, whatsappNumber, supportEmail, supportPhone, address, announcement },
      create: { id: "1", brandName, whatsappNumber, supportEmail, supportPhone, address, announcement }
    });

    // Refresh the entire site layout to show new settings
    revalidatePath("/", "layout");
    
    return { success: true, message: "Settings saved successfully!" };
  } catch (error: any) {
    console.error("SETTINGS_SAVE_ERROR:", error);
    return { success: false, message: error.message || "Failed to save settings." };
  }
}