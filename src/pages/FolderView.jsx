import { useMemo, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useFolders } from "../context/FoldersContext";
import NewFolderModal from "../components/NewFolderModal";
import RowMenu from "../components/RowMenu";
import RenameModal from "../components/RenameModal";
import DownloadModal from "../components/DownloadModal";
import FilePreviewModal from "../components/FilePreviewModal";
import ShareModal from "../components/ShareModal";

const fmt = (b)=>{ if(b==null)return "—"; const U=["B","KB","MB","GB","TB"];let i=0,n=b;while(n>=1024&&i<U.length-1){n/=1024;i++;}return `${n.toFixed(n<10&&i?1:0)} ${U[i]}`; };

export default function FolderView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const folderId = id ?? null;

  const {
    folders, files,
    addFolder, addUploadedFiles, renameFolder, renameFile,
    moveFolderToBin, moveFileToBin, downloadByUrl, downloadFolderZip, showToast
  } = useFolders();

  // children of this folder
  const childFolders = useMemo(() => folders.filter(f => (f.parentId ?? null) === (folderId ?? null)), [folders, folderId]);
  const childFiles   = useMemo(() => files.filter(f => (f.parentId ?? null) === (folderId ?? null)), [files, folderId]);
  const items = useMemo(() => {
    const a = childFolders.map(f => ({ kind: "folder", ...f }));
    const b = childFiles.map(f => ({ kind: "file", ...f }));
    return [...a, ...b].sort((x,y)=>x.name.localeCompare(y.name));
  }, [childFolders, childFiles]);

  // breadcrumb
  const path = useMemo(() => {
    if (folderId == null) return [];
    const map = new Map(folders.map(f => [f.id, f]));
    const out = [];
    let cur = map.get(folderId);
    while (cur) { out.push(cur); cur = cur.parentId ? map.get(cur.parentId) : null; }
    return out.reverse();
  }, [folders, folderId]);

  // UI & uploads
  const [ctxFor, setCtxFor] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [downloadTarget, setDownloadTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);
  const [shareTarget, setShareTarget] = useState(null);
  const [newOpen, setNewOpen] = useState(false);

  const fileRef = useRef(null);
  const folderRef = useRef(null);

  const pickFiles = () => fileRef.current?.click();
  const pickFolder = () => folderRef.current?.click();
  const onPicked = (e) => {
    const added = addUploadedFiles(e.target.files, folderId);
    if (added.length) showToast(added.length===1?`Uploaded "${added[0].name}"`:`Uploaded ${added.length} items`);
    e.target.value = "";
  };

  const createSubfolder = (name) => {
    const f = addFolder(name, folderId);
    showToast(`Folder “${f.name}” created`);
    setNewOpen(false);
  };

  const handleRename = ({ id, name, kind }) => {
    if (kind === "folder") renameFolder(id, name); else renameFile(id, name);
    showToast(`Renamed to “${name}”`);
  };

  const moveToBin = (item) => {
    if (item.kind === "folder") moveFolderToBin(item.id); else moveFileToBin(item.id);
    showToast("Item moved to bin");
  };

  const handleDownload = async (item) => {
    if (!item) return;
    if (item.kind === "file") {
      if (item?.url) setDownloadTarget(item);
      else showToast("File data not available (re-upload in this session).", "error");
    } else if (item.kind === "folder") {
      await downloadFolderZip(item.id);
    }
  };

  return (
    <section className="space-y-4">
      <input ref={fileRef} type="file" multiple className="hidden" onChange={onPicked}/>
      <input ref={folderRef} type="file" webkitdirectory="true" directory="true" className="hidden" onChange={onPicked}/>

      {/* Breadcrumb */}
      <div className="text-sm flex items-center gap-1 flex-wrap">
        <Link to="/my-drive" className="hover:underline">My Drive</Link>
        {path.map(node => (
          <span key={node.id} className="flex items-center gap-1">
            <span>›</span>
            {node.id === folderId
              ? <span className="font-medium">{node.name}</span>
              : <Link to={`/folder/${node.id}`} className="hover:underline">{node.name}</Link>}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button className="px-3 py-1.5 rounded-xl border border-black/10 hover:bg-black/5" onClick={()=>setNewOpen(true)}>New folder</button>
        <button className="px-3 py-1.5 rounded-xl border border-black/10 hover:bg-black/5" onClick={pickFiles}>File upload</button>
        <button className="px-3 py-1.5 rounded-xl border border-black/10 hover:bg-black/5" onClick={pickFolder}>Folder upload</button>
      </div>

      {/* List */}
      <div className="rounded-xl border border-black/10 overflow-hidden">
        <div className="grid grid-cols-[1fr_160px_120px_48px] md:grid-cols-[1fr_200px_120px_48px] items-center px-3 h-12 bg-black/5">
          <div className="font-medium">Name</div>
          <div className="font-medium hidden md:block">Owner</div>
          <div className="font-medium hidden sm:block">File size</div>
          <div/>
        </div>

        {items.length === 0 && (
          <div className="p-10 text-center text-sm opacity-70">This folder is empty — use the “New” buttons above.</div>
        )}

        {items.map(item => (
          <div
            key={item.id}
            className="grid grid-cols-[1fr_160px_120px_48px] md:grid-cols-[1fr_200px_120px_48px] items-center px-3 h-12 border-t border-black/10 hover:bg-black/5"
            onDoubleClick={() => { if (item.kind === "file") setPreviewTarget(item); else navigate(`/folder/${item.id}`); }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl">{item.kind === "folder" ? "📁" : "📄"}</span>
              {item.kind === "folder" ? (
                <Link to={`/folder/${item.id}`} className="truncate hover:underline" title={item.name}>{item.name}</Link>
              ) : (
                <button className="truncate text-left hover:underline" onClick={() => setPreviewTarget(item)} title={item.name}>{item.name}</button>
              )}
            </div>
            <div className="opacity-80 hidden md:flex items-center gap-2"><span className="inline-flex h-6 w-6 rounded-full bg-black/10 items-center justify-center">👤</span>me</div>
            <div className="opacity-60 hidden sm:block">{item.kind === "file" ? fmt(item.size) : "—"}</div>
            <div className="relative">
              <button className="h-8 w-8 rounded-full hover:bg-black/10" onClick={() => setCtxFor(ctxFor === item.id ? null : item.id)}>⋮</button>
              {ctxFor === item.id && (
                <RowMenu
                  open
                  onClose={() => setCtxFor(null)}
                  onRename={() => setRenameTarget({ id: item.id, name: item.name, kind: item.kind })}
                  onMoveToBin={() => moveToBin(item)}
                  onDownload={() => handleDownload(item)}
                  onShare={() => setShareTarget(item)}
                  canDownload={item.kind === "file"}
                  canShare={item.kind === "file"}
                  item={item}
                  anchorClass="right-2 top-8 z-50"
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modals (same as your MyDrive) */}
      <NewFolderModal open={newOpen} onClose={()=>setNewOpen(false)} onCreate={createSubfolder}/>
      <RenameModal open={!!renameTarget} currentName={renameTarget?.name} onClose={()=>setRenameTarget(null)}
                   onConfirm={(name)=>{ if(renameTarget) handleRename({ ...renameTarget, name }); setRenameTarget(null); }}/>
      <DownloadModal open={!!downloadTarget} item={downloadTarget} onClose={()=>setDownloadTarget(null)} />
      <FilePreviewModal open={!!previewTarget} file={previewTarget} onClose={()=>setPreviewTarget(null)} />
      <ShareModal open={!!shareTarget} file={shareTarget} onClose={()=>setShareTarget(null)} />
    </section>
  );
}
