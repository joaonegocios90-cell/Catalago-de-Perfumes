import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/components/SettingsForm";
import type { Settings } from "@/types/database";

export default async function ConfiguracoesPage() {
  const supabase = createClient();
  const { data: settings } = (await supabase
    .from("settings")
    .select("*")
    .eq("id", 1)
    .single()) as { data: Settings | null };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-sm text-gray-500">
          Contato via WhatsApp e links das redes sociais da loja.
        </p>
      </div>
      <SettingsForm settings={settings} />
    </div>
  );
}
