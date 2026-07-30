"use client";

import { useState, useTransition } from "react";
import { setPromotion } from "@/lib/actions/products";
import type { Product } from "@/types/database";

export default function PromotionRow({ product }: { product: Product }) {
  const [promoPrice, setPromoPrice] = useState(product.promo_price ?? "");
  const [start, setStart] = useState(product.promo_start ?? "");
  const [end, setEnd] = useState(product.promo_end ?? "");
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      await setPromotion(product.id, {
        promo_price: promoPrice === "" ? null : Number(promoPrice),
        promo_start: start || null,
        promo_end: end || null,
        is_promo: promoPrice !== "",
      });
    });
  }

  function handleRemove() {
    setPromoPrice("");
    setStart("");
    setEnd("");
    startTransition(async () => {
      await setPromotion(product.id, {
        promo_price: null,
        promo_start: null,
        promo_end: null,
        is_promo: false,
      });
    });
  }

  return (
    <tr className="border-b border-gray-100">
      <td className="px-4 py-3">
        <div className="font-medium text-gray-900">{product.name}</div>
        <div className="text-xs text-gray-500">{product.brand}</div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-500">
        De: R$ {Number(product.sale_price).toFixed(2)}
      </td>
      <td className="px-4 py-3">
        <input
          type="number"
          step="0.01"
          className="input"
          placeholder="Preço promocional"
          value={promoPrice}
          onChange={(e) => setPromoPrice(e.target.value)}
        />
      </td>
      <td className="px-4 py-3">
        <input
          type="date"
          className="input"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
      </td>
      <td className="px-4 py-3">
        <input
          type="date"
          className="input"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
        />
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" disabled={isPending} onClick={handleRemove}>
            Remover
          </button>
          <button className="btn-primary" disabled={isPending} onClick={handleSave}>
            Salvar
          </button>
        </div>
      </td>
    </tr>
  );
}
