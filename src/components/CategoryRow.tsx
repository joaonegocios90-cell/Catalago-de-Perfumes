"use client";

import { useState, useTransition } from "react";
import { updateCategory, deleteCategory } from "@/lib/actions/categories";
import type { Category } from "@/types/database";

export default function CategoryRow({ category }: { category: Category }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    const fd = new FormData();
    fd.set("name", name);
    startTransition(async () => {
      await updateCategory(category.id, fd);
      setEditing(false);
    });
  }

  function handleDelete() {
    if (!confirm(`Excluir a categoria "${category.name}"?`)) return;
    startTransition(async () => {
      await deleteCategory(category.id);
    });
  }

  return (
    <tr className="border-b border-gray-100">
      <td className="px-4 py-3">
        {editing ? (
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        ) : (
          <span className="font-medium text-gray-900">{category.name}</span>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-gray-500">{category.slug}</td>
      <td className="px-4 py-3 text-right">
        {editing ? (
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setEditing(false)}>
              Cancelar
            </button>
            <button className="btn-primary" disabled={isPending} onClick={handleSave}>
              Salvar
            </button>
          </div>
        ) : (
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setEditing(true)}>
              Editar
            </button>
            <button className="btn-danger" disabled={isPending} onClick={handleDelete}>
              Excluir
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}
