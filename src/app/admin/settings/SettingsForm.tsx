"use client";

import { useActionState } from "react";
import { updateSettings } from "./actions";

export function SettingsForm({ defaultValues }: { defaultValues: any }) {
  const [state, formAction, isPending] = useActionState(updateSettings, null);

  return (
    <form action={formAction} className="space-y-8 bg-surface p-8 border border-line">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="jr-eyebrow text-muted mb-2 block">Brand Name</label>
          <input name="brandName" defaultValue={defaultValues.brandName} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
        </div>
        <div>
          <label className="jr-eyebrow text-muted mb-2 block">WhatsApp Number (254...)</label>
          <input name="whatsappNumber" defaultValue={defaultValues.whatsappNumber} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
        </div>
        <div>
          <label className="jr-eyebrow text-muted mb-2 block">Support Phone</label>
          <input name="supportPhone" defaultValue={defaultValues.supportPhone} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
        </div>
        <div className="sm:col-span-2">
          <label className="jr-eyebrow text-muted mb-2 block">Support Email</label>
          <input name="supportEmail" type="email" defaultValue={defaultValues.supportEmail} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
        </div>
        <div className="sm:col-span-2">
          <label className="jr-eyebrow text-muted mb-2 block">Physical Address</label>
          <input name="address" defaultValue={defaultValues.address} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
        </div>
        <div className="sm:col-span-2">
          <label className="jr-eyebrow text-muted mb-2 block">Announcement Bar Text</label>
          <input name="announcement" defaultValue={defaultValues.announcement} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
        </div>
      </div>

      <div className="pt-6 border-t border-line flex items-center gap-4">
        <button type="submit" disabled={isPending} className="bg-espresso text-ivory px-8 py-4 text-[12px] uppercase tracking-[0.15em] hover:bg-gold transition-colors disabled:opacity-50">
          {isPending ? "Saving..." : "Save Settings"}
        </button>
        
        {state?.message && (
          <span className={state.success ? "text-emerald-700 text-sm" : "text-sale text-sm"}>
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}