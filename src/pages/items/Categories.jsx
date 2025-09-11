import { useEffect, useMemo, useState } from "react";
import { MdDelete } from "react-icons/md";

const colors = [
  { key: "gray", bg: "#e5e7eb", check: "#fff" },
  { key: "red", bg: "#ef4444", check: "#fff" },
  { key: "pink", bg: "#e11d48", check: "#fff" },
  { key: "orange", bg: "#f59e0b", check: "#fff" },
  { key: "yellow", bg: "#d9e33f", check: "#fff" },
  { key: "green", bg: "#4caf50", check: "#fff" },
  { key: "blue", bg: "#2196f3", check: "#fff" },
  { key: "purple", bg: "#7c3aed", check: "#fff" },
];

const storageKey = "categories";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState({
    open: false,
    mode: "add",
    id: null,
    name: "",
    color: colors[0],
    error: "",
  });

  // Load categories from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    setCategories(saved);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(categories));
  }, [categories]);

  const rows = useMemo(() => categories, [categories]);

  const openAdd = () =>
    setModal({ open: true, mode: "add", id: null, name: "", color: colors[0], error: "" });

  const openEdit = (cat) =>
    setModal({
      open: true,
      mode: "edit",
      id: cat.id,
      name: cat.name,
      color: colors.find((c) => c.bg === cat.color) || colors[0],
      error: "",
    });

  const close = () => setModal((m) => ({ ...m, open: false, error: "" }));

  const save = () => {
    if (!modal.name.trim()) {
      setModal((m) => ({ ...m, error: "This field cannot be blank" }));
      return;
    }
    if (modal.mode === "add") {
      setCategories((prev) => [
        ...prev,
        { id: Date.now(), name: modal.name.trim(), color: modal.color.bg, items: 0 },
      ]);
    } else {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === modal.id ? { ...c, name: modal.name.trim(), color: modal.color.bg } : c
        )
      );
    }
    close();
  };

  const remove = () => {
    if (modal.mode !== "edit") return;
    if (!window.confirm("Delete this category?")) return;
    setCategories((prev) => prev.filter((c) => c.id !== modal.id));
    close();
  };

  return (
    <>
      <h1 className="text-xl font-semibold mb-4">Categories</h1>

      {rows.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-10 flex flex-col items-center text-center">
          <div className="w-44 h-44 rounded-full bg-gray-100 flex items-center justify-center mb-6">
            <svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.6">
              <rect x="7" y="7" width="8" height="8" rx="2" />
              <rect x="10" y="4" width="8" height="8" rx="2" />
            </svg>
          </div>
          <div className="text-3xl text-gray-600 font-medium">Categories</div>
          <p className="mt-3 text-gray-500">
            Categories help you organize items.{" "}
            <span className="text-green-300 cursor-pointer">Learn more</span>
          </p>
          <button
            onClick={openAdd}
            className="mt-6 px-6 py-3 rounded bg-green-300 hover:bg-green-400 text-white font-semibold shadow"
          >
            + ADD CATEGORY
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={openAdd}
              className="px-4 py-2 rounded bg-green-300 hover:bg-green-400 text-white font-semibold shadow"
            >
              + ADD CATEGORY
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-600">
                  <th className="py-2 w-12">
                    <input type="checkbox" className="h-4 w-4" />
                  </th>
                  <th className="py-2">Name</th>
                  <th className="py-2 w-40"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr
                    key={c.id}
                    className="border-t cursor-pointer hover:bg-gray-50"
                    onClick={() => openEdit(c)}
                  >
                    <td className="py-3">
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-4">
                        <span
                          className="inline-block w-12 h-12 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        <div>
                          <div className="text-gray-800">{c.name}</div>
                          <div className="text-sm text-gray-500">{c.items} items</div>
                        </div>
                      </div>
                    </td>
                    <td />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal.open && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={close}
        >
          <div
            className="bg-white rounded-lg shadow-2xl w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <input
                autoFocus
                type="text"
                placeholder="Name"
                value={modal.name}
                onChange={(e) => setModal((m) => ({ ...m, name: e.target.value, error: "" }))}
                onKeyDown={(e) => e.key === "Enter" && save()}
                className={`w-full border-0 border-b-2 text-2xl py-2 focus:outline-none ${
                  modal.error
                    ? "border-red-500"
                    : "border-gray-300 focus:border-green-500"
                }`}
              />
              {modal.error && <p className="text-red-600 mt-2">{modal.error}</p>}

              <div className="mt-8 grid grid-cols-8 gap-4">
                {colors.map((c) => (
                  <button
                    key={c.key}
                    onClick={() => setModal((m) => ({ ...m, color: c }))}
                    className="relative h-20 rounded"
                    style={{ backgroundColor: c.bg }}
                  >
                    {c.key === modal.color.key && (
                      <svg
                        viewBox="0 0 24 24"
                        className="absolute inset-0 m-auto w-8 h-8"
                        style={{ color: c.check }}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t px-6 py-4 flex items-center justify-between">
              {modal.mode === "edit" ? (
                <button className="font-semibold" onClick={remove}>
                  <MdDelete />
                </button>
              ) : (
                <span />
              )}

              <div className="flex gap-8">
                <button className="text-gray-700 tracking-wide" onClick={close}>
                  CANCEL
                </button>
                <button className="font-semibold tracking-wide" onClick={save}>
                  SAVE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
