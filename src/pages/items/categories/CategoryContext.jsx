// src/pages/items/categories/CategoryContext.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { nanoid } from "nanoid";

const LS_KEY = "categories_data_v1";
const CategoriesCtx = createContext(null);

export function CategoryProvider({ children }) {
  // Load once from localStorage
  const [categories, setCategories] = useState(() => {
    try {
      // primary key
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);

      // migrate from old key "categories" if it exists (legacy)
      const legacy = localStorage.getItem("categories");
      if (legacy) {
        const parsed = JSON.parse(legacy);
        const normalized = parsed.map((c) => {
          // avoid mixing ?? and || without parens
          const baseName = (String(((c.name ?? c.title) ?? "")).trim()) || "Untitled";
          return {
            id: c.id ?? nanoid(),
            name: baseName,
            color: c.color,
            items: c.items ?? 0,
          };
        });
        localStorage.setItem(LS_KEY, JSON.stringify(normalized));
        return normalized;
      }
    } catch {}
    return [];
  });

  // Persist on change
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(categories));
    } catch {}
  }, [categories]);

  const addCategory = (name, extra = {}) => {
    const id = nanoid();
    setCategories((prev) => [
      ...prev,
      { id, name: String(name).trim(), items: 0, ...extra },
    ]);
    return id;
  };

  const updateCategory = (id, patch) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const value = useMemo(
    () => ({ categories, addCategory, updateCategory, deleteCategory }),
    [categories]
  );

  return (
    <CategoriesCtx.Provider value={value}>{children}</CategoriesCtx.Provider>
  );
}

export const useCategoriesCtx = () => {
  const ctx = useContext(CategoriesCtx);
  if (!ctx) throw new Error("useCategoriesCtx must be used inside <CategoryProvider>");
  return ctx;
};
