import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useFolders } from "../context/FoldersContext";
import RowMenu from "../components/RowMenu";
import RenameModal from "../components/RenameModal";
import DownloadModal from "../components/DownloadModal";
import FilePreviewModal from "../components/FilePreviewModal";
import ShareModal from "../components/ShareModal";
import { CiLink } from "react-icons/ci";
import { RiDeleteBin6Fill } from "react-icons/ri";
import { MdOutlineDriveFileRenameOutline } from "react-icons/md";

const formatFileSize = (bytes) => {
  if (bytes == null) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0, n = bytes;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n < 10 && i ? 1 : 0)} ${units[i]}`;
};

export default function MyDrive() {
  const {
    folders, files,
    renameFolder, moveFolderToBin,
    renameFile, moveFileToBin,
    downloadFolderZip,
    showToast,
  } = useFolders();

  const navigate = useNavigate();

  // state
  const [selectedItems, setSelectedItems] = useState(() => new Set());
  const [contextMenuFor, setContextMenuFor] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [downloadTarget, setDownloadTarget] = useState(null); // only for files
  const [previewTarget, setPreviewTarget] = useState(null);
  const [shareTarget, setShareTarget] = useState(null);

  // view toggle via URL
  const [searchParams, setSearchParams] = useSearchParams();
  const currentView = (searchParams.get("view") || "list").toLowerCase();
  const setCurrentView = (v) =>
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev);
      p.set("view", v);
      return p;
    }, { replace: true });

  // root items only
  const driveItems = useMemo(() => {
    const a = folders
      .filter((f) => !f.parentId)
      .map((f) => ({ kind: "folder", ...f }));
    const b = files
      .filter((f) => !f.parentId)
      .map((f) => ({ kind: "file", ...f }));
    return [...a, ...b].sort((x, y) => x.name.localeCompare(y.name));
  }, [folders, files]);

  const allSelected = selectedItems.size > 0 && selectedItems.size === driveItems.length;

  // actions
  const toggleItemSelection = (id) =>
    setSelectedItems((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleAllSelection = () =>
    setSelectedItems((s) =>
      s.size === driveItems.length ? new Set() : new Set(driveItems.map((it) => it.id))
    );

  const handleRename = ({ id, name, kind }) => {
    if (kind === "folder") renameFolder(id, name);
    else renameFile(id, name);
    showToast(`Renamed to “${name}”`);
  };

  const moveItemsToBin = (ids) => {
    ids.forEach((id) => {
      const it = driveItems.find((r) => r.id === id);
      if (!it) return;
      it.kind === "folder" ? moveFolderToBin(id) : moveFileToBin(id);
    });
    setSelectedItems(new Set());
    showToast(ids.length > 1 ? "Items moved to bin" : "Item moved to bin");
  };

  // ✅ Download action: files use DownloadModal, folders use context recursive ZIP
  const handleDownload = async (item) => {
    if (!item) return;
    if (item.kind === "file") {
      if (item?.url) setDownloadTarget(item);
      else showToast("File data not available (re-upload in this session).", "error");
      return;
    }
    if (item.kind === "folder") {
      await downloadFolderZip(item.id);
    }
  };

  const fadeUp = { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 6 } };

  return (
    <section className="space-y-4">
      {/* header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-semibold">My Drive</h1>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex rounded-full border border-black/10 overflow-hidden">
            <button onClick={() => setCurrentView("list")} aria-pressed={currentView === "list"} className={`px-3 py-1 transition ${currentView === "list" ? "bg-blue-100 text-blue-900" : "hover:bg-black/5"}`}>List</button>
            <button onClick={() => setCurrentView("grid")} aria-pressed={currentView === "grid"} className={`px-3 py-1 transition ${currentView === "grid" ? "bg-blue-100 text-blue-900" : "hover:bg-black/5"}`}>Grid</button>
          </div>
        </div>
      </div>


      {/* ===== LIST VIEW ===== */}
      {currentView === "list" && (
        <>
          <AnimatePresence>
            {selectedItems.size > 0 && (
              <motion.div variants={fadeUp} initial="hidden" animate="show" exit="exit" className="sticky top-14 z-10 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 px-3 py-2 flex items-center gap-3">
                <span className="font-medium">{selectedItems.size} selected</span>
                <button className="px-2 py-1 rounded hover:bg-blue-100 transition" onClick={() => {
                  const first = driveItems.find((it) => selectedItems.has(it.id));
                  if (first) setRenameTarget({ id: first.id, name: first.name, kind: first.kind });
                }} title="Rename"><MdOutlineDriveFileRenameOutline /></button>
                <button className="px-2 py-1 rounded hover:bg-blue-100 transition" onClick={() => moveItemsToBin([...selectedItems])} title="Move to bin"><RiDeleteBin6Fill /></button>
                <button className="px-2 py-1 rounded hover:bg-blue-100 transition" onClick={() => {
                  const first = driveItems.find((it) => selectedItems.has(it.id));
                  if (first) setShareTarget(first);
                }} title="Share"><CiLink /></button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="rounded-xl border border-black/10 overflow-hidden">
            <div className="grid grid-cols-[36px_1fr_160px_160px_120px_48px] md:grid-cols-[36px_1fr_200px_200px_120px_48px] items-center px-3 h-12 bg-black/5">
              <div><input type="checkbox" checked={allSelected} onChange={toggleAllSelection} /></div>
              <div className="font-medium">Name</div>
              <div className="font-medium hidden md:block">Owner</div>
              <div className="font-medium">Last modified</div>
              <div className="font-medium hidden sm:block">File size</div>
              <div />
            </div>

            <AnimatePresence initial={false}>
              {driveItems.map((item) => {
                const isSelected = selectedItems.has(item.id);
                return (
                  <motion.div
                    key={item.id}
                    variants={fadeUp}
                    initial="hidden" animate="show" exit="exit"
                    className={`relative grid grid-cols-[36px_1fr_160px_160px_120px_48px] md:grid-cols-[36px_1fr_200px_200px_120px_48px] items-center px-3 h-12 border-t border-black/10 transition ${isSelected ? "bg-blue-100" : "hover:bg-black/5"}`}
                    onDoubleClick={() => {
                      if (item.kind === "file") setPreviewTarget(item);
                      if (item.kind === "folder") navigate(`/folder/${item.id}`);
                    }}
                  >
                    <div>
                      <input type="checkbox" checked={isSelected} onChange={() => toggleItemSelection(item.id)} />
                    </div>

                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl">{item.kind === "folder" ? "📁" : "📄"}</span>
                      <button
                        className="truncate text-left hover:underline"
                        onClick={() => {
                          if (item.kind === "file") setPreviewTarget(item);
                          if (item.kind === "folder") navigate(`/folder/${item.id}`);
                        }}
                        title={item.name}
                      >
                        {item.name}
                      </button>
                    </div>

                    <div className="opacity-80 hidden md:flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 rounded-full bg-black/10 items-center justify-center">👤</span>
                      me
                    </div>

                    <div className="opacity-80">
                      {new Date(item.updatedAt || item.lastModified || item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>

                    <div className="opacity-60 hidden sm:block">
                      {item.kind === "file" ? formatFileSize(item.size) : "—"}
                    </div>

                    <div className="relative">
                      <button
                        className="h-8 w-8 rounded-full hover:bg-black/10 transition"
                        onClick={(e) => {
                          e.stopPropagation();
                          setContextMenuFor(contextMenuFor === item.id ? null : item.id);
                        }}
                      >
                        ⋮
                      </button>

                      <AnimatePresence>
                        {contextMenuFor === item.id && (
                          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
                            <RowMenu
                              open
                              onClose={() => setContextMenuFor(null)}
                              onRename={() => setRenameTarget({ id: item.id, name: item.name, kind: item.kind })}
                              onMoveToBin={() => moveItemsToBin([item.id])}
                              onDownload={() => handleDownload(item)}
                              onShare={() => setShareTarget(item)}
                              canDownload={true}
                              canShare={true}
                              item={item}
                              anchorClass="right-2 top-8 z-50"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* ===== GRID VIEW ===== */}
      {currentView === "grid" && (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence>
            {driveItems.map((item) => (
              <div
                key={item.id}
              
                className="group rounded-xl border border-black/10 p-4 hover:bg-black/5 dark:hover:bg:white/5 relative transition cursor-pointer"
                onDoubleClick={() => {
                  if (item.kind === "file") setPreviewTarget(item);
                  if (item.kind === "folder") navigate(`/folder/${item.id}`);
                }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{item.kind === "folder" ? "📁" : "📄"}</span>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{item.name}</div>
                    <div className="text-xs opacity-60">
                      {new Date(item.updatedAt || item.lastModified || item.createdAt).toLocaleString()}
                      {item.kind === "file" && ` • ${formatFileSize(item.size)}`}
                    </div>
                  </div>
                </div>

                <button
                  className="absolute top-2 right-2 h-8 w-8 rounded-full hover:bg-black/10 transition"
                  onClick={(e) => {
                    e.stopPropagation();
                    setContextMenuFor(contextMenuFor === item.id ? null : item.id);
                  }}
                >
                  ⋮
                </button>

                <AnimatePresence>
                  {contextMenuFor === item.id && (
                    <div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
                      <RowMenu
                        open
                        onClose={() => setContextMenuFor(null)}
                        onRename={() => setRenameTarget({ id: item.id, name: item.name, kind: item.kind })}
                        onMoveToBin={() => moveItemsToBin([item.id])}
                        onDownload={() => handleDownload(item)}
                        onShare={() => setShareTarget(item)}
                        canDownload={true}
                        canShare={true}
                        item={item}
                        anchorClass="right-2 top-8 z-50"
                      />
                    </div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Modals */}
      <RenameModal
        open={!!renameTarget}
        currentName={renameTarget?.name}
        onClose={() => setRenameTarget(null)}
        onConfirm={(name) => { if (renameTarget) handleRename({ ...renameTarget, name }); setRenameTarget(null); }}
      />
      <DownloadModal open={!!downloadTarget && downloadTarget.kind === "file"} item={downloadTarget} onClose={() => setDownloadTarget(null)} />
      <FilePreviewModal open={!!previewTarget} file={previewTarget} onClose={() => setPreviewTarget(null)} />
      <ShareModal open={!!shareTarget} file={shareTarget} onClose={() => setShareTarget(null)} />
    </section>
  );
}
