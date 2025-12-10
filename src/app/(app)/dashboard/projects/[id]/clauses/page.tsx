import { notFound } from "next/navigation";
import type { Clause } from "@/types/clause";
import ClauseListWithPanel from "./ClauseListWithPanel";
import { cookies } from "next/headers";

async function getClauses(projectId: string): Promise<Clause[]> {
  const cookieStore = await cookies();

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);

  if (!baseUrl) {
    throw new Error("Missing NEXT_PUBLIC_APP_URL");
  }

  const res = await fetch(`${baseUrl}/api/projects/${projectId}/clauses`, {
    headers: {
      cookie: cookieStore.toString(),
    },
    cache: "no-store",
  });

  if (res.status === 404) notFound();
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to load clauses: ${text}`);
  }

  const json = await res.json();
  return json.clauses;
}
export default async function ProjectClausesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // ✅ REQUIRED in Next 15
  const { id: projectId } = await params;

  if (!projectId) {
    throw new Error("Missing projectId in route");
  }

  const clauses = await getClauses(projectId);

  if (!clauses.length) {
    return (
      <div className="max-w-3xl space-y-6">
        <h1 className="text-2xl font-semibold">Project Clauses</h1>
        <div className="rounded-lg border p-6 text-sm text-muted-foreground">
          No clauses have been parsed yet.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Project Clauses</h1>
        <p className="text-muted-foreground">
          Click a clause to view the full regulation text.
        </p>
      </div>

      <ClauseListWithPanel clauses={clauses} />
    </div>
  );
}
