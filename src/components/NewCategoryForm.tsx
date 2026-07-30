"use client";

import { useRef, useState, useTransition } from "react";
import { createCategory } from "@/lib/actions/categories";

export default function NewCategoryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await createCategory(fd);
      if (result?.error) {
        setError(result.error);
      } else {
        formRef.current?.reset();
      }
    });
  }

  return (
    <div>
      <form ref={formRef} onSubmit={handleSubmit} className="flex gap-3">
        <input
          name="name"
          required
          placeholder="Nome da categoria"
          className="input"
        />
        <button type="submit" disabled={isPending} className="btn-primary whitespace-nowrap">
          + Adicionar
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
