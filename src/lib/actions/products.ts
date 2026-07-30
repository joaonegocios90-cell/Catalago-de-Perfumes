"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ProductImageInput = {
  url: string;
  is_main: boolean;
};

export type ProductInput = {
  name: string;
  brand: string;
  category_id: string | null;
  volume_ml: number | null;
  sku: string | null;
  barcode: string | null;

  purchase_price: number | null;
  sale_price: number;
  promo_price: number | null;
  promo_start: string | null;
  promo_end: string | null;
  installments_text: string | null;

  stock_qty: number;
  stock_min: number;
  available: boolean;

  description: string | null;
  olfactory_family: string | null;
  top_notes: string | null;
  heart_notes: string | null;
  base_notes: string | null;
  occasion: string | null;
  longevity: string | null;
  projection: string | null;

  is_original: boolean;
  is_imported: boolean;
  is_masculine: boolean;
  is_feminine: boolean;
  is_unisex: boolean;
  is_launch: boolean;
  is_promo: boolean;
  is_bestseller: boolean;
  is_featured: boolean;

  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;

  images: ProductImageInput[];
};

export async function createProduct(input: ProductInput) {
  const supabase = createClient();
  const { images, ...productData } = input;

  const { data: product, error } = await supabase
    .from("products")
    .insert(productData)
    .select("id")
    .single();

  if (error || !product) {
    return { error: error?.message ?? "Erro ao criar produto." };
  }

  if (images.length > 0) {
    const rows = images.map((img, idx) => ({
      product_id: product.id,
      url: img.url,
      is_main: img.is_main,
      position: idx,
    }));
    await supabase.from("product_images").insert(rows);
  }

  revalidatePath("/produtos");
  redirect("/produtos");
}

export async function updateProduct(id: string, input: ProductInput) {
  const supabase = createClient();
  const { images, ...productData } = input;

  const { error } = await supabase.from("products").update(productData).eq("id", id);

  if (error) {
    return { error: error.message };
  }

  // Substitui as imagens pela lista atual enviada do formulário
  await supabase.from("product_images").delete().eq("product_id", id);
  if (images.length > 0) {
    const rows = images.map((img, idx) => ({
      product_id: id,
      url: img.url,
      is_main: img.is_main,
      position: idx,
    }));
    await supabase.from("product_images").insert(rows);
  }

  revalidatePath("/produtos");
  revalidatePath(`/produtos/${id}`);
  redirect("/produtos");
}

export async function deleteProduct(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/produtos");
  return { success: true };
}

export async function toggleProductFlag(
  id: string,
  field: "is_featured" | "is_promo" | "available",
  value: boolean
) {
  const supabase = createClient();
  const { error } = await supabase.from("products").update({ [field]: value }).eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/produtos");
  revalidatePath("/destaques");
  revalidatePath("/promocoes");
  return { success: true };
}

export async function setPromotion(
  id: string,
  data: { promo_price: number | null; promo_start: string | null; promo_end: string | null; is_promo: boolean }
) {
  const supabase = createClient();
  const { error } = await supabase.from("products").update(data).eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/promocoes");
  revalidatePath("/produtos");
  return { success: true };
}
