// src/pages/Home.jsx
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFolders } from "../context/FoldersContext";
import RowMenu from "../components/RowMenu";
import RenameModal from "../components/RenameModal";
import DownloadModal from "../components/DownloadModal";
import FilePreviewModal from "../components/FilePreviewModal";
import ShareModal from "../components/ShareModal";

const human = (b) => {
  if (b == null) return "—";
  const u = ["B","KB","MB","GB","TB"];
  let i = 0, n = b;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n < 10 && i ? 1 : 0)} ${u[i]}`;
};

export default function Home() {
  const navigate = useNavigate();
  const {
    folders, files,
    renameFolder, moveFolderToBin,
    renameFile, moveFileToBin,
    downloadFolderZip,
    showToast,
  } = useFolders();

  // root-only items
  const rootFolders = useMemo(
    () => folders.filter((f) => (f.parentId ?? null) === null),
    [folders]
  );
  const rootFiles = useMemo(
    () => files.filter((f) => (f.parentId ?? null) === null),
    [files]
  );

  // UI/Action state
  const [contextMenuFor, setContextMenuFor] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [downloadTarget, setDownloadTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);
  const [shareTarget, setShareTarget] = useState(null);

  const onOpen = (item) => {
    if (item.kind === "folder") {
      navigate(`/folder/${item.id}`);
    } else {
      setPreviewTarget(item);
    }
  };

  const onRename = ({ id, name, kind }) => {
    if (!name?.trim()) return;
    if (kind === "folder") renameFolder(id, name.trim());
    else renameFile(id, name.trim());
    showToast(`Renamed to “${name.trim()}”`);
  };

  const onMoveToBin = (item) => {
    if (item.kind === "folder") moveFolderToBin(item.id);
    else moveFileToBin(item.id);
    showToast("Item moved to bin");
  };

  const onDownload = async (item) => {
    if (item.kind === "file") {
      if (item?.url) setDownloadTarget(item);
      else showToast("File data not available (re-upload in this session).", "error");
      return;
    }
    if (item.kind === "folder") {
      await downloadFolderZip(item.id);
    }
  };

  const renderFolderCard = (f) => (
    <li
      key={f.id}
      className="relative border border-black/10 dark:border-white/10 rounded-xl p-3 hover:bg-black/5 dark:hover:bg-white/5 transition"
    >
      <button
        className="w-full text-left"
        onClick={() => onOpen({ kind: "folder", ...f })}
        title={f.name}
      >
        <div className="text-2xl mb-2">📁</div>
        <div className="font-medium truncate">{f.name}</div>
        <div className="text-xs opacity-60">{new Date(f.createdAt).toLocaleString()}</div>
      </button>

      {/* context menu trigger */}
      <button
        className="absolute top-2 right-2 h-8 w-8 rounded-full hover:bg-black/10 transition"
        onClick={(e) => {
          e.stopPropagation();
          setContextMenuFor(contextMenuFor === f.id ? null : f.id);
        }}
      >
        ⋮
      </button>

      {contextMenuFor === f.id && (
        <RowMenu
          open
          onClose={() => setContextMenuFor(null)}
          onRename={() => setRenameTarget({ id: f.id, name: f.name, kind: "folder" })}
          onMoveToBin={() => onMoveToBin({ kind: "folder", ...f })}
          onDownload={() => onDownload({ kind: "folder", ...f })}  
            onShare={() => setShareTarget({ kind: "folder", ...f })}  // ← add this

          canDownload
          canShare
          item={{ kind: "folder", ...f }}
          anchorClass="right-2 top-8 z-50"
        />
      )}
    </li>
  );

  const renderFileCard = (file) => (
    <li
      key={file.id}
      className="relative border border-black/10 dark:border-white/10 rounded-xl p-3 hover:bg-black/5 dark:hover:bg-white/5 transition"
      onDoubleClick={() => onOpen({ kind: "file", ...file })}
      title={file.name}
    >
      <div className="text-2xl mb-2">📄</div>
      <div className="font-medium truncate">{file.name}</div>
      <div className="text-xs opacity-60">
        {new Date(file.lastModified || file.updatedAt || file.createdAt).toLocaleString()} • {human(file.size)}
      </div>

      {/* context menu trigger */}
      <button
        className="absolute top-2 right-2 h-8 w-8 rounded-full hover:bg-black/10 transition"
        onClick={(e) => {
          e.stopPropagation();
          setContextMenuFor(contextMenuFor === file.id ? null : file.id);
        }}
      >
        ⋮
      </button>

      {contextMenuFor === file.id && (
        <RowMenu
          open
          onClose={() => setContextMenuFor(null)}
          onRename={() => setRenameTarget({ id: file.id, name: file.name, kind: "file" })}
          onMoveToBin={() => onMoveToBin({ kind: "file", ...file })}
          onDownload={() => onDownload({ kind: "file", ...file })}
          onShare={() => setShareTarget({ kind: "file", ...file })}

          canDownload
          canShare
          item={{ kind: "file", ...file }}
          anchorClass="right-2 top-8 z-50"
        />
      )}
    </li>
  );

  return (
    <section className="space-y-8">
      <h1 className="text-2xl font-semibold">Home</h1>

      {/* Suggested folders (root only) */}
      <div className="space-y-3">
        <h2 className="font-medium opacity-80">Suggested folders</h2>
        {rootFolders.length === 0 ? (
          <p className="opacity-70">
            No folders yet. Click <strong>+ New → New folder</strong> to create one.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {rootFolders.slice(0, 6).map((f) => renderFolderCard(f))}
          </ul>
        )}
      </div>

      {/* Suggested files (root only) */}
      <div className="space-y-3">
        <h2 className="font-medium opacity-80">Suggested files</h2>
        {rootFiles.length === 0 ? (
          <p className="opacity-70">
            No files yet. Use <strong>+ New → File upload</strong>.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {rootFiles.slice(0, 9).map((f) => renderFileCard(f))}
          </ul>
        )}
      </div>

      {/* Modals */}
      <RenameModal
        open={!!renameTarget}
        currentName={renameTarget?.name}
        onClose={() => setRenameTarget(null)}
        onConfirm={(name) => { if (renameTarget) onRename({ ...renameTarget, name }); setRenameTarget(null); }}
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
