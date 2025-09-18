import { createContext, useContext, useMemo, useState, useEffect } from "react";
import axios from "axios";
import JSZip from "jszip";
import { useAuth } from "./AuthContext";

const Ctx = createContext(null);

/* ----------------------------- Normalizers ----------------------------- */

const normalizeFolder = (raw) => {
  if (!raw) return null;
  const id = raw.id || raw._id || String(raw.id || raw._id || "");
  return {
    id,
    name: raw.name ?? "Untitled folder",
    parentId: raw.parentId ?? null,
    createdAt: raw.createdAt ? Date.parse(raw.createdAt) : Date.now(),
    updatedAt: raw.updatedAt ? Date.parse(raw.updatedAt) : Date.now(),
    
    isDeleted: !!raw.isDeleted,
    share: raw.share || { access: "restricted", role: "viewer" },
    source: "created",
  };
};

const normalizeFile = (raw, apiBase) => {
  if (!raw) return null;
  const id = raw.id || raw._id || String(raw.id || raw._id || "");
  // Prefer server-provided URL; fall back to path if you serve files statically
  const cannedUrl =
    raw.url ||
    (raw.path ? `${apiBase.replace(/\/+$/, "")}/${String(raw.path).replace(/^\/+/, "")}` : undefined);
  return {
    id,
    parentId: raw.parentId ?? null,
    name: raw.filename || raw.name || "file",
    size: raw.filesize ?? raw.size ?? 0,
    mime: raw.mime || "application/octet-stream",
    url: cannedUrl,
    createdAt: raw.createdAt ? Date.parse(raw.createdAt) : Date.now(),
    updatedAt: raw.updatedAt ? Date.parse(raw.updatedAt) : Date.now(),
    lastModified: raw.lastModified ? Date.parse(raw.lastModified) : Date.now(),
    isDeleted: !!raw.isDeleted,
    share: raw.share || { access: "restricted", role: "viewer" },
    source: raw.source || "uploaded",
  };
};

/* ----------------------------- Provider ----------------------------- */

