import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { nanoid } from "nanoid";

const LS_KEY = "items_data_v1";
const Ctx = createContext(null);

export function ItemProvider({ children }) {
  // Load once from localStorage
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Persist on change
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const addItem = (payload) => {
    const id = nanoid();
    setItems((p) => [...p, { id, createdAt: Date.now(), ...payload }]);
    return id;
  };

  const updateItem = (id, patch) => {
    setItems((p) => p.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const deleteItem = (id) => {
    setItems((p) => p.filter((it) => it.id !== id));
  };

  const value = useMemo(
    () => ({ items, addItem, updateItem, deleteItem }),
    [items]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useItemsCtx = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useItemsCtx must be used inside <ItemProvider>");
  return ctx;
};
