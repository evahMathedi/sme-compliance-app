import { notFound } from "next/navigation";
import type { Clause } from "@/types/clause";
import ClauseListWithPanel from "./ClauseListWithPanel";

/* ---------------------------------------------------------
 * Data Fetcher (Server-side, Secure)
 * ------------------------------------------------------- */
async function getClauses(projectId: string): Promise<Clause[]> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL}/api/projects/${projectId}/clauses`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );

  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Failed to load clauses");

  const json = await res.json();
  return json.clauses;
}

/* ---------------------------------------------------------
 * Page
 * ------------------------------------------------------- */
export default async function ProjectClausesPage({
  params,
}: {
  params: { projectId: string };
}) {
  const clauses = await getClauses(params.projectId);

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
