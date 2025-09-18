import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext"; // token

/**
 * Backend-powered "New" popover.
 * Creates folders via API directly (no context required).
 * After create, it dispatches a 'folders:refresh' event so lists update.
 */
export default function NewMenu({
  open,
  onClose,
  onFileUpload,
  onFolderUpload,
  parentId = null, // optional: create inside current folder
}) {
  const panelRef = useRef(null);
  const { token } = useAuth();
  const [creating, setCreating] = useState(false);

  const API_BASE =
    import.meta?.env?.VITE_API_BASE_URL?.replace(/\/+$/, "") ||
    "http://192.168.10.13:8081";

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    const onClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose?.();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCreateFolder = async () => {
    const name = window.prompt("Folder name?", "New folder");
    if (!name || !name.trim()) return;

    try {
      setCreating(true);
      await axios.post(
        `${API_BASE}/api/folders/create-folder`,
        { name: name.trim(), parentId: parentId ?? null },
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      // Ask the app to refresh folder lists
      window.dispatchEvent(new Event("folders:refresh"));
      onClose?.();
    } catch (err) {
      console.error("Create folder failed", err?.response?.data || err.message);
      alert("Failed to create folder.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/0 z-20" />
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
            label={creating ? "Creating…" : "New folder"}
            onClick={creating ? undefined : handleCreateFolder}
            disabled={creating}
          />
          <MenuItem
            icon="⤴️"
            kbd="Alt+C then U"
            label="File upload"
            onClick={() => {
              onFileUpload?.();
              onClose?.();
            }}
          />
          <MenuItem
            icon="🗂️"
            kbd="Alt+C then I"
            label="Folder upload"
            onClick={() => {
              onFolderUpload?.();
              onClose?.();
            }}
          />
        </div>
      </div>
    </>
  );
}

function MenuItem({ icon, label, kbd, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-3 px-3 py-3 text-left transition
        ${disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-black/5 dark:hover:bg-white/5"}`}
    >
      <span className="w-6 text-center">{icon}</span>
      <span className="flex-1">{label}</span>
      <span className="text-xs opacity-60">{kbd}</span>
    </button>
  );
}
