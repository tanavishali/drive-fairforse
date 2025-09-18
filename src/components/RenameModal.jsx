import { useEffect, useRef, useState } from "react";

export default function RenameModal({ open, currentName, onConfirm, onClose }) {
  const [name, setName] = useState(currentName || "");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setName(currentName || "");
    const id = setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => {
      clearTimeout(id);
      document.removeEventListener("keydown", esc);
    };
  }, [open, currentName, onClose]);

  if (!open) return null;

  const submit = () => onConfirm(name.trim() || currentName);

  return (
    <>
      <div className="fixed inset-0 bg-black/40" />
      <div className="fixed inset-0 grid place-items-center p-4">
        <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 shadow-2xl p-6">
          <h2 className="text-2xl font-semibold mb-4">Rename</h2>
          <input
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="w-full border-2 border-blue-600 rounded-xl px-3 py-2 outline-none mb-6"
          />
          <div className="flex justify-end gap-6">
            <button className="text-blue-600" onClick={onClose}>
              Cancel
            </button>
            <button className="text-blue-600 font-medium" onClick={submit}>
              Save
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
