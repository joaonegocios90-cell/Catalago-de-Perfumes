"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteProduct } from "@/lib/actions/products";
import type { Product } from "@/types/database";

export default function ProductRow({ product }: { product: Product }) {
  const [isPending, startTransition] = useTransition();
  const mainImage =
    product.product_images?.find((i) => i.is_main)?.url ??
    product.product_images?.[0]?.url;

  function handleDelete() {
    if (!confirm(`Deseja realmente excluir "${product.name}"?`)) return;
    startTransition(async () => {
      await deleteProduct(product.id);
    });
  }

  const lowStock = product.stock_qty <= product.stock_min;

  return (
    <tr className="border-b border-gray-100">
      <td className="px-4 py-3">
        {mainImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mainImage} alt={product.name} className="h-12 w-12 rounded object-cover" />
        ) : (
          <div className="h-12 w-12 rounded bg-gray-100" />
        )}
      </td>
      <td className="px-4 py-3">
        <div className="font-medium text-gray-900">{product.name}</div>
        <div className="text-xs text-gray-500">{product.categories?.name}</div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">{product.brand}</td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {product.promo_price ? (
          <>
            <span className="text-gray-400 line-through">
              R$ {Number(product.sale_price).toFixed(2)}
            </span>{" "}
            <span className="font-semibold text-brand-700">
              R$ {Number(product.promo_price).toFixed(2)}
            </span>
          </>
        ) : (
          <span>R$ {Number(product.sale_price).toFixed(2)}</span>
        )}
      </td>
      <td className={`px-4 py-3 text-sm ${lowStock ? "font-semibold text-red-600" : "text-gray-700"}`}>
        {product.stock_qty}
      </td>
      <td className="px-4 py-3">
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${
            product.available
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {product.available ? "Disponível" : "Indisponível"}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex justify-end gap-2">
          <Link href={`/produtos/${product.id}`} className="btn-secondary">
            Editar
          </Link>
          <button className="btn-danger" disabled={isPending} onClick={handleDelete}>
            Excluir
          </button>
        </div>
      </td>
    </tr>
  );
}
