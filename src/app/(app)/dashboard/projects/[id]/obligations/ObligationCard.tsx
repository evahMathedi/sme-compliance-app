"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Obligation } from "@/types/obligation";
import { PlusIcon, CheckCircleIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";
import EvidenceList from "./EvidenceList";
import ObligationStatusSelect from "./ObligationStatusSelect";
import UserAvatar from "@/app/components/ui/UserAvatar";

export default function ObligationCard({
  obligation,
}: {
  obligation: Obligation;
}) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const tasks = obligation.tasks || [];
  const taskCount = tasks.length;
  const hasEvidence =
    (obligation.evidence?.length ?? 0) > 0 ||
    (obligation.tasks?.some((t) => (t.evidence?.length ?? 0) > 0) ?? false);

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          obligation_id: obligation.id,
          title: newTaskTitle,
        }),
      });

      if (!res.ok) throw new Error("Failed to create task");

      toast.success("Task added");
      setNewTaskTitle("");
      setIsAdding(false);
      router.refresh(); // Refresh to show new task immediately
    } catch {
      toast.error("Could not add task");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white border rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow">
      {/* --- HEADER (Same as before) --- */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded uppercase">
              {obligation.clause?.clause_key ?? "Clause"}
            </span>
            <span className="text-[10px] font-medium text-slate-400">
              #{obligation.clause?.order_index}
            </span>
          </div>
          <h3 className="font-semibold text-slate-900 text-lg">
            {obligation.title}
          </h3>
        </div>

        {/* Owner Avatar */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] text-slate-400 uppercase tracking-wide font-medium mr-1">
            Owner
          </span>
          <UserAvatar profile={obligation.owner} />
        </div>

        {/* Status Badge */}
        {/* Status Selector (Interactive) */}
        <ObligationStatusSelect
          obligationId={obligation.id}
          currentStatus={obligation.status}
          hasEvidence={hasEvidence}
        />
      </div>

      <div className="space-y-4">
        <p className="text-sm text-slate-600 leading-relaxed">
          {obligation.description}
        </p>

        {/* Metadata Grid (Outcome/Role) - Same as before */}
        <div className="bg-slate-50 rounded-md p-3 grid grid-cols-1 md:grid-cols-2 gap-4 border border-slate-100">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">
              Expected Outcome
            </span>
            <p className="text-sm text-slate-800 font-medium">
              {obligation.expected_outcome || "Not defined"}
            </p>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">
              Responsible Role
            </span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-400" />
              <p className="text-sm text-slate-800">
                {obligation.responsible_role || "Unassigned"}
              </p>
            </div>
          </div>
          {/* Evidence Section for Obligation */}
          <div className="col-span-1 md:col-span-2 mt-2 pt-2 border-t border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">
              Obligation Evidence
            </span>
            <EvidenceList
              projectId={obligation.project_id}
              obligationId={obligation.id}
              evidence={obligation.evidence || []}
            />
          </div>
        </div>

        {/* --- TASKS SECTION (New) --- */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              Implementation Tasks
              <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">
                {taskCount}
              </span>
            </h4>

            {!isAdding && (
              <button
                onClick={() => setIsAdding(true)}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              >
                <PlusIcon className="w-3 h-3" /> Add Task
              </button>
            )}
          </div>

          {/* Task List */}
          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 group/task border border-transparent hover:border-slate-200 transition-all"
              >
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center
                  ${task.status === "done" ? "bg-green-500 border-green-500" : "border-slate-300"}`}
                >
                  {task.status === "done" && (
                    <CheckCircleIcon className="w-3 h-3 text-white" />
                  )}
                </div>
                <span
                  className={`text-sm ${task.status === "done" ? "text-slate-400 line-through" : "text-slate-700"}`}
                >
                  {task.title}
                </span>
                <UserAvatar profile={task.assignee} size="sm" />
                <div className="ml-auto">
                  <EvidenceList
                    projectId={obligation.project_id}
                    taskId={task.id}
                    evidence={task.evidence || []}
                  />
                </div>
              </div>
            ))}

            {tasks.length === 0 && !isAdding && (
              <p className="text-xs text-slate-400 italic pl-1">
                No tasks defined yet.
              </p>
            )}
          </div>

          {/* Add Task Input */}
          {isAdding && (
            <form
              onSubmit={handleAddTask}
              className="mt-3 flex gap-2 animate-in fade-in slide-in-from-top-1"
            >
              <input
                autoFocus
                type="text"
                placeholder="What needs to be done?"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="flex-1 text-sm border rounded-md px-3 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 text-white text-xs px-3 py-1.5 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-slate-500 text-xs px-2 hover:text-slate-700"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
