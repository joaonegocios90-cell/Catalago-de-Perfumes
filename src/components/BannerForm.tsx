"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { upsertBanner, deleteBanner } from "@/lib/actions/banners";
import type { Banner } from "@/types/database";

export default function BannerForm({ banner }: { banner?: Banner }) {
  const supabase = createClient();
  const [imageUrl, setImageUrl] = useState(banner?.image_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    const path = `banners/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage.from("perfumes").upload(path, file);

    if (uploadError) {
      setError(`Falha ao enviar imagem: ${uploadError.message}`);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("perfumes").getPublicUrl(path);
    setImageUrl(data.publicUrl);
    setUploading(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    const fd = new FormData(e.currentTarget);
    const result = await upsertBanner(banner?.id ?? null, {
      image_url: imageUrl || null,
      title: String(fd.get("title") || "") || null,
      subtitle: String(fd.get("subtitle") || "") || null,
      button_text: String(fd.get("button_text") || "") || null,
      button_link: String(fd.get("button_link") || "") || null,
      active: fd.get("active") === "on",
    });

    setSaving(false);
    if (result?.error) {
      setError(result.error);
    } else {
      setSuccess(true);
      if (!banner) (e.target as HTMLFormElement).reset();
    }
  }

  async function handleDelete() {
    if (!banner || !confirm("Excluir este banner?")) return;
    await deleteBanner(banner.id);
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <h2 className="section-title">{banner ? "Editar banner" : "Novo banner"}</h2>

      <div>
        <label className="label">Imagem</label>
        <input type="file" accept="image/*" onChange={handleFileChange} />
        {uploading && <p className="mt-1 text-sm text-gray-500">Enviando...</p>}
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="mt-3 h-32 w-full rounded object-cover" />
        )}
      </div>

      <div>
        <label className="label">Título</label>
        <input name="title" defaultValue={banner?.title ?? ""} className="input" />
      </div>
      <div>
        <label className="label">Subtítulo</label>
        <input name="subtitle" defaultValue={banner?.subtitle ?? ""} className="input" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Texto do botão</label>
          <input name="button_text" defaultValue={banner?.button_text ?? ""} className="input" />
        </div>
        <div>
          <label className="label">Link do botão</label>
          <input name="button_link" defaultValue={banner?.button_link ?? ""} className="input" />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          name="active"
          defaultChecked={banner?.active ?? true}
          className="h-4 w-4"
        />
        Ativo
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">Banner salvo com sucesso.</p>}

      <div className="flex justify-end gap-2">
        {banner && (
          <button type="button" className="btn-danger" onClick={handleDelete}>
            Excluir
          </button>
        )}
        <button type="submit" disabled={saving || uploading} className="btn-primary">
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
}
