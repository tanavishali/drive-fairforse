import { createContext, useContext, useMemo, useState, useEffect } from "react";
import JSZip from "jszip"; // for zipping folders

const Ctx = createContext(null);

export function FoldersProvider({ children }) {
  // ---------- State (with graceful migration to parentId=null) ----------
  const [folders, setFolders] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem("folders:v1")) || [];
      return v.map((f) => ("parentId" in f ? f : { ...f, parentId: null }));
    } catch {
      return [];
    }
  });

  const [folderBin, setFolderBin] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("folders:bin:v1")) || [];
    } catch {
      return [];
    }
  });

  const [files, setFiles] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem("files:v1")) || [];
      return v.map((f) => ("parentId" in f ? f : { ...f, parentId: null }));
    } catch {
      return [];
    }
  });

  const [filesBin, setFilesBin] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("files:bin:v1")) || [];
    } catch {
      return [];
    }
  });

  // ---------- Storage quota (persisted) ----------
  const DEFAULT_QUOTA = 3 * 1024 * 1024; // 3 MB default (you can change)
  const [quotaBytes, setQuotaBytes] = useState(() => {
    try {
      const saved = Number(localStorage.getItem("quota:v1"));
      return Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_QUOTA;
    } catch {
      return DEFAULT_QUOTA;
    }
  });
  
  useEffect(() => {
    localStorage.setItem("quota:v1", String(quotaBytes));
  }, [quotaBytes]);

  // current usage (Drive only, not including bin)
  const usedBytes = useMemo(
    () => files.reduce((sum, f) => sum + (f?.size || 0), 0),
    [files]
  );

  const [toast, setToast] = useState(null);

  // ---------- Persist other state ----------
  useEffect(() => { localStorage.setItem("folders:v1", JSON.stringify(folders)); }, [folders]);
  useEffect(() => { localStorage.setItem("folders:bin:v1", JSON.stringify(folderBin)); }, [folderBin]);
  useEffect(() => { localStorage.setItem("files:v1", JSON.stringify(files)); }, [files]);
  useEffect(() => { localStorage.setItem("files:bin:v1", JSON.stringify(filesBin)); }, [filesBin]);

  // ---------- Folder ops ----------
  const addFolder = (name, parentId = null) => {
    const id = crypto?.randomUUID?.() ?? String(Date.now());
    const folder = {
      id,
      parentId,
      name: name?.trim() || "Untitled folder",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      share: { access: "restricted", role: "viewer" },
    };
    setFolders((f) => [folder, ...f]);
    return folder;
  };

  const renameFolder = (id, name) =>
    setFolders((list) =>
      list.map((f) =>
        f.id === id ? { ...f, name: name.trim() || f.name, updatedAt: Date.now() } : f
      )
    );

  const moveFolderToBin = (id) => {
    setFolders((list) => {
      const f = list.find((x) => x.id === id);
      if (!f) return list;
      setFolderBin((b) => [{ ...f, deletedAt: Date.now() }, ...b.filter((x) => x.id !== id)]);
      return list.filter((x) => x.id !== id);
    });
  };

  // ---------- File ops (with QUOTA ENFORCEMENT) ----------
  const addUploadedFiles = (fileList, baseParentId = null) => {
    const picked = Array.from(fileList || []);
    if (!picked.length) return [];

    // total bytes to add (even works for nested folder uploads)
    const bytesToAdd = picked.reduce((s, f) => s + (f?.size || 0), 0);

    // hard block if upload would exceed quota
    if (usedBytes + bytesToAdd > quotaBytes) {
      showToast("Storage is full. Please get more storage to upload.", "error");
      return [];
    }

    const now = Date.now();
    const anyNested = picked.some(
      (f) => (f.webkitRelativePath || "").split("/").filter(Boolean).length > 1
    );

    if (!anyNested) {
      const toAdd = picked.map((f) => ({
        id: crypto?.randomUUID?.() ?? `${now}-${f.name}-${Math.random().toString(36).slice(2, 6)}`,
        parentId: baseParentId ?? null,
        name: f.name,
        size: f.size ?? 0,
        mime: f.type || "application/octet-stream",
        createdAt: now,
        updatedAt: now,
        lastModified: f.lastModified || now,
        path: f.webkitRelativePath || f.name,
        url: URL.createObjectURL(f),
        share: { access: "restricted", role: "viewer" },
      }));
      setFiles((prev) => [...toAdd, ...prev]);
      return toAdd;
    }

    // -------- Folder upload (build hierarchy) --------
    const cache = new Map();
    const newFolders = [];
    const newFiles = [];

    const findExisting = (pid, name) =>
      folders.find((f) => (f.parentId ?? null) === (pid ?? null) && f.name === name)?.id;

    const ensureFolder = (parentId, name) => {
      const key = `${parentId ?? "root"}|${name}`;
      if (cache.has(key)) return cache.get(key);
      const existingId = findExisting(parentId, name);
      if (existingId) {
        cache.set(key, existingId);
        return existingId;
      }
      const id =
        crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      newFolders.push({
        id,
        parentId: parentId ?? null,
        name: name?.trim() || "Untitled folder",
        createdAt: now,
        updatedAt: now,
        share: { access: "restricted", role: "viewer" },
      });
      cache.set(key, id);
      return id;
    };

    picked.forEach((f) => {
      const rel = (f.webkitRelativePath || f.name).split("/").filter(Boolean);
      const dirs = rel.slice(0, -1);
      const fileName = rel[rel.length - 1];

      let currentParent = baseParentId ?? null;
      for (const seg of dirs) currentParent = ensureFolder(currentParent, seg);

      newFiles.push({
        id: crypto?.randomUUID?.() ?? `${now}-${fileName}-${Math.random().toString(36).slice(2, 6)}`,
        parentId: currentParent ?? null,
        name: fileName,
        size: f.size ?? 0,
        mime: f.type || "application/octet-stream",
        createdAt: now,
        updatedAt: now,
        lastModified: f.lastModified || now,
        path: f.webkitRelativePath || f.name,
        url: URL.createObjectURL(f),
        share: { access: "restricted", role: "viewer" },
      });
    });

    if (newFolders.length) setFolders((prev) => [...newFolders, ...prev]);
    if (newFiles.length) setFiles((prev) => [...newFiles, ...prev]);

    return newFiles;
  };

  const renameFile = (id, name) =>
    setFiles((list) =>
      list.map((f) =>
        f.id === id ? { ...f, name: name.trim() || f.name, updatedAt: Date.now() } : f
      )
    );

  const moveFileToBin = (id) => {
    setFiles((list) => list.filter((x) => x.id !== id));
    setFilesBin((bin) => [...bin, files.find((x) => x.id === id)]);
  };

  // ---------- Share ops ----------
  const setFileShare = (id, nextShare) =>
    setFiles((list) =>
      list.map((f) =>
        f.id === id
          ? { ...f, share: { ...f.share, ...nextShare }, updatedAt: Date.now() }
          : f
      )
    );

  const setFolderShare = (id, nextShare) =>
    setFolders((list) =>
      list.map((f) =>
        f.id === id
          ? { ...f, share: { ...(f.share || {}), ...nextShare }, updatedAt: Date.now() }
          : f
      )
    );

  // ---------- Bin ops ----------
  const restoreFolder = (id) => {
    setFolderBin((bin) => {
      const item = bin.find((x) => x.id === id);
      if (!item) return bin;
      setFolders((list) =>
        list.some((f) => f.id === id)
          ? list
          : [{ ...item, deletedAt: undefined, updatedAt: Date.now() }, ...list]
      );
      return bin.filter((x) => x.id !== id);
    });
  };

  const restoreFile = (id) => {
    setFilesBin((bin) => {
      const item = bin.find((x) => x.id === id);
      if (!item) return bin;
      setFiles((list) =>
        list.some((f) => f.id === id)
          ? list
          : [{ ...item, deletedAt: undefined, updatedAt: Date.now() }, ...list]
      );
      return bin.filter((x) => x.id !== id);
    });
  };

  const deleteForever = (kind, id) => {
    if (kind === "folder") {
      setFolderBin((bin) => bin.filter((x) => x.id !== id));
    } else {
      setFilesBin((bin) => {
        const item = bin.find((x) => x.id === id);
        try {
          if (item?.url) URL.revokeObjectURL(item.url);
        } catch {}
        return bin.filter((x) => x.id !== id);
      });
    }
  };

  const emptyBin = () => {
    try {
      filesBin.forEach((f) => {
        if (f?.url) URL.revokeObjectURL(f.url);
      });
    } catch {}
    setFolderBin([]);
    setFilesBin([]);
  };

  // ---------- Nested helpers ----------
  const getChildren = (folderId = null) => {
    const childFolders = folders.filter(
      (f) => (f.parentId ?? null) === (folderId ?? null)
    );
    const childFiles = files.filter((f) => (f.parentId ?? null) === (folderId ?? null));
    return { childFolders, childFiles };
  };

  const getPath = (folderId = null) => {
    if (folderId == null) return [];
    const map = new Map(folders.map((f) => [f.id, f]));
    const path = [];
    let cur = map.get(folderId);
    while (cur) {
      path.push(cur);
      cur = cur.parentId ? map.get(cur.parentId) : null;
    }
    return path.reverse();
  };

  // ---------- Download helpers ----------
  const downloadByUrl = (url, name = "download") => {
    if (!url) {
      showToast("No download data available", "error");
      return;
    }
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const downloadFolderZip = async (folderId) => {
    const root = folders.find((f) => f.id === folderId);
    if (!root) {
      showToast("Folder not found", "error");
      return;
    }

    const zip = new JSZip();

    const buildPath = (itemName, parentId) => {
      const parts = [itemName];
      let pid = parentId ?? null;
      while (pid) {
        const pf = folders.find((f) => f.id === pid);
        if (!pf) break;
        parts.unshift(pf.name);
        pid = pf.parentId ?? null;
      }
      return parts.join("/");
    };

    const stack = [root];
    while (stack.length) {
      const current = stack.pop();
      const { childFolders, childFiles } = getChildren(current.id);

      childFolders.forEach((sf) => stack.push(sf));

      for (const file of childFiles) {
        if (!file.url) continue;
        try {
          const blob = await fetch(file.url).then((r) => r.blob());
          const filePath = buildPath(file.name, file.parentId);
          zip.file(filePath, blob);
        } catch {
          // skip unreadable
        }
      }
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    downloadByUrl(url, `${root.name}.zip`);
  };

  // ---------- Toast ----------
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2200);
  };

  // ---------- Clean up everything (Drive + Bin) ----------
  const cleanUpSpace = () => {
    try {
      files.forEach((f) => f?.url && URL.revokeObjectURL(f.url));
      filesBin.forEach((f) => f?.url && URL.revokeObjectURL(f.url));
    } catch {}

    setFolders([]);
    setFiles([]);
    setFolderBin([]);
    setFilesBin([]);

    try {
      localStorage.removeItem("folders:v1");
      localStorage.removeItem("files:v1");
      localStorage.removeItem("folders:bin:v1");
      localStorage.removeItem("files:bin:v1");
    } catch {}

    showToast("All Drive items removed.");
  };

  // ---------- Buy/upgrade storage ----------
  const addStoragePlan = (extraBytes) => {
    setQuotaBytes((q) => q + extraBytes);
    showToast("Storage upgraded.");
  };

  const value = useMemo(
    () => ({
      // data
      folders,
      files,
      folderBin,
      filesBin,
      // storage
      quotaBytes,
      usedBytes,
      addStoragePlan,
      // folder ops
      addFolder,
      renameFolder,
      moveFolderToBin,
      restoreFolder,
      // file ops
      addUploadedFiles,
      renameFile,
      moveFileToBin,
      restoreFile,
      // share
      setFileShare,
      setFolderShare,
      // bin ops
      deleteForever,
      emptyBin,
      // nested helpers
      getChildren,
      getPath,
      // download
      downloadByUrl,
      downloadFolderZip,
      // ui
      toast,
      showToast,
      // maintenance
      cleanUpSpace,
    }),
    [folders, files, folderBin, filesBin, quotaBytes, usedBytes, toast]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFolders() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFolders must be used within <FoldersProvider>");
  return v;
}
