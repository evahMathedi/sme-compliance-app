"use client";

export default function ArchiveConfirmModal({
  open,
  onConfirm,
  onCancel,
  projectName,
}: {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  projectName: string;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-lg">
        <h2 className="text-lg font-semibold mb-3">Archive Project</h2>

        <p className="text-gray-700 mb-2">Are you sure you want to archive:</p>

        <p className="text-gray-900 font-medium mb-6">“{projectName}”</p>

        <p className="text-gray-600 mb-6">This action cannot be undone.</p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded border border-gray-300 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
          >
            Archive
          </button>
        </div>
      </div>
    </div>
  );
}
