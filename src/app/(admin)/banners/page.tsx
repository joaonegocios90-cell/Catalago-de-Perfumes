import { createClient } from "@/lib/supabase/server";
import BannerForm from "@/components/BannerForm";
import type { Banner } from "@/types/database";

export default async function BannersPage() {
  const supabase = createClient();
  const { data: banners } = (await supabase
    .from("banners")
    .select("*")
    .order("position")) as { data: Banner[] | null };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Banners</h1>
        <p className="text-sm text-gray-500">
          Gerencie os banners exibidos na página inicial da loja.
        </p>
      </div>

      {banners?.map((b) => <BannerForm key={b.id} banner={b} />)}

      <BannerForm />
    </div>
  );
}
