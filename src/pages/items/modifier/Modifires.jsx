import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { useModifiers } from "./ModifierContext";

export default function Modifires() {
  const { modifiers } = useModifiers();
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Initialize/normalize URL only after first paint
  useEffect(() => {
    // 1) normalize old path casing if someone hits /items/Modifires
    if (pathname === "/items/Modifires") {
      navigate("/items/modifiers" + (sp.toString() ? `?${sp.toString()}` : ""), { replace: true });
      return;
    }

    // 2) ensure page/limit exist in query
    const hasPage = sp.has("page");
    const hasLimit = sp.has("limit");
    if (!hasPage || !hasLimit) {
      const next = new URLSearchParams(sp);
      if (!hasPage) next.set("page", "1");
      if (!hasLimit) next.set("limit", "10");
      setSp(next, { replace: true });
    }
  }, [pathname, sp, setSp, navigate]);

  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.max(1, Number(sp.get("limit") || 10));

  const total = modifiers.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const sliced = modifiers.slice(start, start + limit);

  const go = (next) => {
    const qs = new URLSearchParams(sp);
    qs.set("page", String(next));
    qs.set("limit", String(limit));
    setSp(qs, { replace: true });
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg border shadow">
        <div className="flex items-center justify-between px-6 py-4">
          <h2 className="text-lg font-semibold">Modifiers</h2>
          <Link to="new">
            <button className="px-4 py-2 rounded bg-green-600 text-white shadow hover:bg-green-700">
              + ADD MODIFIER
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-[48px_1fr_64px] px-6 py-3 text-sm text-gray-500 border-t">
          <div className="flex items-center">
            <input type="checkbox" className="h-4 w-4" />
          </div>
          <div>Modifier</div>
          <div className="text-right" />
        </div>

        {sliced.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            Create sets of options that can be applied to items.{" "}
            <Link to="new" className="text-green-600 hover:underline">Add modifier</Link>
          </div>
        ) : (
          sliced.map((m) => (
            <div
              key={m.id}
              className="grid grid-cols-[48px_1fr_64px] items-center px-6 py-4 border-t hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <input type="checkbox" className="h-4 w-4" />
                <div className="h-9 w-9 rounded-full bg-green-200 text-green-700 flex items-center justify-center text-sm">✓</div>
              </div>
              <div className="min-w-0">
                <Link to={`${m.id}`} className="block font-medium text-gray-900 hover:text-green-700 truncate">
                  {m.name}
                </Link>
                <div className="text-sm text-gray-500 truncate">
                  {m.options?.map((o) => o.name).filter(Boolean).join(", ") || "—"}
                </div>
              </div>
              <div className="text-right text-gray-400">≡</div>
            </div>
          ))
        )}

        <div className="flex items-center justify-between px-6 py-3 border-t text-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={() => page > 1 && go(page - 1)}
              className={`h-9 w-10 rounded border bg-white shadow-sm ${page > 1 ? "hover:bg-gray-50" : "opacity-50 cursor-not-allowed"}`}
            >
              ‹
            </button>
            <button
              onClick={() => page < totalPages && go(page + 1)}
              className={`h-9 w-10 rounded border bg-white shadow-sm ${page < totalPages ? "hover:bg-gray-50" : "opacity-50 cursor-not-allowed"}`}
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
                go(v);
              }}
              className="h-9 w-16 rounded border px-2 text-center"
            />
            <span className="ml-2">of {totalPages}</span>
          </div>

          <div className="text-gray-500">{total} total • {limit} per page</div>
        </div>
      </div>
    </div>
  );
}
