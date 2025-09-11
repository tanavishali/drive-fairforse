import { useEffect, useMemo, useState } from "react";
import { MdDelete } from "react-icons/md";

/** Same coloreslist as before */
const coloreslist = [
  { key: "gray",   bg: "#e5e7eb", check: "#ffffff" },
  { key: "red",    bg: "#ef4444", check: "#ffffff" },
  { key: "pink",   bg: "#e11d48", check: "#ffffff" },
  { key: "orange", bg: "#f59e0b", check: "#ffffff" },
  { key: "yellow", bg: "#d9e33f", check: "#ffffff" },
  { key: "green",  bg: "#4caf50", check: "#ffffff" },
  { key: "blue",   bg: "#2196f3", check: "#ffffff" },
  { key: "purple", bg: "#7c3aed", check: "#ffffff" },
];
console.log(coloreslist);

const storageKey = "categories";
// console.log(storageKey);

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState({
    open: false,
    mode: "add", // 'add' | 'edit'
    id: null,
    name: "",
    color: coloreslist[0],
    error: "",
  });
console.log( " catagory",categories);

  // for local storage 
  // Removed both useEffect blocks that read/write localStorage.

// Added a fetch useEffect to call CategoryAPI.list() and set state.

// Changed saveCategory to call create/update endpoints.

// Changed deleteCategory to call remove endpoint.
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    setCategories(saved);
    // console.log(saved);
    console.log("local storage ",saved);

    
  }, []);
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(categories));
    console.log("i am ",categories);
    
  }, [categories]);

  const rows = useMemo(() => categories, [categories]);

  /** ---------- Modal helpers ---------- */
  const openAddModal = () =>
    setModal({
      open: true,
      mode: "add",
      id: null,
      name: "",
      color: coloreslist[0],
      error: "",
    });

  const openEditModal = (cat) =>
    setModal({
      open: true,
      mode: "edit",
      id: cat.id,
      name: cat.name,
      color: coloreslist.find((p) => p.bg === cat.color) || coloreslist[0],
      error: "",
    });

  const closeModal = () =>
    setModal((m) => ({ ...m, open: false, error: "" }));

  const saveCategory = () => {
    if (!modal.name.trim()) {
      setModal((m) => ({ ...m, error: "This field cannot be blank" }));
      return;
    }
    if (modal.mode === "add") {
      setCategories((prev) => [
        ...prev,
        {
          id: Date.now(),
          name: modal.name.trim(),
          color: modal.color.bg,
          items: 0,
        },
      ]);
    } else {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === modal.id
            ? { ...c, name: modal.name.trim(), color: modal.color.bg }
            : c
        )
      );
    }
    closeModal();
  };

  const deleteCategory = () => {
    if (modal.mode !== "edit") return;
    const ok = window.confirm("Delete this category?");
    if (!ok) return;
    setCategories((prev) => prev.filter((c) => c.id !== modal.id));
    closeModal();
  };

  /** ---------- UI ---------- */
  return (
    <>
      <h1 className="text-xl font-semibold mb-4">Categories</h1>

      {rows.length === 0 ? (
        // EMPTY STATE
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
            onClick={openAddModal}
            className="mt-6 px-6 py-3 rounded bg-green-300 hover:bg-green-400 text-white font-semibold shadow"
          >
            + ADD CATEGORY
          </button>
        </div>
      ) : (
        // LIST VIEW
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={openAddModal}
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
                    onClick={() => openEditModal(c)}
                  >
                    <td className="py-3">
                      <input type="checkbox" className="h-4 w-4" onClick={(e)=>e.stopPropagation()} />
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-4">
                        <span
                          className="inline-block w-12 h-12 rounded-full"
                          style={{ backgroundColor: c.color }}
                          aria-hidden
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

          <div className="flex items-center gap-4 border-t mt-4 pt-4 text-sm text-gray-600">
            <div className="flex items-center border rounded">
              <button className="px-3 py-2">&lt;</button>
              <button className="px-3 py-2">&gt;</button>
            </div>
            <div>
              Page: <span className="px-2 py-1 border rounded">1</span> of 1
            </div>
            <div className="ml-auto">
              Rows per page:{" "}
              <select className="border rounded px-2 py-1">
                <option>10</option>
                <option>25</option>
                <option>50</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* MODAL (Add/Edit) */}
      {modal.open && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={closeModal}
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
                onChange={(e) =>
                  setModal((m) => ({ ...m, name: e.target.value, error: "" }))
                }
                onKeyDown={(e) => e.key === "Enter" && saveCategory()}
                className={`w-full border-0 border-b-2 text-2xl py-2 focus:outline-none ${
                  modal.error
                    ? "border-red-500"
                    : "border-gray-300 focus:border-green-500"
                }`}
              />
              {modal.error && (
                <p className="text-red-600 mt-2">{modal.error}</p>
              )}

              {/* Color coloreslist */}
              <div className="mt-8 grid grid-cols-8 gap-4">
                {coloreslist.map((p) => {
                  const active = p.key === modal.color.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setModal((m) => ({ ...m, color: p }))}
                      className="relative h-20 rounded"
                      style={{ backgroundColor: p.bg }}
                      aria-label={`Choose ${p.key}`}
                    >
                      {active && (
                        <svg
                          viewBox="0 0 24 24"
                          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8"
                          style={{ color: p.check }}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        >
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t px-6 py-4 flex items-center justify-between">
              {modal.mode === "edit" ? (
                <button
                  className=" font-semibold"
                  onClick={deleteCategory}
                >
                  {/* delete icon */}
                  <MdDelete />

                </button>
              ) : (
                <span />
              )}

              <div className="flex gap-8">
                <button className="text-gray-700 tracking-wide" onClick={closeModal}>
                  CANCEL
                </button>
                <button
                  className=" font-semibold tracking-wide"
                  onClick={saveCategory}
                >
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
