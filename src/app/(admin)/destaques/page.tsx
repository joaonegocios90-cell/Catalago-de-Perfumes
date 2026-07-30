import { createClient } from "@/lib/supabase/server";
import FeaturedToggleButton from "@/components/FeaturedToggleButton";
import type { Product } from "@/types/database";

export default async function DestaquesPage() {
  const supabase = createClient();
  const { data: products } = (await supabase
    .from("products")
    .select("*, product_images(*)")
    .order("name")) as { data: Product[] | null };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Destaques</h1>
        <p className="text-sm text-gray-500">
          Perfumes marcados aqui aparecem automaticamente na primeira página da loja.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {products?.map((p) => {
          const img = p.product_images?.find((i) => i.is_main)?.url ?? p.product_images?.[0]?.url;
          return (
            <div key={p.id} className="card flex flex-col gap-3">
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt={p.name} className="h-40 w-full rounded object-cover" />
              ) : (
                <div className="h-40 w-full rounded bg-gray-100" />
              )}
              <div>
                <div className="font-medium text-gray-900">{p.name}</div>
                <div className="text-xs text-gray-500">{p.brand}</div>
              </div>
              <FeaturedToggleButton productId={p.id} isFeatured={p.is_featured} />
            </div>
          );
        })}
        {(!products || products.length === 0) && (
          <p className="col-span-3 text-center text-sm text-gray-500">
            Nenhum perfume cadastrado ainda.
          </p>
        )}
      </div>
    </div>
  );
}
