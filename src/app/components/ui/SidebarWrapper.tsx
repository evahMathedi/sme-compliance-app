// src/components/SidebarWrapper.tsx
"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useSidebarState } from "@/hooks/useSidebarState";
import Sidebar from "./Sidebar";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

export default function SidebarWrapper() {
  const { isAuthenticated } = useAuth();
  const { isOpen, toggleSidebar, hydrated, isMobile } = useSidebarState();
  const pathname = usePathname();

  const hideSidebar =
    pathname.startsWith("/login") || pathname.startsWith("/signup");
  if (hideSidebar) return null; // no sidebar for auth routes

  // Desktop mode: resizable width (no content fade on route changes)
  if (!isMobile) {
    const width = isOpen ? "16rem" : "4rem";
    return (
      <motion.aside
        animate={{ width }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-slate-800 text-slate-200 flex flex-col overflow-hidden"
        style={{ width }}
      >
        {isAuthenticated && (
          <div className="h-full">
            {hydrated && <Sidebar collapsed={!isOpen} />}
          </div>
        )}
      </motion.aside>
    );
  }

  // Mobile mode: slide-over overlay
  return isOpen ? (
    <>
      <motion.div
        className="fixed inset-0 bg-black/40 z-40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={toggleSidebar}
      />
      <motion.aside
        className="fixed inset-y-0 left-0 w-64 bg-slate-800 text-slate-200 z-50 shadow-lg"
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ type: "tween", duration: 0.3 }}
      >
        <Sidebar />
      </motion.aside>
    </>
  ) : null;
}
