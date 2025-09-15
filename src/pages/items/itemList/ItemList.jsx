// src/pages/items/itemList/ItemList.jsx
import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useItemsCtx } from "./ItemContext.jsx";

/* ---------- helpers ---------- */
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
function marginPercent(price, cost) {
  const sp = Number(price);
  const cp = Number(cost);
  if (!isFinite(sp) || sp <= 0) return null; // variable/blank/zero price
  return ((sp - cp) / sp) * 100;
}

export default function ItemList() {
  const { items } = useItemsCtx();
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();

  /* ---------- routing helpers ---------- */
  const goToAddItem = () => navigate("../new", { relative: "path" });
  const goToEditItem = (id) => navigate(`../${id}`, { relative: "path" });

  /* ---------- paging ---------- */
  const page = Math.max(1, Number(sp.get("page") || 1));
  const rowsPerPage = Math.max(1, Number(sp.get("rpp") || 10));

  const sorted = useMemo(() => {
    const copy = [...items];
    copy.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    return copy;
  }, [items]);

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
  const start = (page - 1) * rowsPerPage;
  const pageRows = sorted.slice(start, start + rowsPerPage);

  const setPage = (next) => {
    const qs = new URLSearchParams(sp);
    qs.set("page", String(next));
    qs.set("rpp", String(rowsPerPage));
    setSp(qs, { replace: true });
  };
  const setRpp = (rpp) => {
    const qs = new URLSearchParams(sp);
    qs.set("page", "1");
    qs.set("rpp", String(rpp));
    setSp(qs, { replace: true });
  };

  return (
    <div className="p-6">
      <div className="bg-white border rounded-xl shadow-sm">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-4">
            <button
              onClick={goToAddItem}
              className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 shadow-sm"
            >
              + ADD ITEM
            </button>

            {/* UI fillers to match original look (non-functional) */}
            <div className="hidden md:flex items-center gap-6 text-sm text-gray-700">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Category</span>
                <button className="border-b hover:text-green-600">All items</button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Stock alert</span>
                <button className="border-b hover:text-green-600">All items</button>
              </div>
            </div>
          </div>

          <div className="hidden md:block text-gray-400">⋮</div>
        </div>

        {/* Header row */}
        <div className="grid grid-cols-[56px_1fr_180px_160px_160px_140px_110px] px-6 py-3 text-sm text-gray-500">
          <div className="flex items-center">
            <input type="checkbox" className="h-4 w-4" />
          </div>
          <div>Item name</div>
          <div className="text-gray-700">Category</div>
          <div>Price</div>
          <div>Cost</div>
          <div>Margin</div>
          <div className="text-right">In stock</div>
        </div>

        {/* Rows */}
        {pageRows.length === 0 ? (
          <div className="px-6 py-14 text-center text-gray-500">
            No items yet. Click <span className="font-medium">+ ADD ITEM</span> to create one.
          </div>
        ) : (
          pageRows.map((it) => {
            const isVariable = it.priceType === "variable";
            const m = isVariable ? null : marginPercent(it.price, it.cost);
            const marginText = m == null ? "—" : `${m.toFixed(2)}%`;
            const marginClass =
              m == null ? "text-gray-500" : m >= 0 ? "text-emerald-600" : "text-red-600";

            return (
              <div
                key={it.id}
                onClick={() => goToEditItem(it.id)} // click row to open edit
                className="grid grid-cols-[56px_1fr_180px_160px_160px_140px_110px] items-center px-6 py-4 border-t hover:bg-gray-50 cursor-pointer"
                title="Click to edit item"
              >
                <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <div className="font-medium text-gray-900 truncate">{it.name || "(no name)"}</div>
                </div>

                <div className="truncate text-gray-700">{it.category || "No category"}</div>

                <div className="text-gray-900">
                  {isVariable ? "Variable" : formatRs(it.price)}
                </div>

                <div className="text-gray-900">{formatRs(it.cost)}</div>

                <div className={marginClass}>{marginText}</div>

                <div className="text-right text-gray-500">—</div>
              </div>
            );
          })
        )}

        {/* Footer / pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t text-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={() => page > 1 && setPage(page - 1)}
              className={`h-9 w-10 rounded border bg-white shadow-sm ${
                page > 1 ? "hover:bg-gray-50" : "opacity-50 cursor-not-allowed"
              }`}
              title="Previous"
            >
              ‹
            </button>
            <button
              onClick={() => page < totalPages && setPage(page + 1)}
              className={`h-9 w-10 rounded border bg-white shadow-sm ${
                page < totalPages ? "hover:bg-gray-50" : "opacity-50 cursor-not-allowed"
              }`}
              title="Next"
            >
              ›
            </button>

            <span className="ml-4">Page:</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={page}
              onChange={(e) => {
                const v = Math.min(totalPages, Math.max(1, Number(e.target.value) || 1));
                setPage(v);
              }}
              className="h-9 w-16 rounded border px-2 text-center"
            />
            <span className="ml-2">of {totalPages}</span>
          </div>

          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => setRpp(Number(e.target.value))}
              className="h-9 rounded border bg-white px-2"
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
