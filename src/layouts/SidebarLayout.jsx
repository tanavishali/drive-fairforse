import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "../components/Sidebar";
import Toast from "../components/Toast";
import SearchBar from "../components/SearchBar"; // ⬅️ use the new component

export default function SidebarLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  // close on ESC
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen flex bg-white text-black dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop sidebar (always visible ≥ md) & Mobile drawer (controlled) */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main area */}
      <main className="flex-1 min-w-0">
        <header className="h-14 border-b border-black/10 dark:border-white/10 flex items-center gap-3 px-4">
          {/* Hamburger for small screens */}
          <button
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            {/* simple hamburger icon */}
            <span className="block h-0.5 w-5 bg-current mb-1"></span>
            <span className="block h-0.5 w-5 bg-current mb-1"></span>
            <span className="block h-0.5 w-5 bg-current"></span>
          </button>

          {/* <div className="font-medium">Drive Routing</div> */}
          <SearchBar />  
        </header>

        <div className="p-4 md:p-6 max-w-5xl">
          <Outlet />
        </div>
      </main>

      <Toast />

      {/* Backdrop for the mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
