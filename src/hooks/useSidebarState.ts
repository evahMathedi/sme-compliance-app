"use client";

import { useEffect, useState, useCallback } from "react";

export function useSidebarState(initial = true) {
  const [isOpen, setIsOpen] = useState(initial);
  const [hydrated, setHydrated] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // ---- Toggle helpers ----
  const toggleSidebar = useCallback(() => setIsOpen((v) => !v), []);
  const openSidebar = useCallback(() => setIsOpen(true), []);
  const closeSidebar = useCallback(() => setIsOpen(false), []);

  // ---- Detect screen size ----
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // ---- Hydration: restore from localStorage ----
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sidebar-open");
      if (saved !== null) setIsOpen(saved === "true");
    } catch {
      /* ignore SSR/private mode */
    }
    setHydrated(true);
  }, []);

  // ---- Persist to localStorage whenever toggled ----
  useEffect(() => {
    if (hydrated) localStorage.setItem("sidebar-open", String(isOpen));
  }, [isOpen, hydrated]);

  // ---- Auto-collapse on mobile ----
  useEffect(() => {
    if (isMobile) setIsOpen(false);
  }, [isMobile]);

  // ---- Keyboard shortcut: Ctrl/Cmd + B ----
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isMeta = e.metaKey || e.ctrlKey;
      if (
        isMeta &&
        e.key.toLowerCase() === "b" &&
        !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)
      ) {
        e.preventDefault();
        toggleSidebar();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  return {
    isOpen,
    toggleSidebar,
    openSidebar,
    closeSidebar,
    hydrated,
    isMobile,
  };
}
