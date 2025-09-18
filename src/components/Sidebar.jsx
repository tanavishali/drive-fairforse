import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import NewMenu from "./NewMenu";
import NewFolderModal from "./NewFolderModal";
import { useFolders } from "../context/FoldersContext";
import { FaHome } from "react-icons/fa";
import { FaGoogleDrive } from "react-icons/fa";
import { IoIosTime } from "react-icons/io";
import { IoStar } from "react-icons/io5";
import { RiDeleteBin4Fill } from "react-icons/ri";
import { GrStorage } from "react-icons/gr";
import { FiLogOut } from "react-icons/fi";

const links = [
  { to: "/", label: "Home", end: true, icon:<FaHome />
 },
  { to: "/my-drive", label: "My Drive", icon:<FaGoogleDrive />
 },
  { to: "/recent", label: "Recent", icon: <IoIosTime />
 },
  { to: "/starred", label: "Starred", icon: <IoStar />
 },
  { to: "/bin", label: "Bin", icon:<RiDeleteBin4Fill />
 },
  { to: "/storage", label: "Storage", icon: <GrStorage />
},
];

// Small helper for pretty sizes
const human = (b) => {
  if (b == null) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let idx = 0;
  let n = b;
  while (n >= 1024 && idx < units.length - 1) { n /= 1024; idx++; }
  return `${n.toFixed(n < 10 && idx ? 1 : 0)} ${units[idx]}`;
};

/**
 * Props:
 * - mobileOpen: boolean (drawer open on small screens)
 * - setMobileOpen: fn(boolean)
 */
