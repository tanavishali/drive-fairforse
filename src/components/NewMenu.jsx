import { useEffect, useRef } from "react";

/**
 * A lightweight Drive-like popover menu.
 * - Closes on outside click and on ESC
 * - Emits simple callbacks for each action
 */
export default function NewMenu({ open, onClose, onNewFolder, onFileUpload, onFolderUpload }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e) => e.key === "Escape" && onClose();
    const onClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose();
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {/* light overlay so clicks outside close the menu */}
      <div className="fixed inset-0 bg-black/0 z-20" /> {/* menu overlay */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className="absolute w-52 left-3 top-16 rounded-2xl border border-black/10 dark:border-white/10
                   bg-white dark:bg-zinc-900 shadow-xl overflow-hidden z-30"
      >
        <div className="py-1">
          <MenuItem
            icon="📁"
            kbd="Alt+C then F"
            label="New folder"
            onClick={() => { onNewFolder?.(); onClose(); }}
          />
          <MenuItem
            icon="⤴️"
            kbd="Alt+C then U"
            label="File upload"
            onClick={() => { onFileUpload?.(); onClose(); }}
          />
          <MenuItem
            icon="🗂️"
            kbd="Alt+C then I"
            label="Folder upload"
            onClick={() => { onFolderUpload?.(); onClose(); }}
          />
        </div>
      </div>
    </>
  );
}

function MenuItem({ icon, label, kbd, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-3 text-left
                 hover:bg-black/5 dark:hover:bg-white/5"
    >
      <span className="w-6 text-center">{icon}</span>
      <span className="flex-1">{label}</span>
      <span className="text-xs opacity-60">{kbd}</span>
    </button>
  );
}
