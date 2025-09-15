// ModifierContext.jsx
import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { nanoid } from "nanoid";

const LOCAL_STORAGE_KEY = "modifiers_data_v1";
const ModifierContext = createContext(null);

export function ModifierProvider({ children }) {
  const [modifierList, setModifierList] = useState(() => {
    try {
      const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      return savedData ? JSON.parse(savedData) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(modifierList));
    } catch {}
  }, [modifierList]);

  // canonical names
  const createModifier = (newModifier) => {
    const id = nanoid();
    setModifierList((prev) => [...prev, { id, ...newModifier }]);
    return id;
  };
  const editModifier = (id, updatedFields) => {
    setModifierList((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updatedFields } : m))
    );
  };
  const removeModifier = (id) => {
    setModifierList((prev) => prev.filter((m) => m.id !== id));
  };

  // add aliases for old callers
  const addModifier = createModifier;
  const updateModifier = editModifier;
  const deleteModifier = removeModifier;

  const contextValue = useMemo(
    () => ({
      modifiers: modifierList,
      // new names
      createModifier,
      editModifier,
      removeModifier,
      // old aliases (backward compatible)
      addModifier,
      updateModifier,
      deleteModifier,
    }),
    [modifierList]
  );

  return (
    <ModifierContext.Provider value={contextValue}>
      {children}
    </ModifierContext.Provider>
  );
}

export const useModifiers = () => {
  const context = useContext(ModifierContext);
  if (!context) {
    throw new Error("useModifiers must be used inside <ModifierProvider>");
  }
  return context;
};
