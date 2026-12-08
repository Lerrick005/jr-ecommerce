"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

type Category = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/admin/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.data || []));
  }, []);

  async function handleImageUpload(id: string, file: File) {
    setUploading(id);
    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch("/api/v1/admin/upload", { method: "POST", body: formData });
    const uploadJson = await uploadRes.json();

    if (!uploadRes.ok) {
      toast.error("Upload failed");
      setUploading(null);
      return;
    }

    const imageUrl = uploadJson.data.url;
    
    const updateRes = await fetch("/api/v1/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, imageUrl })
    });

    setUploading(null);

    if (updateRes.ok) {
      toast.success("Banner updated!");
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, imageUrl } : c)));
    } else {
      toast.error("Update failed");
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-display font-semibold text-espresso mb-6">Categories</h1>
      <p className="text-sm text-muted mb-8">Upload banners for each category. These images appear at the top of the category pages.</p>

      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white border border-line rounded-sm overflow-hidden shadow-sm">
            <div className="relative h-40 bg-[#F7F7F7]">
              {cat.imageUrl ? (
                <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-muted text-sm">No banner</div>
              )}
              {uploading === cat.id && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-sm font-bold">
                  Uploading...
                </div>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-espresso">{cat.name}</h3>
              <p className="text-xs text-muted font-mono mb-3">/{cat.slug}</p>
              
              <label className="cursor-pointer block w-full text-center bg-espresso text-white py-2 text-xs font-bold uppercase tracking-wide hover:bg-gold transition-colors">
                Upload Banner
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(cat.id, file);
                  }}
                />
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}