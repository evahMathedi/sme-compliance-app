"use client";

import { Project } from "@/types/project";
import {
  ArchiveBoxIcon,
  ArrowPathIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { useModal } from "@/providers/ModalProvider";
import { useAuth } from "@/providers/AuthProvider";
import { formatEnumLabel } from "@/utils/formatters";
import { useRegulations } from "@/providers/RegulationProvider";
import { useRouter } from "next/navigation";

interface ProjectCardProps {
  project: Project;
  onArchive: (id: string) => void | Promise<void>;
  onUnarchive: (id: string) => void | Promise<void>;
}

export default function ProjectCard({
  project,
  onArchive,
  onUnarchive,
}: ProjectCardProps) {
  const isArchived = !!project.archived;
  const { openProjectDrawer } = useModal();
  const router = useRouter();

  const { user } = useAuth();
  const authUserId = user?.id;
  const { getById } = useRegulations();
  const regulation = getById(project.regulation_id);
  const regulationLabel = regulation?.name ?? "Unknown regulation";

  // ---- Null-safe fields ------------------------------------
  const statusLabel = formatEnumLabel(project.status);

  const updatedDate = project.updated_at
    ? new Date(project.updated_at).toLocaleDateString()
    : "Unknown";
  // -----------------------------------------------------------

  return (
    <div
      className={`
        group border rounded-lg p-4 bg-white shadow-sm
        hover:shadow-md transition cursor-pointer relative
      `}
      onClick={() => router.push(`/dashboard/projects/${project.id}`)}
    >
      {/* Title Row */}
      <div className="flex items-center gap-2 mb-1">
        <h3 className="text-lg font-semibold text-slate-800">
          {project.name || "Untitled Project"}
        </h3>

        <p className="text-xs text-slate-500 mb-2">
          Created by:{" "}
          {project.created_by === authUserId
            ? "You"
            : (project.owner_email ?? "Unknown")}
        </p>

        {isArchived && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
            Archived
          </span>
        )}
      </div>

      {/* Status + Regulation */}
      <div className="flex gap-2 mb-3">
        <span className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-700">
          {statusLabel}
        </span>

        <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">
          {regulationLabel}
        </span>
      </div>

      {/* Description */}
      {project.description ? (
        <p className="text-sm text-slate-600 line-clamp-2 mb-6">
          {project.description}
        </p>
      ) : (
        <p className="text-sm text-slate-400 italic mb-6">No description</p>
      )}

      {/* Owner */}
      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 uppercase tracking-wide">
        Created by:{" "}
        {project.created_by === authUserId
          ? "You"
          : project.owner_email || "Unknown"}
      </span>

      {/* Updated */}
      <p className="text-xs text-slate-400">Updated: {updatedDate}</p>

      {/* Hover actions */}
      <div
        className="
          absolute inset-0 bg-white/70 opacity-0 group-hover:opacity-100
          flex items-center justify-center gap-3
          transition
        "
      >
        {/* Edit (disabled when archived) */}
        <button
          disabled={isArchived}
          onClick={(e) => {
            e.stopPropagation();
            if (!isArchived) {
              // still use drawer as the edit surface
              openProjectDrawer(project);
              // or call onEdit(project) if you prefer to delegate
            }
          }}
          className={`
            p-2 rounded-full bg-slate-800 text-white 
            hover:bg-slate-700
            ${isArchived ? "opacity-40 cursor-not-allowed" : ""}
          `}
        >
          <PencilSquareIcon className="w-5 h-5" />
        </button>

        {/* Archive / Unarchive */}
        {!isArchived ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!project.id) return;
              onArchive(project.id);
            }}
            className="p-2 rounded-full bg-red-600 text-white hover:bg-red-700"
          >
            <ArchiveBoxIcon className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onUnarchive(project.id);
            }}
            className="p-2 rounded-full bg-green-600 text-white hover:bg-green-700"
          >
            <ArrowPathIcon className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
