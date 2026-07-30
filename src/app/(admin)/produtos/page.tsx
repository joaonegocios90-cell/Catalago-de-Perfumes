import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProductRow from "@/components/ProductRow";
import type { Product } from "@/types/database";

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const supabase = createClient();
  let query = supabase
    .from("products")
    .select("*, categories(*), product_images(*)")
    .order("created_at", { ascending: false });

  if (searchParams.q) {
    query = query.or(`name.ilike.%${searchParams.q}%,brand.ilike.%${searchParams.q}%`);
  }

  const { data: products } = (await query) as { data: Product[] | null };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-sm text-gray-500">Gerencie o catálogo de perfumes.</p>
        </div>
        <Link href="/produtos/novo" className="btn-primary">
          + Novo Produto
        </Link>
      </div>

      <form className="card flex gap-3 !p-4">
        <input
          type="search"
          name="q"
          defaultValue={searchParams.q}
          placeholder="Buscar por nome, marca... (ex: Sauvage, Dior, Árabe)"
          className="input"
        />
        <button type="submit" className="btn-secondary whitespace-nowrap">
          Buscar
        </button>
      </form>

      <div className="card overflow-hidden !p-0">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Imagem</th>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Marca</th>
              <th className="px-4 py-3">Preço</th>
              <th className="px-4 py-3">Estoque</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {products?.map((p) => (
              <ProductRow key={p.id} product={p} />
            ))}
            {(!products || products.length === 0) && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-sm text-gray-500">
                  Nenhum perfume encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
