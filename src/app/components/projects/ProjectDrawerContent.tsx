"use client";

import { useState, useEffect } from "react";
import type { Project } from "@/types/project";

import ProjectDrawerOverviewTab from "./drawer/tabs/ProjectDrawerOverviewTab";
import ProjectDrawerActivityTab from "./drawer/tabs/ProjectDrawerActivityTab";

interface Props {
  project: Project;
}

export default function ProjectDrawerContent({ project }: Props) {
  const [activeTab, setActiveTab] = useState<"overview" | "activity">(
    "overview"
  );

  useEffect(() => {
    setActiveTab("overview");
  }, [project]);

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-4">
        <button
          onClick={() => setActiveTab("overview")}
          className={`flex-1 py-2 text-sm font-medium ${
            activeTab === "overview"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Overview
        </button>

        <button
          onClick={() => setActiveTab("activity")}
          className={`flex-1 py-2 text-sm font-medium ${
            activeTab === "activity"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Activity
        </button>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "overview" && (
          <ProjectDrawerOverviewTab project={project} />
        )}

        {activeTab === "activity" && (
          <ProjectDrawerActivityTab project={project} />
        )}
      </div>
    </div>
  );
}
