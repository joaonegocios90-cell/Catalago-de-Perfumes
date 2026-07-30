import { createClient } from "@/lib/supabase/server";
import NewCategoryForm from "@/components/NewCategoryForm";
import CategoryRow from "@/components/CategoryRow";
import type { Category } from "@/types/database";

export default async function CategoriasPage() {
  const supabase = createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("name") as { data: Category[] | null };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
        <p className="text-sm text-gray-500">
          Masculino, Feminino, Árabe, Importado — organize seu catálogo.
        </p>
      </div>

      <div className="card">
        <h2 className="section-title">Nova categoria</h2>
        <NewCategoryForm />
      </div>

      <div className="card overflow-hidden !p-0">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {categories?.map((c) => (
              <CategoryRow key={c.id} category={c} />
            ))}
            {(!categories || categories.length === 0) && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-sm text-gray-500">
                  Nenhuma categoria cadastrada ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
