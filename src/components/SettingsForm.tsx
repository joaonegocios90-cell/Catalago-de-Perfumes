"use client";

import { useState } from "react";
import { updateSettings } from "@/lib/actions/settings";
import type { Settings } from "@/types/database";

export default function SettingsForm({ settings }: { settings: Settings | null }) {
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const result = await updateSettings({
      whatsapp_ddd: String(fd.get("whatsapp_ddd") || "") || null,
      whatsapp_phone: String(fd.get("whatsapp_phone") || "") || null,
      whatsapp_message_template: String(fd.get("whatsapp_message_template") || "") || null,
      instagram_url: String(fd.get("instagram_url") || "") || null,
      facebook_url: String(fd.get("facebook_url") || "") || null,
      tiktok_url: String(fd.get("tiktok_url") || "") || null,
    });

    setSaving(false);
    if (result?.error) setError(result.error);
    else setSuccess(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card space-y-4">
        <h2 className="section-title">WhatsApp</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="label">DDD</label>
            <input
              name="whatsapp_ddd"
              defaultValue={settings?.whatsapp_ddd ?? ""}
              placeholder="11"
              className="input"
            />
          </div>
          <div className="col-span-2">
            <label className="label">Telefone</label>
            <input
              name="whatsapp_phone"
              defaultValue={settings?.whatsapp_phone ?? ""}
              placeholder="99999-9999"
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="label">Mensagem automática</label>
          <textarea
            name="whatsapp_message_template"
            defaultValue={
              settings?.whatsapp_message_template ??
              "Olá! Tenho interesse no perfume: {{Nome}}. Preço: {{Preço}}"
            }
            rows={3}
            className="input"
          />
          <p className="mt-1 text-xs text-gray-500">
            Use {"{{Nome}}"} e {"{{Preço}}"} — serão substituídos automaticamente pelo produto.
          </p>
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="section-title">Redes sociais</h2>
        <div>
          <label className="label">Instagram</label>
          <input
            name="instagram_url"
            defaultValue={settings?.instagram_url ?? ""}
            placeholder="https://instagram.com/suaperfumaria"
            className="input"
          />
        </div>
        <div>
          <label className="label">Facebook</label>
          <input
            name="facebook_url"
            defaultValue={settings?.facebook_url ?? ""}
            placeholder="https://facebook.com/suaperfumaria"
            className="input"
          />
        </div>
        <div>
          <label className="label">TikTok</label>
          <input
            name="tiktok_url"
            defaultValue={settings?.tiktok_url ?? ""}
            placeholder="https://tiktok.com/@suaperfumaria"
            className="input"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">Configurações salvas com sucesso.</p>}

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Salvando..." : "Salvar configurações"}
        </button>
      </div>
    </form>
  );
}