export function FoldersProvider({ children }) {
  const { token } = useAuth();

  const API_BASE =
    import.meta?.env?.VITE_API_BASE_URL?.replace(/\/+$/, "") ||
    "http://192.168.10.13:8081";

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  /* --------------------------- Storage quota --------------------------- */

  const DEFAULT_QUOTA = 3 * 1024 * 1024; // 3 MB default
  const [quotaBytes, setQuotaBytes] = useState(() => {
    try {
      const saved = Number(localStorage.getItem("quota:v1"));
      return Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_QUOTA;
    } catch {
      return DEFAULT_QUOTA;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("quota:v1", String(quotaBytes));
    } catch {}
  }, [quotaBytes]);

  /* ----------------------- Server-backed state ------------------------ */

  const [folders, setFolders] = useState([]); // include deleted; we filter later
  const [files, setFiles] = useState([]);     // include deleted; we filter later
  const [toast, setToast] = useState(null);
  const [activeFolderId, setActiveFolderId] = useState(null);

  const fetchFolders = async () => {
    if (!token) {
      setFolders([]);
      return;
    }
    try {
      const res = await axios.get(`${API_BASE}/api/folders/getAllFolders`, {
        headers: authHeaders,
      });
      const payload = Array.isArray(res.data?.data) ? res.data.data : res.data;
      const list = (payload || []).map((f) => normalizeFolder(f)).filter(Boolean);
      setFolders(list);
    } catch (err) {
      console.error("fetchFolders failed", err?.response?.data || err.message);
    }
  };

  const fetchFiles = async () => {
    if (!token) {
      setFiles([]);
      return;
    }
    try {
      // You said: basepath api/file -> /getallfiles
      const res = await axios.get(`${API_BASE}/api/file/getallfiles`, {
        headers: authHeaders,
      });
      const payload = Array.isArray(res.data?.data) ? res.data.data : res.data;
      const list = (payload || [])
        .map((f) => normalizeFile(f, API_BASE))
        .filter(Boolean);
      setFiles(list);
    } catch (err) {
      console.error("fetchFiles failed", err?.response?.data || err.message);
    }
  };

  const refreshAll = async () => {
    await Promise.allSettled([fetchFolders(), fetchFiles()]);
  };

  useEffect(() => {
    refreshAll();
  }, [token]);

  useEffect(() => {
    const handler = () => refreshAll();
    window.addEventListener("folders:refresh", handler);
    return () => window.removeEventListener("folders:refresh", handler);
  }, [token]);

  /* --------------------------- Derived views -------------------------- */

  const visibleFolders = useMemo(
    () => folders.filter((f) => !f.isDeleted),
    [folders]
  );
  const folderBin = useMemo(
    () => folders.filter((f) => !!f.isDeleted),
    [folders]
  );

  const visibleFiles = useMemo(() => files.filter((f) => !f.isDeleted), [files]);
  const filesBin = useMemo(() => files.filter((f) => !!f.isDeleted), [files]);
  
  // current usage (Drive only, not including bin)
  const usedBytes = useMemo(
    () => visibleFiles.reduce((sum, f) => sum + (f.size || 0), 0),
    [visibleFiles]
  );

  /* ------------------------------ Folders ----------------------------- */

  const addFolder = async (name, parentId = null) => {
    try {
      const res = await axios.post(
        `${API_BASE}/api/folders/create-folder`,
        { name: name?.trim() || "Untitled folder", parentId },
        { headers: { "Content-Type": "application/json", ...authHeaders } }
      );
      const created = normalizeFolder(res.data?.data || res.data);
      if (created) setFolders((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      console.error("addFolder failed", err?.response?.data || err.message);
      showToast("Failed to create folder.", "error");
      return null;
    }
  };

  const renameFolder = async (id, name) => {
    const nextName = name?.trim();
    if (!nextName) return;
    try {
      await axios.put(
        `${API_BASE}/api/folders/updateFolder/${id}`,
        { name: nextName },
        { headers: { "Content-Type": "application/json", ...authHeaders } }
      );
      setFolders((list) =>
        list.map((f) =>
          f.id === id ? { ...f, name: nextName, updatedAt: Date.now() } : f
        )
      );
    } catch (err) {
      console.error("renameFolder failed", err?.response?.data || err.message);
      showToast("Rename failed.", "error");
    }
  };

  // Soft delete to BIN
  // const moveFolderToBin = async (id) => {
  //   try {
  //     await axios.put(`${API_BASE}/api/folders/bin/${id}`, null, {
  //       headers: authHeaders,
  //     });
  //     await fetchFolders();
  //   } catch (err) {
  //     console.error("moveFolderToBin failed", err?.response?.data || err.message);
  //     showToast("Move to bin failed.", "error");
  //   }
  // };

const moveFolderToBin = async (id) => {
  try {
    await axios.put(`${API_BASE}/api/folders/bin/${id}`, null, {
      headers: authHeaders,
    });

    setFolders((list) =>
      list.map((f) =>
        f.id === id ? { ...f, isDeleted: true, updatedAt: Date.now() } : f
      )
    );

    // also mark files inside this folder
    setFiles((list) =>
      list.map((f) =>
        f.parentId === id ? { ...f, isDeleted: true, updatedAt: Date.now() } : f
      )
    );
  } catch (err) {
    console.error("moveFolderToBin failed", err?.response?.data || err.message);
    showToast("Move to bin failed.", "error");
  }
};

  // const restoreFolder = async (id) => {
  //   try {
  //     await axios.put(`${API_BASE}/api/folders/restore/${id}`, null, {
  //       headers: authHeaders,
  //     });
  //     await fetchFolders();
  //   } catch (err) {
  //     console.error("restoreFolder failed", err?.response?.data || err.message);
  //     showToast("Restore failed.", "error");
  //   }
  // };
const restoreFolder = async (id) => {
  try {
    await axios.put(`${API_BASE}/api/folders/restore/${id}`, null, {
      headers: authHeaders,
    });

    setFolders((list) =>
      list.map((f) =>
        f.id === id ? { ...f, isDeleted: false, updatedAt: Date.now() } : f
      )
    );

    setFiles((list) =>
      list.map((f) =>
        f.parentId === id ? { ...f, isDeleted: false, updatedAt: Date.now() } : f
      )
    );
  } catch (err) {
    console.error("restoreFolder failed", err?.response?.data || err.message);
    showToast("Restore failed.", "error");
  }
};
const deleteFolderForever = async (id) => {
  try {
    await axios.delete(`${API_BASE}/api/folders/permanent/${id}`, {
      headers: authHeaders,
    });

    // remove from state
    setFolders((list) => list.filter((f) => f.id !== id));
    setFiles((list) => list.filter((f) => f.parentId !== id));

    showToast("Folder permanently deleted.", "success");
  } catch (err) {
    console.error("deleteFolderForever failed", err?.response?.data || err.message);
    showToast("Permanent delete failed.", "error");
  }
};


  /* -------------------------------- Files ----------------------------- */

  // Upload 1 file
  const uploadOne = async (file, parentId = null) => {
    const fd = new FormData();
    // Your route uses multer "upload" — usually expects "file" field
    fd.append("file", file);
    if (parentId) fd.append("parentId", parentId);

    const res = await axios.post(`${API_BASE}/api/file/upload`, fd, {
      headers: {
        ...authHeaders,
        "Content-Type": "multipart/form-data",
      },
    });
    return normalizeFile(res.data?.data || res.data, API_BASE);
  };

  // Upload many; also supports folder uploads (webkitRelativePath)
  const addUploadedFiles = async (fileList, baseParentId = null) => {
    const picked = Array.from(fileList || []);
    if (!picked.length) return [];

    // quota check
    const bytesToAdd = picked.reduce((s, f) => s + (f?.size || 0), 0);
    if (usedBytes + bytesToAdd > quotaBytes) {
      showToast("Storage is full. Please get more storage to upload.", "error");
      return [];
    }

    // if any has nested path, we create missing folders before upload
    const hasNested = picked.some(
      (f) => (f.webkitRelativePath || "").split("/").filter(Boolean).length > 1
    );

    const createdFiles = [];

    if (!hasNested) {
      // simple multi-file upload to baseParentId
      for (const f of picked) {
        try {
          const one = await uploadOne(f, baseParentId);
          if (one) createdFiles.push(one);
        } catch (err) {
          console.error("upload failed", err?.response?.data || err.message);
        }
      }
      await fetchFiles();
      return createdFiles;
    }

    // nested: ensure folder chain exists on server
    const ensureCache = new Map(); // key: `${pid}|${name}` -> folderId

    const findExisting = (pid, name) =>
      visibleFolders.find(
        (f) => (f.parentId ?? null) === (pid ?? null) && f.name === name
      )?.id;

    const ensureFolderId = async (pid, name) => {
      const key = `${pid ?? "root"}|${name}`;
      if (ensureCache.has(key)) return ensureCache.get(key);

      let id = findExisting(pid, name);
      if (!id) {
        const created = await addFolder(name, pid ?? null);
        id = created?.id;
        // local state already updated in addFolder
      }
      if (id) ensureCache.set(key, id);
      return id;
    };

    for (const file of picked) {
      const parts = (file.webkitRelativePath || file.name).split("/").filter(Boolean);
      const dirParts = parts.slice(0, -1);
      const filename = parts[parts.length - 1];

      let pid = baseParentId ?? null;
      for (const seg of dirParts) {
        // eslint-disable-next-line no-await-in-loop
        pid = await ensureFolderId(pid, seg);
      }

      const fLike = new File([file], filename, { type: file.type, lastModified: file.lastModified });
      try {
        // eslint-disable-next-line no-await-in-loop
        const created = await uploadOne(fLike, pid ?? null);
        if (created) createdFiles.push(created);
      } catch (err) {
        console.error("upload nested failed", err?.response?.data || err.message);
      }
    }

    await refreshAll();
    return createdFiles;
  };

  const renameFile = async (id, name) => {
    const next = name?.trim();
    if (!next) return;
    try {
      await axios.put(
        `${API_BASE}/api/file/rename/${id}`,
        { filename: next },
        { headers: { "Content-Type": "application/json", ...authHeaders } }
      );
      setFiles((list) =>
        list.map((f) => (f.id === id ? { ...f, name: next, updatedAt: Date.now() } : f))
      );
    } catch (err) {
      console.error("renameFile failed", err?.response?.data || err.message);
      showToast("Rename failed.", "error");
    }
  };

  // Soft delete → bin
  const moveFileToBin = async (id) => {
    try {
      await axios.put(`${API_BASE}/api/file/bin/${id}`, null, { headers: authHeaders });
      await fetchFiles();
    } catch (err) {
      console.error("moveFileToBin failed", err?.response?.data || err.message);
      showToast("Move to bin failed.", "error");
    }
  };

  const restoreFile = async (id) => {
    try {
      await axios.put(`${API_BASE}/api/file/restore/${id}`, null, {
        headers: authHeaders,
      });
      await fetchFiles();
    } catch (err) {
      console.error("restoreFile failed", err?.response?.data || err.message);
      showToast("Restore failed.", "error");
    }
  };

  const deleteFileForever = async (id) => {
    try {
      await axios.delete(`${API_BASE}/api/file/permanent/${id}`, {
        headers: authHeaders,
      });
      await fetchFiles();
    } catch (err) {
      console.error("deleteFileForever failed", err?.response?.data || err.message);
      showToast("Permanent delete failed.", "error");
    }
  };

  const setFileShare = async (id, nextShare) => {
    try {
      await axios.put(`${API_BASE}/api/file/${id}/share`, nextShare, {
        headers: { "Content-Type": "application/json", ...authHeaders },
      });
      setFiles((list) =>
        list.map((f) =>
          f.id === id ? { ...f, share: { ...(f.share || {}), ...nextShare } } : f
        )
      );
    } catch (err) {
      console.error("setFileShare failed", err?.response?.data || err.message);
      showToast("Share update failed.", "error");
    }
  };

  // Optional if your API supports folder share too; otherwise this is client-only
  const setFolderShare = (id, nextShare) =>
    setFolders((list) =>
      list.map((f) =>
        f.id === id ? { ...f, share: { ...(f.share || {}), ...nextShare } } : f
      )
    );

  /* -------------------------------- Bin ops --------------------------- */

  const deleteForever = async (kind, id) => {
    if (kind === "folder") return deleteFolderForever(id);
    return deleteFileForever(id);
  };

  const emptyBin = async () => {
    const ops = [
      ...folderBin.map((f) => deleteFolderForever(f.id)),
      ...filesBin.map((f) => deleteFileForever(f.id)),
    ];
    await Promise.allSettled(ops);
    await refreshAll();
  };

  /* --------------------------- Navigation helpers --------------------- */

  const getChildren = (folderId = null) => {
    const childFolders = visibleFolders.filter(
      (f) => (f.parentId ?? null) === (folderId ?? null)
    );
    const childFiles = visibleFiles.filter(
      (f) => (f.parentId ?? null) === (folderId ?? null)
    );
    return { childFolders, childFiles };
  };

  const getPath = (folderId = null) => {
    if (folderId == null) return [];
    const map = new Map(visibleFolders.map((f) => [f.id, f]));
    const path = [];
    let cur = map.get(folderId);
    while (cur) {
      path.push(cur);
      cur = cur.parentId ? map.get(cur.parentId) : null;
    }
    return path.reverse();
  };

  /* ----------------------------- Downloads ---------------------------- */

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
    const root = visibleFolders.find((f) => f.id === folderId);
    if (!root) {
      showToast("Folder not found", "error");
      return;
    }

    const zip = new JSZip();

    const buildPath = (itemName, parentId) => {
      const parts = [itemName];
      let pid = parentId ?? null;
      while (pid) {
        const pf = visibleFolders.find((f) => f.id === pid);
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
          /* skip unreadable */
        }
      }
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    downloadByUrl(url, `${root.name}.zip`);
  };

  /* ------------------------------- Toast ------------------------------ */

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2200);
  };

  /* ----------------------------- Clean up ----------------------------- */

  const cleanUpSpace = async () => {
    // Remove EVERYTHING: permanently delete all files/folders (including bin)
    const ops = [
      ...visibleFiles.map((f) => deleteFileForever(f.id)),
      ...filesBin.map((f) => deleteFileForever(f.id)),
      ...visibleFolders.map((f) => deleteFolderForever(f.id)),
      ...folderBin.map((f) => deleteFolderForever(f.id)),
    ];
    await Promise.allSettled(ops);
    await refreshAll();
    showToast("All Drive items removed.");
  };

  /* ------------------------------- Value ------------------------------ */

  const value = useMemo(
    () => ({
      // state
      folders: visibleFolders,
      files: visibleFiles,
      folderBin,
      filesBin,

      // storage
      quotaBytes,
      usedBytes,
      addStoragePlan: (extra) => {
        setQuotaBytes((q) => q + extra);
        showToast("Storage upgraded.");
      },

      // folders (server)
      addFolder,
      renameFolder,
      moveFolderToBin,
      restoreFolder,

      // files (server)
      addUploadedFiles, // upload
      renameFile,
      moveFileToBin,
      restoreFile,

      // shares
      setFileShare,
      setFolderShare,

      // bin
      deleteForever,
      emptyBin,

      // navigation helpers
      getChildren,
      getPath,

      // download
      downloadByUrl,
      downloadFolderZip,

      // ui
      toast,
      showToast,

      // misc
      cleanUpSpace,
      activeFolderId,
      setActiveFolderId,

      // manual refresh
      fetchFolders,
      fetchFiles,
      refreshAll,
    }),
    [
      visibleFolders,
      visibleFiles,
      folderBin,
      filesBin,
      quotaBytes,
      usedBytes,
      toast,
      activeFolderId,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFolders() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFolders must be used within <FoldersProvider>");
  return v;
}
