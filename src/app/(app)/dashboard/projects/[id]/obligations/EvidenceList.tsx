"use client";

import { useRef } from "react";
import { PaperClipIcon, ArrowUpTrayIcon } from "@heroicons/react/24/outline";
import type { Evidence } from "@/types/evidence";
import { useEvidenceUpload } from "@/hooks/useEvidenceUpload";
import { useRouter } from "next/navigation";

interface EvidenceListProps {
  projectId: string;
  obligationId?: string;
  taskId?: string;
  evidence: Evidence[];
}

export default function EvidenceList({
  projectId,
  obligationId,
  taskId,
  evidence,
}: EvidenceListProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const { upload, uploading } = useEvidenceUpload(projectId, () => {
    router.refresh(); // Refresh data after upload
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      upload(e.target.files[0], { obligationId, taskId });
    }
  };

  return (
    <div className="mt-2">
      {/* File List */}
      {evidence.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {evidence.map((file) => (
            <a
              key={file.id}
              href={`#`} // Ideally, this links to a download URL
              className="flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded border hover:bg-slate-200 transition-colors"
              onClick={(e) => {
                e.preventDefault();
                // We will handle downloads later, just UI for now
                alert(`File: ${file.file_name}`);
              }}
            >
              <PaperClipIcon className="w-3 h-3" />
              <span className="max-w-[100px] truncate">{file.file_name}</span>
            </a>
          ))}
        </div>
      )}

      {/* Upload Button */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
        >
          <ArrowUpTrayIcon className="w-3 h-3" />
          {uploading ? "Uploading..." : "Attach Proof"}
        </button>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
