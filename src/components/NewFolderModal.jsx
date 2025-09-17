import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function NewFolderModal({
  open,
  defaultName = "Untitled folder",
  onCreate,
  onClose,
}) {
  const [name, setName] = useState(defaultName);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    setName(defaultName);

    const id = setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);

    const onKey = (e) => e.key === "Escape" && onClose?.();
    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onClose?.();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);

    return () => {
      clearTimeout(id);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, defaultName, onClose]);

  if (!open) return null;

  const submit = () => {
    onCreate?.(name.trim() || defaultName);
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 shadow-2xl
                   border border-black/10 dark:border-white/10 overflow-hidden animate-fadeIn"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/10 dark:border-white/10">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100">
            Create New Folder
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-lg transition"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-6">
          <label
            htmlFor="folder-name"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            Folder name
          </label>
          <input
            id="folder-name"
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="w-full rounded-lg px-4 py-2 border border-black/20 dark:border-white/20
                       bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100
                       outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200/60 transition"
            placeholder={defaultName}
            autoComplete="off"
          />
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-5 py-4 border-t border-black/10 dark:border-white/10">
          <button
            className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-zinc-800 
                       text-gray-700 dark:text-gray-200
                       hover:bg-gray-200 dark:hover:bg-zinc-700 transition"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold 
                       hover:bg-blue-700 transition"
            onClick={submit}
          >
            Create
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
