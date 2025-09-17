import { createPortal } from "react-dom";
import { useEffect, useMemo, useState } from "react";

export default function FilePreviewModal({ open, file, onClose }) {
  const [text, setText] = useState(null);
  const [err, setErr] = useState(null);

  const kind = useMemo(() => {
    if (!file?.mime) return "unknown";
    const t = file.mime.toLowerCase();

    if (t.startsWith("image/")) return "image";
    if (t.startsWith("video/")) return "video";
    if (t.startsWith("audio/")) return "audio";
    if (t === "application/pdf") return "pdf";
    if (t.startsWith("text/")) return "text";
    if (t.includes("json")) return "json";
    if (t.includes("xml")) return "text"; // treat as text for preview
    return "unknown";
  }, [file]);

  // Load text content when needed
  useEffect(() => {
    let canceled = false;
    setText(null);
    setErr(null);

    async function loadText() {
      try {
        const res = await fetch(file.url);
        const txt = await res.text();
        if (!canceled) setText(txt);
      } catch (e) {
        if (!canceled) setErr("Couldn't read this file as text.");
      }
    }

    if (open && file?.url && (kind === "text" || kind === "json")) {
      loadText();
    }
    return () => { canceled = true; };
  }, [open, file, kind]);

  if (!open || !file) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-5 bg-white dark:bg-zinc-900 border-b border-black/10 dark:border-white/10">
        <h2 className="text-xl font-semibold truncate">
          Preview – {file.name}
        </h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-2xl"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-auto bg-white dark:bg-zinc-900 flex items-center justify-center">
        {kind === "image" && file.url && (
          <img src={file.url} alt={file.name} className="max-h-[80vh] max-w-[90vw] object-contain rounded-lg shadow" />
        )}

        {kind === "video" && file.url && (
          <video src={file.url} controls className="max-h-[80vh] max-w-[90vw] rounded-lg shadow" />
        )}

        {kind === "audio" && file.url && (
          <audio src={file.url} controls className="w-full max-w-2xl" />
        )}

        {kind === "pdf" && file.url && (
          <iframe
            title={file.name || "pdf"}
            src={file.url}
            className="w-full h-full min-h-[80vh] min-w-[90vw] bg-white"
          />
        )}

        {(kind === "text" || kind === "json") && (
          <div className="w-full max-w-4xl mx-auto p-8">
            {err ? (
              <div className="text-red-600">{err}</div>
            ) : text == null ? (
              <div className="opacity-70">Loading…</div>
            ) : (
              <pre className="text-sm whitespace-pre-wrap break-words bg-black/5 dark:bg-white/5 p-4 rounded">{text}</pre>
            )}
          </div>
        )}

        {kind === "unknown" && (
          <div className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-300 h-[60vh]">
            <span className="text-6xl">📄</span>
            <p className="mt-2 mb-4">No preview available for this file type</p>
            {file.url ? (
              <a
                href={file.url}
                download={file.name || "download"}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline"
              >
                Download & Open {file.name || ""}
              </a>
            ) : (
              <div className="opacity-70">This file was uploaded in a previous session and has no data URL.</div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
