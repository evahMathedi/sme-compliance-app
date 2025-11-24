"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useSearchParams, useRouter } from "next/navigation";
import { Shield, KeyRound, Settings } from "lucide-react";
import AdminPanels from "./AdminPanels";

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState("security");

  // 🧭 Initialize tab from URL query
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (
      tabParam &&
      ["security", "permissions", "settings"].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    } else {
      setActiveTab("security");
    }
  }, [searchParams]);

  // 🚫 Role check
  if (user?.role !== "admin") {
    return (
      <div className="text-center text-red-500 mt-10">
        You do not have permission to view this page.
      </div>
    );
  }

  const tabs = [
    { id: "security", name: "Security", icon: Shield },
    { id: "permissions", name: "Permissions", icon: KeyRound },
    { id: "settings", name: "Settings", icon: Settings },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    const params = new URLSearchParams(window.location.search);
    params.set("tab", tabId);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold text-slate-800">Admin Console</h1>

      {/* Tab headers */}
      <div className="flex gap-4 border-b border-slate-200 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-t-md transition-colors ${
              activeTab === tab.id
                ? "bg-slate-100 text-slate-900 font-semibold"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.name}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="pt-4">
        {activeTab === "security" && <AdminPanels />}
        {activeTab === "permissions" && (
          <div className="p-4 border rounded-md bg-white shadow-sm">
            <p className="text-slate-700">
              Permissions management UI goes here.
            </p>
          </div>
        )}
        {activeTab === "settings" && (
          <div className="p-4 border rounded-md bg-white shadow-sm">
            <p className="text-slate-700">
              Admin settings and global config panel.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
