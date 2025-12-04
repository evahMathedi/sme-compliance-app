// src/app/dashboard/page.tsx
"use client";

import { useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useProjectContext } from "@/providers/ProjectProvider";

import DashboardMetrics from "@/app/components/dashboard/DashboardMetrics";
import DashboardAlerts from "@/app/components/dashboard/DashboardAlerts";
import DashboardTimeline from "@/app/components/dashboard/DashboardTimeline";
import DashboardNavGrid from "@/app/components/dashboard/DashboardNavGrid";
import DashboardComplianceChart from "@/app/components/dashboard/DashboardComplianceChart";

import ProjectsList from "@/app/(app)/dashboard/projects/ProjectsList";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";

export default function DashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { loading: projectsLoading, getProjects } = useProjectContext();

  // Fetch projects when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      void getProjects();
    }
  }, [isAuthenticated, getProjects]);

  const loading = authLoading || projectsLoading;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-6 py-4 shadow-lg">
          <LoadingSpinner label="Loading your dashboard..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Top subtle border / accent line */}
      <div className="h-px w-full bg-linear-to-r from-slate-800 via-slate-600 to-slate-800" />

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-10">
        {/* Header */}
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-50">
              Compliance Overview
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              A snapshot of your projects, risks, and upcoming compliance work.
            </p>
          </div>
        </header>

        {/* Top row: metrics + chart */}
        <section className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-[2fr,1.2fr] items-stretch">
            {/* Metrics */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/40 backdrop-blur">
              <DashboardMetrics />
            </div>

            {/* Compliance chart */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/40 backdrop-blur">
              <DashboardComplianceChart />
            </div>
          </div>
        </section>

        {/* Middle row: alerts + timeline */}
        <section className="grid gap-4 lg:grid-cols-[1.3fr,1.7fr] items-start">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/40 backdrop-blur">
            <DashboardAlerts />
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/40 backdrop-blur">
            <DashboardTimeline />
          </div>
        </section>

        {/* Navigation grid */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm shadow-slate-900/40 backdrop-blur">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-50">
                Workspace Sections
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Jump into projects, tasks, audits, risks and more.
              </p>
            </div>
          </div>
          <DashboardNavGrid />
        </section>

        {/* Projects */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-50">
                Your Projects
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Recent activity across your active and archived projects.
              </p>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/40 backdrop-blur">
            <ProjectsList mode="dashboard" />
          </div>
        </section>
      </main>
    </div>
  );
}
