"use client";

export default function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={`
        animate-pulse rounded bg-slate-200
        ${className ?? ""}
      `}
    />
  );
}
