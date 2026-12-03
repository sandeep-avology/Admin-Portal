"use client";

import type { FormEvent } from "react";
import type {
  DummyProduct,
  ProductInput,
} from "../interfaces/dummyjson.interface";

type ProductFormProps = {
  initialProduct?: DummyProduct;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (input: ProductInput) => Promise<void>;
};

export default function ProductForm({
  initialProduct,
  saving,
  onCancel,
  onSubmit,
}: ProductFormProps) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await onSubmit({
      title: String(formData.get("title") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      category: String(formData.get("category") ?? "").trim(),
      price: Number(formData.get("price")),
      stock: Number(formData.get("stock")),
    });
  }

  return (
    <form
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      onSubmit={handleSubmit}
    >
      <h3 className="text-lg font-semibold">
        {initialProduct ? "Edit product" : "Add product"}
      </h3>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">Product name</span>
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
          defaultValue={initialProduct?.title ?? ""}
          minLength={2}
          name="title"
          required
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">Description</span>
        <textarea
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
          defaultValue={initialProduct?.description ?? ""}
          name="description"
          required
          rows={3}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Category</span>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
            defaultValue={initialProduct?.category ?? ""}
            name="category"
            required
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Price</span>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
            defaultValue={initialProduct?.price ?? ""}
            min="0"
            name="price"
            required
            step="0.01"
            type="number"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Stock</span>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
            defaultValue={initialProduct?.stock ?? ""}
            min="0"
            name="stock"
            required
            step="1"
            type="number"
          />
        </label>
      </div>

      <div className="flex gap-3">
        <button
          className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
          disabled={saving}
          type="submit"
        >
          {saving
            ? "Saving..."
            : initialProduct
              ? "Save changes"
              : "Create product"}
        </button>
        <button
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          disabled={saving}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
