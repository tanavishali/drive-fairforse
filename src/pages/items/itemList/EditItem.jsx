// src/pages/items/itemList/EditItem.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useItemsCtx } from "./ItemContext";
import { useCategoriesCtx } from "../categories/CategoryContext";

export default function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, updateItem, deleteItem } = useItemsCtx();
  const { categories } = useCategoriesCtx();

  const current = useMemo(() => items.find((i) => i.id === id), [items, id]);

  if (!current) {
    return (
      <div className="p-6">
        <div className="mx-auto max-w-lg bg-white rounded-xl border shadow p-6 text-center">
          <p className="text-gray-700">Item not found.</p>
          <button
            onClick={() => navigate("/items/list")}
            className="mt-3 px-4 py-2 rounded border bg-white shadow-sm hover:bg-gray-50"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  // Build category options once per categories change
  const catOptions = useMemo(
    () => [{ id: "", name: "No category" }, ...categories],
    [categories]
  );

  // Initialize form state from current item
  const [form, setForm] = useState(() => ({
    ...current,
    // prefer stored id if present, otherwise try to match by name
    categoryId:
      current.categoryId ??
      (categories.find((c) => c.name === current.category)?.id || ""),
  }));

  // If there is no categoryId yet and categories exist, default to the first one
  useEffect(() => {
    if (!form.categoryId && categories.length) {
      setForm((p) => ({ ...p, categoryId: categories[0].id }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories]);

  const change = (patch) => setForm((p) => ({ ...p, ...patch }));

  const save = (e) => {
    e.preventDefault();

    // Resolve selected category id -> name
    const selectedName =
      catOptions.find((c) => c.id === form.categoryId)?.name || "No category";

    updateItem(id, {
      ...form,
      name: String(form.name || "").trim(),
      // keep both string name (for existing lists) and id (for future joins)
      category: selectedName,
      categoryId: form.categoryId || null,
      // normalize numbers
      price:
        form.priceType === "variable"
          ? null
          : form.price === "" || form.price == null
          ? null
          : Number(form.price),
      cost: form.cost == null || form.cost === "" ? 0 : Number(form.cost),
    });

    navigate("/items/list");
  };

  const remove = () => {
    deleteItem(id);
    navigate("/items/list");
  };

  return (
    <div className="p-6">
      <div className="mx-auto max-w-4xl bg-white rounded-xl border shadow p-6">
        <h2 className="text-2xl font-semibold mb-6">Edit item</h2>

        <form onSubmit={save} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Name</label>
              <input
                value={form.name || ""}
                onChange={(e) => change({ name: e.target.value })}
                required
                className="w-full rounded border px-3 py-2"
              />
            </div>

            {/* Category SELECT (from context) */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">Category</label>
              <select
                value={form.categoryId || ""}
                onChange={(e) => change({ categoryId: e.target.value })}
                className="w-full rounded border px-3 py-2 bg-white"
              >
                {catOptions.map((c) => (
                  <option key={c.id || "none"} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={!!form.available}
              onChange={(e) => change({ available: e.target.checked })}
              className="h-4 w-4"
            />
            <span>The item is available for sale</span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <span className="block text-sm text-gray-600 mb-1">Sold by</span>
              <div className="flex items-center gap-6">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    checked={form.soldBy === "each"}
                    onChange={() => change({ soldBy: "each" })}
                  />
                  Each
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    checked={form.soldBy === "weight"}
                    onChange={() => change({ soldBy: "weight" })}
                  />
                  Weight/Volume
                </label>
              </div>
            </div>

            <div>
              <span className="block text-sm text-gray-600 mb-1">Price type</span>
              <div className="flex items-center gap-6">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    checked={form.priceType === "fixed"}
                    onChange={() => change({ priceType: "fixed" })}
                  />
                  Fixed
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    checked={form.priceType === "variable"}
                    onChange={() => change({ priceType: "variable" })}
                  />
                  Variable
                </label>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Price</label>
              <input
                type="number"
                step="0.01"
                disabled={form.priceType === "variable"}
                value={form.price ?? ""}
                onChange={(e) => change({ price: e.target.value })}
                className="w-full rounded border px-3 py-2 disabled:bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Cost</label>
              <input
                type="number"
                step="0.01"
                value={form.cost ?? 0}
                onChange={(e) => change({ cost: e.target.value })}
                className="w-full rounded border px-3 py-2"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">SKU</label>
              <input
                value={form.sku || ""}
                onChange={(e) => change({ sku: e.target.value })}
                className="w-full rounded border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Barcode</label>
              <input
                value={form.barcode || ""}
                onChange={(e) => change({ barcode: e.target.value })}
                className="w-full rounded border px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description || ""}
              onChange={(e) => change({ description: e.target.value })}
              className="w-full rounded border px-3 py-2"
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={remove}
              className="px-4 py-2 rounded border bg-white shadow-sm text-red-600 hover:bg-gray-50"
            >
              DELETE
            </button>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/items/list")}
                className="px-4 py-2 rounded border bg-white shadow-sm hover:bg-gray-50"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded bg-green-600 text-white shadow hover:bg-green-700"
              >
                SAVE
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
