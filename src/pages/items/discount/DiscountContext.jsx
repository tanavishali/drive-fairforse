import { createContext, useContext, useMemo, useState, useEffect } from "react";

const DiscountCtx = createContext(null);

export function DiscountProvider({ children }) {
  const [discounts, setDiscounts] = useState(() => {
    // load from localStorage at startup
    const saved = localStorage.getItem("discounts");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    // save every time discounts change
    localStorage.setItem("discounts", JSON.stringify(discounts));
  }, [discounts]);

  const addDiscount = (payload) => {
    const id = String(Date.now()); // simple id
    setDiscounts((prev) => [...prev, { id, ...payload }]);
    return id;
  };

  const updateDiscount = (id, patch) =>
    setDiscounts((prev) => prev.map(d => d.id === id ? { ...d, ...patch } : d));

  const deleteDiscount = (id) =>
    setDiscounts((prev) => prev.filter(d => d.id !== id));

  const value = useMemo(
    () => ({ discounts, addDiscount, updateDiscount, deleteDiscount }),
    [discounts]
  );

  return <DiscountCtx.Provider value={value}>{children}</DiscountCtx.Provider>;
}

export const useDiscounts = () => {
  const ctx = useContext(DiscountCtx);
  if (!ctx) throw new Error("useDiscounts must be used inside <DiscountProvider>");
  return ctx;
};
