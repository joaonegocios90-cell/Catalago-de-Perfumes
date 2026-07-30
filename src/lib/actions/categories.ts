"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createCategory(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "Informe o nome da categoria." };

  const supabase = createClient();
  const { error } = await supabase.from("categories").insert({
    name,
    slug: slugify(name),
  });

  if (error) return { error: error.message };

  revalidatePath("/categorias");
  return { success: true };
}

export async function updateCategory(id: string, formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "Informe o nome da categoria." };

  const supabase = createClient();
  const { error } = await supabase
    .from("categories")
    .update({ name, slug: slugify(name) })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/categorias");
  return { success: true };
}

export async function deleteCategory(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/categorias");
  return { success: true };
}
