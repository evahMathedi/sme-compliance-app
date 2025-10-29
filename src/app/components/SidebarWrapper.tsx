// src/components/SidebarWrapper.tsx
"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useSidebarState } from "@/hooks/useSidebarState";
import Sidebar from "./Sidebar";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

export default function SidebarWrapper() {
  const { isAuthenticated, isLoading } = useAuth();
  const {
    isOpen,
    toggleSidebar,
    hydrated,
    isMobile,
  } = useSidebarState();
  const pathname = usePathname();

  const hideSidebar =
    pathname.startsWith("components/login") ||
    pathname.startsWith("components/signup");
  if (hideSidebar) return null; // no sidebar for auth routes

  // Desktop mode: resizable width
  if (!isMobile) {
    const width = isOpen ? "16rem" : "4rem";
    return (
      <motion.aside
        animate={{ width }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-slate-800 text-slate-200 flex flex-col overflow-hidden"
        style={{ width }}
      >
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              className="absolute inset-0 flex items-center justify-center text-slate-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            ></motion.div>
          ) : isAuthenticated ? (
            <motion.div
              key="sidebar"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="h-full"
            >
              {hydrated && <Sidebar collapsed={!isOpen} />}
            </motion.div>
          ) : (
            <div key="empty" className="h-full" />
          )}
        </AnimatePresence>
      </motion.aside>
    );
  }

  // Mobile mode: slide-over overlay
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 bg-black/40 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
          />
          <motion.aside
            key="mobile-sidebar"
            className="fixed inset-y-0 left-0 w-64 bg-slate-800 text-slate-200 z-50 shadow-lg"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
          >
            <Sidebar />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
