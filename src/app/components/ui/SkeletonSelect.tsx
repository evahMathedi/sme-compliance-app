"use client";

export default function SkeletonSelect({ className }: { className?: string }) {
  return (
    <div
      className={`h-[42px] rounded-md bg-slate-200 animate-pulse ${className}`}
    />
  );
}
