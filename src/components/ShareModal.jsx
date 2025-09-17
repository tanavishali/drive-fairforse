import { useEffect, useState } from "react";
import { useFolders } from "../context/FoldersContext";

export default function ShareModal({ open, file, onClose }) {
  const { setFileShare, setFolderShare, showToast } = useFolders();

  const isFolder = file?.kind === "folder";
  const initialAccess = file?.share?.access ?? "restricted";
  const initialRole = file?.share?.role ?? "viewer";

  const [access, setAccess] = useState(initialAccess);
  const [role, setRole] = useState(initialRole);

  useEffect(() => {
    if (!open) return;
    setAccess(file?.share?.access ?? "restricted");
    setRole(file?.share?.role ?? "viewer");
  }, [open, file]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !file) return null;

  const linkForItem = () =>
    isFolder ? `${location.origin}/folder/${file.id}` : file.url || "";

  const copyLink = async () => {
    try {
      const link = linkForItem();
      if (!link) throw new Error("no-link");
      await navigator.clipboard.writeText(link);
      showToast("Link copied");
    } catch {
      showToast("Could not copy link", "error");
    }
  };

  const save = () => {
    if (isFolder) {
      setFolderShare(file.id, { access, role });
    } else {
      setFileShare(file.id, { access, role });
    }
    showToast("Sharing updated");
    onClose?.();
  };

  return (
    <>
      {/* overlay with fade animation */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 animate-fadeIn"
        onClick={onClose}
      />
      {/* modal with slide-up animation */}
      <div className="fixed inset-0 z-50 grid place-items-center p-4">
        <div
          className="w-full max-w-2xl rounded-2xl bg-white dark:bg-zinc-900 shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-6
                     animate-slideUp"
        >
          <div className="text-2xl font-semibold mb-2">Share</div>
          <div className="text-sm opacity-80 mb-4 truncate">
            {isFolder ? "Folder" : "File"}: {`‘${file.name}’`}
          </div>

          {/* People with access (static owner row) */}
          <div className="mb-4">
            <div className="font-medium mb-2">People with access</div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 rounded-full bg-black/10 dark:bg-white/10 items-center justify-center">
                F
              </span>
              <div className="min-w-0">
                <div className="font-medium truncate">You</div>
                <div className="text-xs opacity-60 truncate">Owner</div>
              </div>
            </div>
          </div>

          {/* General access */}
          <div className="mb-5 space-y-3">
            <div className="font-medium">General access</div>

            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between rounded-xl border border-black/10 dark:border-white/10 p-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 items-center justify-center">
                  🔗
                </span>
                <div>
                  <div className="text-sm font-medium">Anyone with the link</div>
                  <div className="text-xs opacity-60">
                    {access === "anyone"
                      ? role === "editor"
                        ? "Anyone on the Internet with the link can edit"
                        : role === "commenter"
                        ? "Anyone with the link can comment"
                        : "Anyone with the link can view"
                      : "Only people added can open with the link"}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <select
                  value={access}
                  onChange={(e) => setAccess(e.target.value)}
                  className="rounded-lg border border-black/20 dark:border-white/20 bg-white dark:bg-zinc-800 px-3 py-2 text-sm"
                >
                  <option value="restricted">Restricted</option>
                  <option value="anyone">Anyone with the link</option>
                </select>

                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={access !== "anyone"}
                  className="rounded-lg border border-black/20 dark:border-white/20 bg-white dark:bg-zinc-800 px-3 py-2 text-sm disabled:opacity-50"
                >
                  <option value="viewer">Viewer</option>
                  <option value="commenter">Commenter</option>
                  <option value="editor">Editor</option>
                </select>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              className="inline-flex items-center gap-2 rounded-full border px-4 py-2 hover:bg-black/5 dark:hover:bg-white/10"
              onClick={copyLink}
              disabled={!isFolder && !file.url}
            >
              Copy link
            </button>

            <div className="ml-auto flex gap-2">
              <button
                className="px-4 py-2 text-blue-600 hover:underline"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:opacity-90"
                onClick={save}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
