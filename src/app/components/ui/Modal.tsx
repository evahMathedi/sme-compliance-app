"use client";

import { useEffect, useRef } from "react";
import {
  XCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

interface ModalProps {
  open: boolean;
  title: string;
  message: string | React.ReactNode;
  tone?: "danger" | "warning" | "info" | "success";
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function Modal({
  open,
  title,
  message,
  tone = "info",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
}: ModalProps) {
  const confirmRef = useRef<HTMLButtonElement | null>(null);

  // Focus the confirm button on open
  useEffect(() => {
    if (open && confirmRef.current) {
      confirmRef.current.focus();
    }
  }, [open]);

  // ESC closes modal
  useEffect(() => {
    if (!open) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  // prevent scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  if (!open) return null;

  const toneStyles = {
    danger: {
      icon: <XCircleIcon className="h-6 w-6 text-red-600" />,
      confirm: "bg-red-600 hover:bg-red-700 text-white",
    },
    warning: {
      icon: <ExclamationTriangleIcon className="h-6 w-6 text-amber-600" />,
      confirm: "bg-amber-600 hover:bg-amber-700 text-white",
    },
    info: {
      icon: <InformationCircleIcon className="h-6 w-6 text-blue-600" />,
      confirm: "bg-blue-600 hover:bg-blue-700 text-white",
    },
    success: {
      icon: <CheckCircleIcon className="h-6 w-6 text-emerald-600" />,
      confirm: "bg-emerald-600 hover:bg-emerald-700 text-white",
    },
  };

  const style = toneStyles[tone];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      {/* Background */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity animate-fadeIn"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6 z-10 animate-scaleIn">
        <div className="flex items-start gap-3">
          {style.icon}
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-gray-600 mt-1 whitespace-pre-line">{message}</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded border border-gray-300 hover:bg-gray-50"
          >
            {cancelText}
          </button>

          <button
            ref={confirmRef}
            onClick={onConfirm}
            className={`px-4 py-2 rounded ${style.confirm}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
