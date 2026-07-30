import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types/database";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-brand-900">{value}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const supabase = createClient();

  const [
    { count: totalProdutos },
    { count: totalPromocoes },
    { data: allProducts },
    { data: maisVistos },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("is_promo", true),
    supabase.from("products").select("stock_qty, stock_min, views_count, whatsapp_clicks"),
    supabase
      .from("products")
      .select("id, name, brand, views_count")
      .order("views_count", { ascending: false })
      .limit(5) as unknown as Promise<{ data: Pick<Product, "id" | "name" | "brand" | "views_count">[] | null }>,
  ]);

  const semEstoque = (allProducts ?? []).filter((p) => p.stock_qty <= p.stock_min).length;
  const totalViews = (allProducts ?? []).reduce((sum, p) => sum + (p.views_count ?? 0), 0);
  const totalWhatsapp = (allProducts ?? []).reduce((sum, p) => sum + (p.whatsapp_clicks ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Visão geral da sua perfumaria.</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Perfumes cadastrados" value={totalProdutos ?? 0} />
        <StatCard label="Produtos em promoção" value={totalPromocoes ?? 0} />
        <StatCard label="Produtos sem estoque" value={semEstoque} />
        <StatCard label="Total de visualizações" value={totalViews} />
        <StatCard label="Cliques no WhatsApp" value={totalWhatsapp} />
      </div>

      <div className="card">
        <h2 className="section-title">Produtos mais visitados</h2>
        <ul className="divide-y divide-gray-100">
          {maisVistos?.map((p) => (
            <li key={p.id} className="flex items-center justify-between py-2 text-sm">
              <span className="text-gray-800">
                {p.name} <span className="text-gray-400">— {p.brand}</span>
              </span>
              <span className="font-medium text-brand-700">{p.views_count} visualizações</span>
            </li>
          ))}
          {(!maisVistos || maisVistos.length === 0) && (
            <li className="py-4 text-center text-sm text-gray-500">Sem dados ainda.</li>
          )}
        </ul>
      </div>

      <p className="text-xs text-gray-400">
        Nota: "Mais Vendidos" e relatórios de pedidos dependem do módulo de Pedidos, que ainda
        não foi implementado nesta versão do painel.
      </p>
    </div>
  );
}
