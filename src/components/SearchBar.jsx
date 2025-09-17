import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useFolders } from "../context/FoldersContext";
import { FiSearch, FiX } from "react-icons/fi";
import { TbAdjustmentsHorizontal } from "react-icons/tb";

/**
 * Drive-like header search with dropdown suggestions.
 * - Debounced filter across folders & files (name + path)
 * - Keyboard nav: ↑/↓ select, Enter to open, Esc to close/clear
 * - “All results” button can navigate to /search?q=...
 */
export default function SearchBar({ showFiltersButton = true, gotoAllResults = true }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { folders, files } = useFolders();

  // controlled input; sync with ?q in URL if present
  const [q, setQ] = useState("");
  useEffect(() => setQ(params.get("q") || ""), [params]);

  // dropdown UI state
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const boxRef = useRef(null);
  const listRef = useRef(null);

  // --- search (simple client-side) ---
  const normalized = q.trim().toLowerCase();

  // light debounce
  const [debounced, setDebounced] = useState(normalized);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(normalized), 120);
    return () => clearTimeout(t);
  }, [normalized]);

  const results = useMemo(() => {
    if (!debounced) return [];
    const inText = (s = "") => s.toLowerCase().includes(debounced);

    const folderHits = folders
      .filter((f) => inText(f.name))
      .map((f) => ({ kind: "folder", id: f.id, name: f.name, path: "", icon: "📁" }));

    const fileHits = files
      .filter((f) => inText(f.name) || inText(f.path))
      .map((f) => ({
        kind: "file",
        id: f.id,
        name: f.name,
        path: f.path || "",
        size: f.size,
        icon: "📄",
      }));

    // rank: startsWith gets a small boost; otherwise by name length
    const score = (r) => {
      const n = r.name.toLowerCase();
      let s = 0;
      if (n.startsWith(debounced)) s += 50;
      s += Math.max(0, 40 - n.length);
      return s;
    };

    return [...folderHits, ...fileHits].sort((a, b) => score(b) - score(a)).slice(0, 8);
  }, [debounced, folders, files]);

  // open/close
  useEffect(() => setOpen(!!q && results.length > 0), [q, results.length]);

  // outside click to close
  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
        setActiveIdx(0);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const openResult = (item) => {
    if (!item) return;
    if (item.kind === "folder") navigate(`/folder/${item.id}`);
    else navigate(`/my-drive?preview=${encodeURIComponent(item.id)}`);
    setOpen(false);
  };

  const onEnter = () => {
    if (results[activeIdx]) {
      openResult(results[activeIdx]);
    } else if (gotoAllResults && q.trim()) {
      navigate(`/search?q=${encodeURIComponent(q.trim())}`);
      setOpen(false);
    }
  };

  const onKeyDown = (e) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % Math.max(1, results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + Math.max(1, results.length)) % Math.max(1, results.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      onEnter();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={boxRef} className="relative w-full max-w-3xl">
      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60 pointer-events-none" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => q && setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search in Drive"
        className="h-10 w-full rounded-full bg-black/5 dark:bg-white/10 pl-10 pr-20 outline-none
                   focus:ring-2 focus:ring-blue-300/60 dark:focus:ring-blue-500/40"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls="search-suggestions"
      />

      {/* right-side buttons */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {!!q && (
          <button
            aria-label="Clear"
            className="h-7 w-7 rounded-full inline-flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10"
            onClick={() => {
              setQ("");
              setOpen(false);
              setActiveIdx(0);
            }}
          >
            <FiX />
          </button>
        )}
       
      </div>

      {/* suggestions dropdown */}
      {open && results.length > 0 && (
        <div
          id="search-suggestions"
          ref={listRef}
          className="absolute z-50 mt-2 w-full rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-xl overflow-hidden"
          role="listbox"
        >
         

          <ul>
            {results.map((r, idx) => (
              <li key={`${r.kind}:${r.id}`}>
                <button
                  role="option"
                  aria-selected={idx === activeIdx}
                  className={`w-full text-left px-3 py-2 flex items-center gap-3 hover:bg-black/5 dark:hover:bg-white/10 ${
                    idx === activeIdx ? "bg-black/5 dark:bg-white/10" : ""
                  }`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => openResult(r)}
                >
                  <span className="text-xl w-6 text-center">{r.icon}</span>
                  <div className="min-w-0">
                    <div className="truncate font-medium">{r.name}</div>
                    {!!r.path && <div className="text-xs opacity-60 truncate">{r.path}</div>}
                  </div>
                  <div className="ml-auto text-xs opacity-60">{r.kind}</div>
                </button>
              </li>
            ))}
          </ul>

        </div>
      )}
    </div>
  );
}
