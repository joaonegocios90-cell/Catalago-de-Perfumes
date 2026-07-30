"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createProduct, updateProduct, type ProductInput } from "@/lib/actions/products";
import type { Category, Product } from "@/types/database";

type ImageItem = { url: string; is_main: boolean; isNew?: boolean };

export default function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const router = useRouter();
  const supabase = createClient();
  const isEditing = Boolean(product);

  const [images, setImages] = useState<ImageItem[]>(
    (product?.product_images ?? [])
      .sort((a, b) => a.position - b.position)
      .map((i) => ({ url: i.url, is_main: i.is_main }))
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    const newImages: ImageItem[] = [];
    for (const file of Array.from(files)) {
      const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("perfumes")
        .upload(path, file);

      if (uploadError) {
        setError(`Falha ao enviar ${file.name}: ${uploadError.message}`);
        continue;
      }

      const { data } = supabase.storage.from("perfumes").getPublicUrl(path);
      newImages.push({ url: data.publicUrl, is_main: false });
    }

    setImages((prev) => {
      const combined = [...prev, ...newImages];
      if (combined.length > 0 && !combined.some((i) => i.is_main)) {
        combined[0].is_main = true;
      }
      return combined;
    });
    setUploading(false);
    e.target.value = "";
  }

  function setMainImage(index: number) {
    setImages((prev) => prev.map((img, i) => ({ ...img, is_main: i === index })));
  }

  function removeImage(index: number) {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length > 0 && !next.some((i) => i.is_main)) next[0].is_main = true;
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const bool = (name: string) => fd.get(name) === "on";
    const num = (name: string) => {
      const v = fd.get(name);
      return v === null || v === "" ? null : Number(v);
    };
    const str = (name: string) => {
      const v = fd.get(name);
      return v === null || v === "" ? null : String(v);
    };

    const input: ProductInput = {
      name: String(fd.get("name") || ""),
      brand: String(fd.get("brand") || ""),
      category_id: str("category_id"),
      volume_ml: num("volume_ml"),
      sku: str("sku"),
      barcode: str("barcode"),

      purchase_price: num("purchase_price"),
      sale_price: num("sale_price") ?? 0,
      promo_price: num("promo_price"),
      promo_start: str("promo_start"),
      promo_end: str("promo_end"),
      installments_text: str("installments_text"),

      stock_qty: num("stock_qty") ?? 0,
      stock_min: num("stock_min") ?? 0,
      available: bool("available"),

      description: str("description"),
      olfactory_family: str("olfactory_family"),
      top_notes: str("top_notes"),
      heart_notes: str("heart_notes"),
      base_notes: str("base_notes"),
      occasion: str("occasion"),
      longevity: str("longevity"),
      projection: str("projection"),

      is_original: bool("is_original"),
      is_imported: bool("is_imported"),
      is_masculine: bool("is_masculine"),
      is_feminine: bool("is_feminine"),
      is_unisex: bool("is_unisex"),
      is_launch: bool("is_launch"),
      is_promo: bool("is_promo"),
      is_bestseller: bool("is_bestseller"),
      is_featured: bool("is_featured"),

      seo_title: str("seo_title"),
      seo_description: str("seo_description"),
      seo_keywords: str("seo_keywords"),

      images: images.map((i) => ({ url: i.url, is_main: i.is_main })),
    };

    const result = isEditing
      ? await updateProduct(product!.id, input)
      : await createProduct(input);

    if (result && "error" in result) {
      setError(result.error);
      setSaving(false);
    }
    // Em caso de sucesso, a server action já faz redirect para /produtos
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Informações */}
      <section className="card space-y-4">
        <h2 className="section-title">Informações</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Nome *</label>
            <input name="name" required defaultValue={product?.name} className="input" />
          </div>
          <div>
            <label className="label">Marca *</label>
            <input name="brand" required defaultValue={product?.brand} className="input" />
          </div>
          <div>
            <label className="label">Categoria</label>
            <select name="category_id" defaultValue={product?.category_id ?? ""} className="input">
              <option value="">Selecione...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Volume (ml)</label>
            <input
              type="number"
              name="volume_ml"
              defaultValue={product?.volume_ml ?? ""}
              className="input"
              placeholder="100"
            />
          </div>
          <div>
            <label className="label">Código (SKU)</label>
            <input name="sku" defaultValue={product?.sku ?? ""} className="input" />
          </div>
          <div>
            <label className="label">Código de barras</label>
            <input name="barcode" defaultValue={product?.barcode ?? ""} className="input" />
          </div>
        </div>
      </section>

      {/* Preço */}
      <section className="card space-y-4">
        <h2 className="section-title">Preço</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Preço de compra</label>
            <input
              type="number"
              step="0.01"
              name="purchase_price"
              defaultValue={product?.purchase_price ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">Preço de venda *</label>
            <input
              type="number"
              step="0.01"
              name="sale_price"
              required
              defaultValue={product?.sale_price ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">Preço promocional</label>
            <input
              type="number"
              step="0.01"
              name="promo_price"
              defaultValue={product?.promo_price ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">Parcelamento</label>
            <input
              name="installments_text"
              defaultValue={product?.installments_text ?? ""}
              placeholder="10x de R$ 29,90 sem juros"
              className="input"
            />
          </div>
        </div>
      </section>

      {/* Estoque */}
      <section className="card space-y-4">
        <h2 className="section-title">Estoque</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="label">Quantidade</label>
            <input
              type="number"
              name="stock_qty"
              defaultValue={product?.stock_qty ?? 0}
              className="input"
            />
          </div>
          <div>
            <label className="label">Estoque mínimo</label>
            <input
              type="number"
              name="stock_min"
              defaultValue={product?.stock_min ?? 0}
              className="input"
            />
          </div>
          <div className="flex items-end gap-2 pb-2">
            <input
              type="checkbox"
              id="available"
              name="available"
              defaultChecked={product?.available ?? true}
              className="h-4 w-4"
            />
            <label htmlFor="available" className="text-sm text-gray-700">
              Disponível
            </label>
          </div>
        </div>
      </section>

      {/* Fotos */}
      <section className="card space-y-4">
        <h2 className="section-title">Fotos</h2>
        <input type="file" accept="image/*" multiple onChange={handleFileChange} />
        {uploading && <p className="text-sm text-gray-500">Enviando imagens...</p>}

        {images.length > 0 && (
          <div className="grid grid-cols-4 gap-3">
            {images.map((img, idx) => (
              <div key={img.url} className="relative rounded-md border border-gray-200 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="h-24 w-full rounded object-cover" />
                <div className="mt-2 flex items-center justify-between text-xs">
                  <label className="flex items-center gap-1">
                    <input
                      type="radio"
                      name="main_image"
                      checked={img.is_main}
                      onChange={() => setMainImage(idx)}
                    />
                    Principal
                  </label>
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="text-red-600 hover:underline"
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Descrição */}
      <section className="card space-y-4">
        <h2 className="section-title">Descrição</h2>
        <div>
          <label className="label">Descrição completa</label>
          <textarea
            name="description"
            defaultValue={product?.description ?? ""}
            rows={4}
            className="input"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Família Olfativa</label>
            <input
              name="olfactory_family"
              defaultValue={product?.olfactory_family ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">Ocasião</label>
            <input name="occasion" defaultValue={product?.occasion ?? ""} className="input" />
          </div>
          <div>
            <label className="label">Notas de saída</label>
            <input name="top_notes" defaultValue={product?.top_notes ?? ""} className="input" />
          </div>
          <div>
            <label className="label">Notas de coração</label>
            <input
              name="heart_notes"
              defaultValue={product?.heart_notes ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label">Notas de fundo</label>
            <input name="base_notes" defaultValue={product?.base_notes ?? ""} className="input" />
          </div>
          <div>
            <label className="label">Tempo de fixação</label>
            <input name="longevity" defaultValue={product?.longevity ?? ""} className="input" />
          </div>
          <div>
            <label className="label">Projeção</label>
            <input name="projection" defaultValue={product?.projection ?? ""} className="input" />
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="card space-y-3">
        <h2 className="section-title">Características</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            ["is_original", "Original"],
            ["is_imported", "Importado"],
            ["is_masculine", "Masculino"],
            ["is_feminine", "Feminino"],
            ["is_unisex", "Unissex"],
            ["is_launch", "Lançamento"],
            ["is_promo", "Promoção"],
            ["is_bestseller", "Mais Vendido"],
            ["is_featured", "Destaque"],
          ].map(([field, label]) => (
            <label key={field} className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                name={field}
                defaultChecked={Boolean(product?.[field as keyof Product])}
                className="h-4 w-4"
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      {/* SEO */}
      <section className="card space-y-4">
        <h2 className="section-title">SEO</h2>
        <div>
          <label className="label">Título</label>
          <input name="seo_title" defaultValue={product?.seo_title ?? ""} className="input" />
        </div>
        <div>
          <label className="label">Descrição</label>
          <textarea
            name="seo_description"
            defaultValue={product?.seo_description ?? ""}
            rows={2}
            className="input"
          />
        </div>
        <div>
          <label className="label">Palavras-chave</label>
          <input
            name="seo_keywords"
            defaultValue={product?.seo_keywords ?? ""}
            placeholder="separadas por vírgula"
            className="input"
          />
        </div>
      </section>

      <div className="flex justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={() => router.back()}>
          Cancelar
        </button>
        <button type="submit" disabled={saving || uploading} className="btn-primary">
          {saving ? "Salvando..." : "Salvar perfume"}
        </button>
      </div>
    </form>
  );
}
