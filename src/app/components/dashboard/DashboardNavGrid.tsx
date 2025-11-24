// src/app/components/dashboard/DashboardNavGrid.tsx
"use client";

import Link from "next/link";

export default function DashboardNavGrid() {
  const sections = [
    {
      href: "/dashboard/projects",
      label: "Projects",
      desc: "Manage compliance projects",
    },
    {
      href: "/dashboard/tasks",
      label: "Tasks",
      desc: "Review and track assigned tasks",
    },
    {
      href: "/dashboard/audits",
      label: "Audits",
      desc: "Plan and monitor audits",
    },
    {
      href: "/dashboard/risks",
      label: "Risks",
      desc: "Maintain your risk register",
    },
    {
      href: "/dashboard/controls",
      label: "Controls",
      desc: "Document internal controls",
    },
    {
      href: "/dashboard/evidence",
      label: "Evidence",
      desc: "Store and track audit evidence",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {sections.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          className="border rounded-lg bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition"
        >
          <h3 className="text-lg font-semibold text-slate-800">{s.label}</h3>
          <p className="text-slate-500 text-sm mt-2">{s.desc}</p>
        </Link>
      ))}
    </div>
  );
}
