import { createClient } from "@/lib/supabase/server";
import ProductForm from "@/components/ProductForm";
import type { Category } from "@/types/database";

export default async function NovoProdutoPage() {
  const supabase = createClient();
  const { data: categories } = (await supabase
    .from("categories")
    .select("*")
    .order("name")) as { data: Category[] | null };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Novo Perfume</h1>
        <p className="text-sm text-gray-500">Cadastre um novo produto no catálogo.</p>
      </div>
      <ProductForm categories={categories ?? []} />
    </div>
  );
}