export default function Sidebar({ mobileOpen = false, setMobileOpen = () => {} }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);

  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);

  const {
    addFolder,
    addUploadedFiles,
    showToast,
    activeFolderId, // current folder (null = root)
    // ⬇️ pull storage numbers from context
    usedBytes,
    quotaBytes,
  } = useFolders();

  const navigate = useNavigate();

  // Close drawer on nav (mobile)
  const onNavClick = () => setMobileOpen(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setMobileOpen]);

  // New folder (in current folder)
  const openNewFolder = () => { setMenuOpen(false); setShowNewFolder(true); };

  const createFolder = (name) => {
    const folder = addFolder(name, activeFolderId);
    showToast(`Folder “${folder.name}” created`);
    setShowNewFolder(false);
    setMobileOpen(false);
    navigate(`/folder/${folder.id}`);
  };

  // Uploads (into current folder)
  const pickFiles = () => fileInputRef.current?.click();
  const pickFolder = () => folderInputRef.current?.click();

  const onFilesPicked = (e) => {
    const added = addUploadedFiles(e.target.files, activeFolderId);
    if (added.length) {
      showToast(added.length === 1 ? `Uploaded "${added[0].name}"` : `Uploaded ${added.length} items`);
      if (activeFolderId) navigate(`/folder/${activeFolderId}`); else navigate("/my-drive");
      setMobileOpen(false);
    }
    e.target.value = "";
  };

  // Storage UI numbers
  const { pctUsed, barColorClass } = useMemo(() => {
    const pct = Math.min(100, (usedBytes / (quotaBytes || 1)) * 100);
    // color nudge when you’re running hot
    const color =
      pct >= 95 ? "bg-red-500" :
      pct >= 80 ? "bg-yellow-500" :
      "bg-black/40 dark:bg-white/40";
    return { pctUsed: pct, barColorClass: color };
  }, [usedBytes, quotaBytes]);

  // drawer animation
  const drawer = { hidden: { x: "-100%" }, show: { x: 0 }, exit: { x: "-100%" } };

  return (
    <>
      {/* Desktop */}
      <aside className="hidden md:flex h-screen sticky top-0 w-64 border-r border-black/10 dark:border-white/10 bg-white dark:bg-zinc-950 flex-col">
        <SidebarBody
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          showNewFolder={showNewFolder}
          setShowNewFolder={setShowNewFolder}
          openNewFolder={openNewFolder}
          createFolder={createFolder}
          onNavClick={onNavClick}
          fileInputRef={fileInputRef}
          folderInputRef={folderInputRef}
          onFilesPicked={onFilesPicked}
          pickFiles={pickFiles}
          pickFolder={pickFolder}
          // storage props
          usedBytes={usedBytes}
          quotaBytes={quotaBytes}
          pctUsed={pctUsed}
          barColorClass={barColorClass}
        />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            className="fixed z-50 inset-y-0 left-0 w-72 max-w-[85vw] md:hidden border-r border-black/10 dark:border-white/10 bg-white dark:bg-zinc-950 flex flex-col"
            variants={drawer}
            initial="hidden"
            animate="show"
            exit="exit"
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            role="dialog"
            aria-modal="true"
          >
            <SidebarBody
              menuOpen={menuOpen}
              setMenuOpen={setMenuOpen}
              showNewFolder={showNewFolder}
              setShowNewFolder={setShowNewFolder}
              openNewFolder={openNewFolder}
              createFolder={createFolder}
              onNavClick={onNavClick}
              fileInputRef={fileInputRef}
              folderInputRef={folderInputRef}
              onFilesPicked={onFilesPicked}
              pickFiles={pickFiles}
              pickFolder={pickFolder}
              // storage props
              usedBytes={usedBytes}
              quotaBytes={quotaBytes}
              pctUsed={pctUsed}
              barColorClass={barColorClass}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarBody({
  menuOpen, setMenuOpen,
  showNewFolder, setShowNewFolder,
  openNewFolder, createFolder,
  onNavClick,
  fileInputRef, folderInputRef, onFilesPicked,
  pickFiles, pickFolder,
  // storage props
  usedBytes, quotaBytes, pctUsed, barColorClass,
}) {
  return (
    <>
      {/* hidden inputs */}
      <input ref={fileInputRef} type="file" multiple className="hidden" onChange={onFilesPicked} />
      <input ref={folderInputRef} type="file" webkitdirectory="true" directory="true" className="hidden" onChange={onFilesPicked} />

      {/* header + New */}
      <div className="px-4 pt-4 pb-3">
        <div className="h-10 flex items-center font-semibold">Drive</div>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setMenuOpen((v) => !v)}
          className="mt-2 w-full flex items-center gap-3 rounded-2xl border border-black/10 dark:border-white/10 px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10 transition"
        >
          <span className="text-xl leading-none">＋</span>
          <span className="font-medium">New</span>
        </motion.button>

        {/* popover */}
        <div className="relative">
          <div className="absolute left-0 top-2 z-50">
            <AnimatePresence>
              {menuOpen && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                  <NewMenu
                    open
                    onClose={() => setMenuOpen(false)}
                    onNewFolder={openNewFolder}
                    onFileUpload={pickFiles}
                    onFolderUpload={pickFolder}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* nav */}
      <nav className="px-2 space-y-1 pb-4 overflow-y-auto">
        {links.map((navItem) => (
          <NavLink
            key={navItem.to}
            to={navItem.to}
            end={navItem.end}
            onClick={onNavClick}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2 transition
               ${isActive ? "bg-blue-100 text-blue-900 dark:bg-blue-900/30 dark:text-blue-100" : "hover:bg-black/5 dark:hover:bg-white/10"}`
            }
          >
            <span className="w-5 text-center">{navItem.icon}</span>
            <span className="truncate">{navItem.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* storage footer */}
      <div className="px-4 mt-auto pb-4">
        <div className="h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden" aria-label="Storage used">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pctUsed.toFixed(1)}%` }}
            transition={{ type: "spring", stiffness: 80, damping: 15 }}
            className={`h-full rounded-full ${barColorClass}`}
          />
        </div>
        <div className="mt-2 text-xs opacity-70">
          {human(usedBytes)} of {human(quotaBytes)} used
        </div>
      </div>
<div className="px-4 pb-6">
        <button
          className="w-full flex items-center gap-3 rounded-xl px-3 py-2 bg-red-500 text-white hover:bg-red-600 transition"
        >
          <FiLogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
      {/* new folder modal */}
      <div className="z-50">
        <NewFolderModal open={showNewFolder} onClose={() => setShowNewFolder(false)} onCreate={createFolder} />
      </div>
    </>
  );
}
