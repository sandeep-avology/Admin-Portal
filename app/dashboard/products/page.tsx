"use client";

import ApiState from "../../components/ApiState";
import ProductForm from "../../components/ProductForm";
import type {
  DummyProduct,
  ProductInput,
} from "../../interfaces/dummyjson.interface";
import { useDummyData } from "../../hooks/useDummyData";
import {
  addDummyProduct,
  deleteDummyProduct,
  getProducts,
  updateDummyProduct,
} from "../../services/dummyjson.service";
import { useState } from "react";

export default function ProductsPage() {
  const { data, error, loading } = useDummyData(getProducts);
  const [productsOverride, setProductsOverride] = useState<DummyProduct[] | null>(
    null,
  );
  const [editingProduct, setEditingProduct] = useState<DummyProduct | null>(null);
  const [temporaryProductIds, setTemporaryProductIds] = useState<Set<number>>(
    () => new Set(),
  );
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState<number | null>(null);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [operationMessage, setOperationMessage] = useState<string | null>(null);
  const products = productsOverride ?? data?.products ?? [];

  function openCreateForm() {
    setEditingProduct(null);
    setOperationError(null);
    setOperationMessage(null);
    setShowForm(true);
  }

  function openEditForm(product: DummyProduct) {
    setEditingProduct(product);
    setOperationError(null);
    setOperationMessage(null);
    setShowForm(true);
  }

  async function saveProduct(input: ProductInput) {
    setSaving(true);
    setOperationError(null);
    setOperationMessage(null);

    try {
      if (editingProduct) {
        if (!temporaryProductIds.has(editingProduct.id)) {
          await updateDummyProduct(editingProduct.id, input);
        }
        setProductsOverride(
          products.map((product) =>
            product.id === editingProduct.id
              ? { ...product, ...input }
              : product,
          ),
        );
        setOperationMessage("Product updated.");
      } else {
        const apiId = await addDummyProduct(input);
        const id = products.some((product) => product.id === apiId)
          ? Math.max(
              data?.total ?? 0,
              apiId,
              ...products.map((product) => product.id),
            ) + 1
          : apiId;
        const newProduct: DummyProduct = {
          ...input,
          id,
          rating: 0,
          thumbnail: "",
        };
        setTemporaryProductIds((ids) => new Set(ids).add(id));
        setProductsOverride([...products, newProduct]);
        setOperationMessage("Product created.");
      }

      setShowForm(false);
      setEditingProduct(null);
    } catch (saveError) {
      setOperationError(
        saveError instanceof Error ? saveError.message : "Unable to save product.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct(product: DummyProduct) {
    if (!window.confirm(`Delete "${product.title}"?`)) {
      return;
    }

    setOperationError(null);
    setOperationMessage(null);
    setDeletingProductId(product.id);
    try {
      if (!temporaryProductIds.has(product.id)) {
        await deleteDummyProduct(product.id);
      }
      setTemporaryProductIds((ids) => {
        const nextIds = new Set(ids);
        nextIds.delete(product.id);
        return nextIds;
      });
      setProductsOverride(
        products.filter((currentProduct) => currentProduct.id !== product.id),
      );
      setOperationMessage("Product deleted.");
    } catch (deleteError) {
      setOperationError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete product.",
      );
    } finally {
      setDeletingProductId(null);
    }
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Products</h2>
          <p className="mt-1 text-sm text-slate-500">Manage your product catalog and stock.</p>
        </div>
        <button
          className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50"
          disabled={!data || loading || saving || deletingProductId !== null}
          onClick={openCreateForm}
          type="button"
        >
          Add product
        </button>
      </header>

      <p className="text-sm text-slate-500">
        Demo API mutations are temporary; refreshing reloads the original DummyJSON data.
      </p>

      <ApiState error={error} loading={loading} />

      {operationError && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
          {operationError}
        </p>
      )}
      {operationMessage && (
        <p className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-700" role="status">
          {operationMessage}
        </p>
      )}

      {showForm && (
        <ProductForm
          key={editingProduct?.id ?? "new-product"}
          initialProduct={editingProduct ?? undefined}
          onCancel={() => {
            setShowForm(false);
            setEditingProduct(null);
          }}
          onSubmit={saveProduct}
          saving={saving}
        />
      )}

      {data && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Rating</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr className="border-t border-slate-100 transition-colors hover:bg-slate-50/70" key={product.id}>
                  <td className="p-3 font-medium text-slate-900">{product.title}</td>
                  <td className="p-3 capitalize text-slate-600">{product.category}</td>
                  <td className="p-3">${product.price.toFixed(2)}</td>
                  <td className="p-3">{product.rating.toFixed(1)}</td>
                  <td className="p-3">{product.stock}</td>
                  <td className="space-x-3 whitespace-nowrap p-3">
                    <button
                      className="font-medium text-teal-700 hover:text-teal-900 hover:underline disabled:opacity-50"
                      disabled={saving || deletingProductId !== null}
                      onClick={() => openEditForm(product)}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      className="font-medium text-red-700 hover:text-red-900 hover:underline disabled:opacity-50"
                      disabled={saving || deletingProductId !== null}
                      onClick={() => void removeProduct(product)}
                      type="button"
                    >
                      {deletingProductId === product.id ? "Deleting..." : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td className="p-4 text-gray-600" colSpan={6}>
                    No products are available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
