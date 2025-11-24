"use client";
import Header from "./Header";
import SidebarWrapper from "./SidebarWrapper";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/providers/AuthProvider";
import { useSidebarState } from "@/hooks/useSidebarState";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";

export default function Shell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isLoggingOut } = useAuth();
  const { isOpen, toggleSidebar } = useSidebarState(true);

  // Track when we should show the overlay during logout
  const [showLogoutOverlay, setShowLogoutOverlay] = useState(false);

  useEffect(() => {
    if (isLoggingOut) {
      // Show the overlay immediately
      setShowLogoutOverlay(true);

      // Keep overlay visible for animation duration
      const timer = setTimeout(() => {
        setShowLogoutOverlay(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isLoggingOut]);

  // ---- 1️⃣ While loading, always show spinner ----
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="flex h-screen items-center justify-center bg-slate-800 text-slate-200"
      />
    );
  }

  // ---- 2️⃣ During logout, show ONLY the overlay (hide everything else) ----
  // Check isLoggingOut directly to prevent any shell rendering
  if (isLoggingOut || showLogoutOverlay) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="flex h-screen items-center justify-center bg-slate-800 text-slate-200"
      />
    );
  }

  // ---- 3️⃣ If not authenticated, show only the page content (login/signup) ----
  if (!isAuthenticated) {
    return (
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="min-h-screen flex items-center justify-center bg-slate-50"
      >
        {children}
      </motion.main>
    );
  }

  // ---- 4️⃣ Authenticated state: show full dashboard shell ----
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar only when authenticated */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="sidebar"
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-64 bg-slate-800 text-slate-200 shrink-0"
          >
            <SidebarWrapper />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right column: header + main */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
          <button
            suppressHydrationWarning
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            className="p-2 rounded-md hover:bg-slate-100 transition"
          >
            <Menu className="h-5 w-5 text-slate-700" />
          </button>
          <Header />
        </div>

        <motion.main
          initial={false}
          animate={false}
          transition={undefined}
          className="flex-1 p-6 overflow-y-auto bg-slate-50"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
