import { createPortal } from "react-dom";
import { useEffect } from "react";

export default function DownloadModal({ open, item, onClose }) {
  useEffect(() => {
    if (!open || !item) return;
    // auto-trigger a save if we have a URL
    if (item.url) {
      const a = document.createElement("a");
      a.href = item.url;
      a.download = item.name || "download";
      document.body.appendChild(a);
      a.click();
      a.remove();
      onClose?.();
    }
  }, [open, item, onClose]);

  if (!open) return null;

  return createPortal(
    <>
      <div className="fixed inset-0 z-[1000] bg-black/40" />
      <div className="fixed inset-0 z-[1100] grid place-items-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-6">
          <div className="text-lg font-medium mb-4">Preparing download…</div>
          {!item?.url && (
            <div className="text-sm opacity-80">
              Sorry, this file was uploaded in a previous session, so its data isn’t available to download.
            </div>
          )}
          <div className="mt-6 text-right">
            <button className="text-blue-600" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
