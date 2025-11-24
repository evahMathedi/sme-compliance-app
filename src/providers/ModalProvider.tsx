"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";
import Modal from "@/app/components/ui/Modal";
import type { Project } from "@/types/project";
import Drawer from "@/app/components/ui/Drawer";
import ProjectDrawerContent from "@/app/components/projects/ProjectDrawerContent";

type ModalTone = "info" | "success" | "warning" | "danger";

export interface ModalOptions {
  title: string;
  message: string;
  tone?: ModalTone;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void | Promise<void>;
}

interface ModalState extends ModalOptions {
  open: boolean;
}

interface DrawerState {
  open: boolean;
  title?: string;
  project?: Project;
}

interface ModalContextValue {
  // existing confirm modal API
  openModal: (opts: ModalOptions) => void;
  closeModal: () => void;

  // 🆕 project drawer API
  openProjectDrawer: (project: Project) => void;
  closeProjectDrawer: () => void;
}

const ModalContext = createContext<ModalContextValue | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modalState, setModalState] = useState<ModalState>({
    open: false,
    title: "",
    message: "",
    tone: "info",
    confirmText: "Confirm",
    cancelText: "Cancel",
  });

  // ----------------------------------------------------
  // Open modal
  // ----------------------------------------------------
  const openModal = useCallback((opts: ModalOptions) => {
    setModalState((prev) => ({
      ...prev,
      open: true,
      tone: "info",
      confirmText: "Confirm",
      cancelText: "Cancel",
      ...opts,
    }));
  }, []);

  // ----------------------------------------------------
  // Close modal
  // ----------------------------------------------------
  const closeModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, open: false }));
  }, []);

  // ----------------------------------------------------
  // Drawer
  // ----------------------------------------------------

  const [drawerState, setDrawerState] = useState<DrawerState>({
    open: false,
  });

  const openProjectDrawer = useCallback((project: Project) => {
    // Clone to avoid mutating the object passed to ProjectCard
    const safeProject = structuredClone(project);

    setDrawerState({
      open: true,
      title: project.name,
      project: safeProject,
    });
  }, []);

  const closeProjectDrawer = useCallback(() => {
    setDrawerState({ open: false });
  }, []);

  const value: ModalContextValue = {
    openModal,
    closeModal,
    openProjectDrawer,
    closeProjectDrawer,
  };

  return (
    <ModalContext.Provider value={value}>
      {children}

      {/* Confirm modal (the one you already use with openModal) */}
      <Modal
        open={modalState.open}
        title={modalState.title}
        message={modalState.message}
        tone={modalState.tone}
        confirmText={modalState.confirmText}
        cancelText={modalState.cancelText}
        onConfirm={async () => {
          try {
            // Run the caller's confirm handler if provided
            if (modalState.onConfirm) {
              await modalState.onConfirm();
            }
          } finally {
            // ✅ Always close the modal afterwards
            closeModal();
          }
        }}
        onCancel={closeModal}
      />

      {/* Project drawer with mini detail form */}
      <Drawer
        open={drawerState.open}
        title={drawerState.title}
        onClose={closeProjectDrawer}
      >
        {drawerState.project && (
          <ProjectDrawerContent project={drawerState.project} />
        )}
      </Drawer>
    </ModalContext.Provider>
  );
}

// Hook
export function useModal(): ModalContextValue {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return ctx;
}
