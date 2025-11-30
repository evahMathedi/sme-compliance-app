"use client";

import { useEffect } from "react";
import {
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

type Tone = "error" | "warning" | "info" | "success";
type Variant = "default" | "inline";

interface ErrorAction {
  label: string;
  onClick: () => void;
}

interface ErrorBannerProps {
  message: string;
  title?: string;
  tone?: Tone;
  variant?: Variant;

  // ✅ Existing
  onRetry?: () => void;
  onDismiss?: () => void;

  // ✅ New (multi-action support)
  actions?: ErrorAction[];

  autoDismissMs?: number;
}

export default function ErrorBanner({
  message,
  title,
  tone = "error",
  variant = "default",
  onRetry,
  onDismiss,
  actions,
  autoDismissMs,
}: ErrorBannerProps) {
  // -------------------------------------
  // Auto dismiss
  // -------------------------------------
  useEffect(() => {
    if (!autoDismissMs || !onDismiss) return;

    const timer = setTimeout(onDismiss, autoDismissMs);
    return () => clearTimeout(timer);
  }, [autoDismissMs, onDismiss]);

  // -------------------------------------
  // Tone styles
  // -------------------------------------
  const toneStyles: Record<Tone, string> = {
    error: "bg-red-50 border-red-300 text-red-700",
    warning: "bg-yellow-50 border-yellow-300 text-yellow-700",
    info: "bg-blue-50 border-blue-300 text-blue-700",
    success: "bg-green-50 border-green-300 text-green-700",
  };

  const Icon = {
    error: ExclamationTriangleIcon,
    warning: ExclamationTriangleIcon,
    info: InformationCircleIcon,
    success: CheckCircleIcon,
  }[tone];

  // -------------------------------------
  // Inline Variant
  // -------------------------------------
  if (variant === "inline") {
    return (
      <div
        className={`flex items-center gap-2 text-xs ${toneStyles[tone]} border rounded px-2 py-1`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{message}</span>
      </div>
    );
  }

  // -------------------------------------
  // Default Variant
  // -------------------------------------
  return (
    <div
      className={`border rounded-lg p-4 flex items-start justify-between gap-4 ${toneStyles[tone]}`}
    >
      <div className="flex items-start gap-3">
        <Icon className="w-5 h-5 mt-0.5 shrink-0" />

        <div>
          {title && <p className="font-semibold text-sm mb-1">{title}</p>}
          <p className="text-sm">{message}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* ✅ Retry shortcut (still works) */}
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1 text-xs font-semibold underline hover:opacity-80"
          >
            <ArrowPathIcon className="w-4 h-4" />
            Retry
          </button>
        )}

        {/* ✅ Custom actions */}
        {actions?.map((action, idx) => (
          <button
            key={idx}
            onClick={action.onClick}
            className="text-xs font-semibold underline hover:opacity-80"
          >
            {action.label}
          </button>
        ))}

        {/* ✅ Dismiss */}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-xs font-semibold hover:opacity-70"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
