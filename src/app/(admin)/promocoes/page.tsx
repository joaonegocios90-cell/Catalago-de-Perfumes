import { createClient } from "@/lib/supabase/server";
import PromotionRow from "@/components/PromotionRow";
import type { Product } from "@/types/database";

export default async function PromocoesPage() {
  const supabase = createClient();
  const { data: products } = (await supabase
    .from("products")
    .select("*")
    .order("name")) as { data: Product[] | null };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Promoções</h1>
        <p className="text-sm text-gray-500">
          Defina o preço promocional e o período de vigência de cada perfume.
        </p>
      </div>

      <div className="card overflow-hidden !p-0">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Perfume</th>
              <th className="px-4 py-3">Preço original</th>
              <th className="px-4 py-3">Preço promocional</th>
              <th className="px-4 py-3">Data início</th>
              <th className="px-4 py-3">Data fim</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {products?.map((p) => (
              <PromotionRow key={p.id} product={p} />
            ))}
            {(!products || products.length === 0) && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">
                  Nenhum perfume cadastrado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
