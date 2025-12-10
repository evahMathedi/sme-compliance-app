import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { ActivityLog } from "@/types/activity";
import ActivityFeed from "./ActivityFeed";
import ServerErrorClient from "@/app/components/ui/ServerErrorClient";

async function getActivity(projectId: string): Promise<ActivityLog[]> {
  const cookieStore = await cookies();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);

  if (!baseUrl) throw new Error("Missing NEXT_PUBLIC_APP_URL");

  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  const res = await fetch(`${baseUrl}/api/projects/${projectId}/activity`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });

  if (res.status === 404) notFound();
  if (!res.ok) {
    throw new Error("Failed to load activity log");
  }

  const json = await res.json();
  return json.activity;
}

export default async function ProjectActivityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: projectId } = await params;
  let logs: ActivityLog[] = [];
  let errorMsg = null;

  try {
    logs = await getActivity(projectId);
  } catch (err) {
    errorMsg = err instanceof Error ? err.message : "Unknown error";
  }

  if (errorMsg) {
    return (
      <ServerErrorClient
        title="Error loading history"
        message="Could not retrieve the activity timeline."
      />
    );
  }

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Activity Timeline</h1>
      <ActivityFeed logs={logs} />
    </main>
  );
}