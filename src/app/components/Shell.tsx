"use client";

import Header from "./Header";
import SidebarWrapper from "./SidebarWrapper";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/providers/AuthProvider";
import { useSidebarState } from "@/hooks/useSidebarState";
import { Menu } from "lucide-react";
import LoadingSpinner from "./LoadingSpinner";

export default function Shell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { isOpen, toggleSidebar } = useSidebarState(true);

  // ---- 1️⃣ While loading, always show spinner ----
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner />
      </div>
    );
  }

  // ---- 2️⃣ If not authenticated, show only the page content (login/signup) ----
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50">
        {children}
      </main>
    );
  }

  // ---- 3️⃣ Authenticated state: show full dashboard shell ----
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="sidebar"
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-64 bg-slate-800 text-slate-200 flex-shrink-0"
          >
            <SidebarWrapper />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex flex-col flex-1">
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
          <button
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            className="p-2 rounded-md hover:bg-slate-100 transition"
          >
            <Menu className="h-5 w-5 text-slate-700" />
          </button>

          <Header />
        </div>

        {/* Page content */}
        <motion.main
          key="main"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="flex-1 p-6 overflow-y-auto bg-slate-50"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
