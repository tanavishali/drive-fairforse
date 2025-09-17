// src/pages/Storage.jsx
import { useMemo, useState } from "react";
import { useFolders } from "../context/FoldersContext";
import RowMenu from "../components/RowMenu";
import RenameModal from "../components/RenameModal";
import DownloadModal from "../components/DownloadModal";
import FilePreviewModal from "../components/FilePreviewModal";
import ShareModal from "../components/ShareModal";

/** Human-readable byte formatter */
const formatBytes = (bytes) => {
  if (bytes == null) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let unitIndex = 0;
  let size = bytes;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
 
  const decimals = size < 10 && unitIndex ? 1 : 0;
  return `${size.toFixed(decimals)} ${units[unitIndex]}`;
};

export default function Storage() {
  const {
    files,
    renameFile,
    moveFileToBin,
    showToast,
    cleanUpSpace,
    quotaBytes,      // total available storage
    usedBytes,       // bytes currently used (Drive only)
    addStoragePlan,  // increase quota
  } = useFolders();

  // ------- sorting -------
  const [sortField, setSortField] = useState("size"); // 'size' | 'name' | 'modified'
  const [sortDirection, setSortDirection] = useState("desc"); // 'asc' | 'desc'

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDirection((dir) => (dir === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "name" ? "asc" : "desc");
    }
  };

  const sortedFiles = useMemo(() => {
    const nextFiles = [...files];

    const comparatorByField = {
      name: (a, b) => a.name.localeCompare(b.name),
      size: (a, b) => (a.size ?? 0) - (b.size ?? 0),
      modified: (a, b) =>
        new Date(a.updatedAt || a.lastModified || a.createdAt).getTime() -
        new Date(b.updatedAt || b.lastModified || b.createdAt).getTime(),
    }[sortField];

    nextFiles.sort(comparatorByField);
    if (sortDirection === "desc") nextFiles.reverse();
    return nextFiles;
  }, [files, sortField, sortDirection]);

  // ------- totals -------
  const usedPercent = Math.min(100, (usedBytes / quotaBytes) * 100);

  // ------- UI / actions -------
  const [openRowMenuForId, setOpenRowMenuForId] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);      // { id, name }
  const [downloadTarget, setDownloadTarget] = useState(null);  // file object
  const [previewTarget, setPreviewTarget] = useState(null);    // file object
  const [shareTarget, setShareTarget] = useState(null);        // file object
  const [isCleaning, setIsCleaning] = useState(false);
  const [showPlansModal, setShowPlansModal] = useState(false);

  const handleRename = (id, name) => {
    const next = name?.trim();
    if (!next) return;
    renameFile(id, next);
    showToast(`Renamed to “${next}”`);
  };

  const handleMoveToBin = (file) => {
    moveFileToBin(file.id);
    showToast("Item moved to bin");
  };

  const handleDownload = (file) => {
    if (file?.url) setDownloadTarget({ kind: "file", ...file });
    else showToast("File data not available (re-upload in this session).", "error");
  };

  const handleCleanUp = () => {
    const confirmed = window.confirm(
      "Delete ALL items from My Drive and Bin? This cannot be undone."
    );
    if (!confirmed) return;
    setIsCleaning(true);
    try {
      cleanUpSpace();
    } finally {
      setIsCleaning(false);
    }
  };

  const handleBuyPlan = (extraMB) => {
    const extraBytes = extraMB * 1024 * 1024;
    addStoragePlan(extraBytes);
    setShowPlansModal(false);
    showToast(`Plan added: +${extraMB} MB`);
  };

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Storage</h1>

      {/* Usage header */}
      <div className="rounded-xl border border-black/10 dark:border-white/10 p-4">
        <div className="flex items-end justify-between gap-4 mb-2">
          <div className="text-3xl font-semibold">
            {formatBytes(usedBytes)}{" "}
            <span className="text-base font-normal opacity-70">
              of {formatBytes(quotaBytes)} used
            </span>
          </div>
          <div className="text-sm opacity-70">Google Drive</div>
        </div>

        <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-blue-500"
            style={{ width: `${usedPercent}%` }}
            aria-label={`Storage used ${usedPercent.toFixed(1)}%`}
          />
        </div>

        <div className="mt-3 flex items-center gap-2 text-sm">
          <button
            className="px-3 py-1.5 rounded-full border border-black/10 hover:bg-black/5"
            onClick={() => setShowPlansModal(true)}
            title="Upgrade your storage"
          >
            Get more storage
          </button>
          <button
            className="px-3 py-1.5 rounded-full border border-black/10 hover:bg-black/5 disabled:opacity-60"
            onClick={handleCleanUp}
            disabled={isCleaning}
            title="Delete all files/folders and empty the bin"
          >
            {isCleaning ? "Cleaning…" : "Clean up space"}
          </button>
        </div>
      </div>

      {/* List header */}
      <div className="rounded-xl border border-black/10 overflow-hidden">
        <div className="grid grid-cols-[1fr_160px] md:grid-cols-[1fr_200px] items-center px-3 h-12 bg-black/5">
          <div className="flex items-center gap-3">
            <button
              className="px-2 py-1 rounded hover:bg-black/10"
              onClick={() => toggleSort("name")}
              title="Sort by name"
            >
              Name {sortField === "name" ? (sortDirection === "asc" ? "▲" : "▼") : ""}
            </button>
          </div>
          <div className="text-right">
            <button
              className="px-2 py-1 rounded hover:bg-black/10"
              onClick={() => toggleSort("size")}
              title="Sort by size"
            >
              Storage used {sortField === "size" ? (sortDirection === "asc" ? "▲" : "▼") : ""}
            </button>
          </div>
        </div>

        {/* “Google Drive” group title */}
        <div className="px-3 py-2 text-sm opacity-70 border-t border-black/10">
          Google Drive
        </div>

        {/* Rows */}
        {sortedFiles.length === 0 ? (
          <div className="px-3 py-8 opacity-70">No files yet.</div>
        ) : (
          sortedFiles.map((file, fileIndex) => (
            <div
              key={file.id ?? fileIndex}
              className="grid grid-cols-[1fr_160px] md:grid-cols-[1fr_200px] items-center px-3 h-12 border-t border-black/10 hover:bg-black/5"
              onDoubleClick={() => setPreviewTarget({ kind: "file", ...file })}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl">📄</span>
                <button
                  className="truncate text-left hover:underline"
                  onClick={() => setPreviewTarget({ kind: "file", ...file })}
                  title={file.name}
                >
                  {file.name}
                </button>

                {/* row menu trigger */}
                <div className="ml-auto relative">
                  <button
                    className="h-8 w-8 rounded-full hover:bg-black/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenRowMenuForId((current) =>
                        current === file.id ? null : file.id
                      );
                    }}
                    title="More actions"
                  >
                    ⋮
                  </button>

                  {openRowMenuForId === file.id && (
                    <div className="absolute right-0 top-8 z-50">
                      <RowMenu
                        open
                        onClose={() => setOpenRowMenuForId(null)}
                        onRename={() =>
                          setRenameTarget({ id: file.id, name: file.name })
                        }
                        onMoveToBin={() => handleMoveToBin(file)}
                        onDownload={() => handleDownload(file)}
                        onShare={() => setShareTarget({ kind: "file", ...file })}
                        canDownload
                        canShare
                        item={{ kind: "file", ...file }}
                        anchorClass=""
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="text-right opacity-80">{formatBytes(file.size)}</div>
            </div>
          ))
        )}
      </div>

      {/* Plans modal (simple overlay) */}
      {showPlansModal && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-black/10 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-semibold">Upgrade storage</h2>
              <button
                className="h-8 w-8 rounded-full hover:bg-black/10"
                onClick={() => setShowPlansModal(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <p className="opacity-70 mb-4">
              Current: <strong>{formatBytes(usedBytes)}</strong> used of{" "}
              <strong>{formatBytes(quotaBytes)}</strong>
            </p>

            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { label: "+5 MB", megabytes: 5 },
                { label: "+20 MB", megabytes: 20 },
                { label: "+100 MB", megabytes: 100 },
              ].map((plan) => (
                <button
                  key={plan.megabytes}
                  className="rounded-xl border border-black/10 hover:bg-black/5 p-4 text-center"
                  onClick={() => handleBuyPlan(plan.megabytes)}
                >
                  <div className="text-lg font-semibold">{plan.label}</div>
                  <div className="text-xs opacity-60">one-time add-on</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <RenameModal
        open={!!renameTarget}
        currentName={renameTarget?.name}
        onClose={() => setRenameTarget(null)}
        onConfirm={(nextName) => {
          if (renameTarget) handleRename(renameTarget.id, nextName);
          setRenameTarget(null);
        }}
      />

      <DownloadModal
        open={!!downloadTarget}
        item={downloadTarget}
        onClose={() => setDownloadTarget(null)}
      />

      <FilePreviewModal
        open={!!previewTarget}
        file={previewTarget}
        onClose={() => setPreviewTarget(null)}
      />

      <ShareModal
        open={!!shareTarget}
        file={shareTarget}
        onClose={() => setShareTarget(null)}
      />
    </section>
  );
}
