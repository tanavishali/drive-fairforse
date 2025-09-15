import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useItemsCtx } from "./ItemContext";
import { useCategoriesCtx } from "../categories/CategoryContext";

export default function AddItem() {
  const navigate = useNavigate();
  const { addItem } = useItemsCtx();
  const { categories } = useCategoriesCtx();


  // Build options: add a "No category" sentinel
  const catOptions = useMemo(
    () => [{ id: "", name: "No category" }, ...categories],
    [categories]
    
  );
  
  
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(""); // keep id only
  const [available, setAvailable] = useState(true);
  const [soldBy, setSoldBy] = useState("each"); // 'each' | 'weight'
  const [priceType, setPriceType] = useState("fixed"); // 'fixed' | 'variable'
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [sku, setSku] = useState("10000");
  const [barcode, setBarcode] = useState("");
  const [description, setDescription] = useState("");
// calculate the margin
// --- helpers ---
function formatRs(n) {
  if (n == null || n === "") return "—";
  const num = Number(n);
  if (!isFinite(num)) return "—";
  return `Rs${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Margin % = ((Selling Price – Cost Price) / Selling Price) * 100
function marginPercent(sellingPrice, costPrice) {
  const sp = Number(sellingPrice);
  const cp = Number(costPrice);
  if (!isFinite(sp) || sp <= 0) return null; // can't compute
  return ((sp - cp) / sp) * 100;
}

// Auto-select first category if any exist
useEffect(() => {
  if (categories.length && !categoryId) {
    setCategoryId(categories[0].id);
  }
}, [categories, categoryId]);
console.log(categories);

  const save = (e) => {
    e.preventDefault();
    const catName =
      catOptions.find((c) => c.id === categoryId)?.name || "No category";

    addItem({
      name: name.trim(),
      category: catName,              // keep your existing schema (string)
      categoryId: categoryId || null, // optional future use
      available,
      soldBy,
      priceType,
      price: price ? Number(price) : null,
      cost: cost ? Number(cost) : 0,
      sku: sku.trim(),
      barcode: barcode.trim(),
      description: description.trim(),
    });

    navigate("/items/list");
  };
// console.log(save);

  return (
    <div className="p-6">
      <div className="mx-auto max-w-4xl bg-white rounded-xl border shadow p-6">
        <h2 className="text-2xl font-semibold mb-6">Create item</h2>

        <form onSubmit={save} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded border px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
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

          <div>
            <label className="block text-sm text-gray-600 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded border px-3 py-2"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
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
                    checked={soldBy === "each"}
                    onChange={() => setSoldBy("each")}
                  />
                  Each
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    checked={soldBy === "weight"}
                    onChange={() => setSoldBy("weight")}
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
                    checked={priceType === "fixed"}
                    onChange={() => setPriceType("fixed")}
                  />
                  Fixed
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    checked={priceType === "variable"}
                    onChange={() => setPriceType("variable")}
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
                disabled={priceType === "variable"}
                placeholder={priceType === "variable" ? "Variable" : "Rs0.00"}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded border px-3 py-2 disabled:bg-gray-100"
              />
              <p className="text-xs text-gray-500 mt-1">
                To indicate the price upon sale, leave the field blank
              </p>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Cost</label>
              <input
                type="number"
                step="0.01"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full rounded border px-3 py-2"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">SKU</label>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full rounded border px-3 py-2"
              />
              <p className="text-xs text-gray-500 mt-1">
                Unique identifier assigned to an item
              </p>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Barcode</label>
              <input
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="w-full rounded border px-3 py-2"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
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
        </form>
      </div>
    </div>
  );
}
