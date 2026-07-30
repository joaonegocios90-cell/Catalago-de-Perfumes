"use client";

import { useTransition } from "react";
import { toggleProductFlag } from "@/lib/actions/products";

export default function FeaturedToggleButton({
  productId,
  isFeatured,
}: {
  productId: string;
  isFeatured: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await toggleProductFlag(productId, "is_featured", !isFeatured);
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={isFeatured ? "btn-primary" : "btn-secondary"}
    >
      {isFeatured ? "⭐ Em Destaque" : "☆ Colocar em Destaque"}
    </button>
  );
}
