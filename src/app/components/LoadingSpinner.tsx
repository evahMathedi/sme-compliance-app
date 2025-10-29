"use client";

import { motion } from "framer-motion";

export default function LoadingSpinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-3 text-slate-500">
      <motion.div
        className="h-10 w-10 border-4 border-slate-300 border-t-blue-500 rounded-full"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, ease: "linear", duration: 1 }}
      />
      {label && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-sm tracking-wide"
        >
          {label}
        </motion.span>
      )}
    </div>
  );
}
