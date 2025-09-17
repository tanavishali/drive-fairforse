import { useEffect, useMemo, useState } from "react";
import { useFolders } from "../context/FoldersContext";
import FilePreviewModal from "../components/FilePreviewModal";

// human-readable sizes
const formatFileSize = (bytes) => {
  if (bytes == null) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let index = 0,
    size = bytes;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index++;
  }
  return `${size.toFixed(size < 10 && index ? 1 : 0)} ${units[index]}`;
};

export default function Bin() {
  const {
    folderBin,
    filesBin,
    restoreFolder,
    restoreFile,
    deleteForever,
    emptyBin,
    showToast,
  } = useFolders();

  // Merge + DEDUPE by {kind,id} so no duplicates render
  const binItems = useMemo(() => {
    const merged = [
      ...folderBin.map((f) => f && { kind: "folder", ...f }),
      ...filesBin.map((f) => f && { kind: "file", ...f }),
    ].filter(Boolean);

    const seen = new Set();
    const unique = [];
    for (const it of merged) {
      const key = `${it.kind}:${it.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push({ ...it, uid: key });
    }
    return unique.sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));
  }, [folderBin, filesBin]);

  // selection
  const [selectedItems, setSelectedItems] = useState(() => new Set());
  const allChecked = selectedItems.size > 0 && selectedItems.size === binItems.length;

  const toggleRow = (uid) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      next.has(uid) ? next.delete(uid) : next.add(uid);
      return next;
    });
  };

  const toggleAll = () =>
    setSelectedItems((prev) =>
      prev.size === binItems.length ? new Set() : new Set(binItems.map((i) => i.uid))
    );

  // keep selection valid as rows change
  useEffect(() => {
    setSelectedItems((prev) => {
      const valid = new Set(binItems.map((i) => i.uid));
      return new Set([...prev].filter((u) => valid.has(u)));
    });
  }, [binItems]);

  const handleRestore = (uids) => {
    uids.forEach((uid) => {
      const item = binItems.find((i) => i.uid === uid);
      if (!item) return;
      item.kind === "folder" ? restoreFolder(item.id) : restoreFile(item.id);
    });
    setSelectedItems(new Set());
    showToast(uids.length > 1 ? "Items restored" : "Item restored");
  };

  const handleDeleteForever = (uids) => {
    if (!uids.length) return;
    const ok = window.confirm(
      uids.length > 1
        ? `Delete ${uids.length} item(s) forever? This cannot be undone.`
        : `Delete this item forever? This cannot be undone.`
    );
    if (!ok) return;

    uids.forEach((uid) => {
      const item = binItems.find((i) => i.uid === uid);
      if (item) deleteForever(item.kind, item.id);
    });
    setSelectedItems(new Set());
    showToast(uids.length > 1 ? "Items deleted forever" : "Item deleted forever");
  };

  const handleEmptyBin = () => {
    if (!binItems.length) return;
    const ok = window.confirm("Empty bin? All items will be deleted forever.");
    if (!ok) return;
    emptyBin();
    setSelectedItems(new Set());
    showToast("Bin emptied");
  };

  const [previewTarget, setPreviewTarget] = useState(null);

  if (binItems.length === 0) {
    return (
      <section className="space-y-6">
        <h1 className="text-2xl font-semibold">Bin</h1>
        <div className="rounded-xl border border-blue-100 bg-blue-50 text-blue-900 px-4 py-3">
          Items in the bin will be deleted forever after 30 days
        </div>
        <p className="opacity-70">Bin is empty</p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Bin</h1>
        <button
          className="rounded-full border border-black/10 px-3 py-1 hover:bg-black/5 disabled:opacity-50"
          onClick={handleEmptyBin}
          disabled={binItems.length === 0}
        >
          Empty bin
        </button>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 text-blue-900 px-4 py-3">
        Items in the bin will be deleted forever after 30 days
      </div>

      {selectedItems.size > 0 && (
        <div className="sticky top-14 z-10 rounded-xl border border-black/10 bg-white/70 backdrop-blur px-3 py-2 flex items-center gap-3">
          <span className="font-medium">{selectedItems.size} selected</span>
          <button className="px-2 py-1 rounded hover:bg-black/5" onClick={() => handleRestore([...selectedItems])}>
            Restore
          </button>
          <button
            className="px-2 py-1 rounded hover:bg-black/5 text-red-600"
            onClick={() => handleDeleteForever([...selectedItems])}
          >
            Delete forever
          </button>
        </div>
      )}

      <div className="rounded-xl border border-black/10 overflow-hidden">
        <div className="grid grid-cols-[36px_1fr_160px_200px_120px_160px] items-center px-3 h-12 bg-black/5">
          <div><input type="checkbox" checked={allChecked} onChange={toggleAll} /></div>
          <div className="font-medium">Name</div>
          <div className="font-medium">Owner</div>
          <div className="font-medium">Date binned</div>
          <div className="font-medium">File size</div>
          <div className="font-medium text-right">Actions</div>
        </div>

        {binItems.map((item) => (
          <div
            key={item.uid}
            className="grid grid-cols-[36px_1fr_160px_200px_120px_160px] items-center px-3 h-12 border-t border-black/10 hover:bg-black/5"
            onDoubleClick={() => {
              if (item.kind === "file") setPreviewTarget(item);
            }}
          >
            <div>
              <input
                type="checkbox"
                checked={selectedItems.has(item.uid)}
                onChange={() => toggleRow(item.uid)}
              />
            </div>

            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl">{item.kind === "folder" ? "📁" : "📄"}</span>
              <span className="truncate">{item.name}</span>
            </div>

            <div className="opacity-80 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 rounded-full bg-black/10 items-center justify-center">👤</span>
              me
            </div>

            <div className="opacity-80">
              {new Date(item.deletedAt || item.updatedAt || item.createdAt).toLocaleString()}
            </div>

            <div className="opacity-60">
              {item.kind === "file" ? formatFileSize(item.size) : "—"}
            </div>

            <div className="text-right">
              <button className="px-2 py-1 rounded hover:bg-black/10 mr-1" onClick={() => handleRestore([item.uid])}>
                Restore
              </button>
              <button
                className="px-2 py-1 rounded hover:bg-black/10 text-red-600"
                onClick={() => handleDeleteForever([item.uid])}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <FilePreviewModal
        open={!!previewTarget}
        file={previewTarget}
        onClose={() => setPreviewTarget(null)}
      />
    </section>
  );
}
