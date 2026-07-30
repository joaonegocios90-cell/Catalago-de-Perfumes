import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProductForm from "@/components/ProductForm";
import type { Category, Product } from "@/types/database";

export default async function EditarProdutoPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*, categories(*), product_images(*)")
      .eq("id", params.id)
      .single() as unknown as Promise<{ data: Product | null }>,
    supabase.from("categories").select("*").order("name") as unknown as Promise<{
      data: Category[] | null;
    }>,
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Editar Perfume</h1>
        <p className="text-sm text-gray-500">{product.name}</p>
      </div>
      <ProductForm categories={categories ?? []} product={product} />
    </div>
  );
}
