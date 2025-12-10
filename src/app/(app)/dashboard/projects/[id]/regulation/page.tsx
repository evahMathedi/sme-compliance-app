import { notFound } from "next/navigation";
import type { Regulation } from "@/types/regulation";
import { cookies } from "next/headers";
import GenerateClausesButton from "./GenerateClauseButton";
import ServerErrorClient from "@/app/components/ui/ServerErrorClient";

type RegulationResult =
  | { ok: true; regulation: Regulation | null }
  | { ok: false };

async function getRegulationSafe(projectId: string): Promise<RegulationResult> {
  const cookieStore = await cookies();

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);

  if (!baseUrl) {
    throw new Error("Missing NEXT_PUBLIC_APP_URL or VERCEL_URL");
  }

  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  const res = await fetch(`${baseUrl}/api/projects/${projectId}/regulation`, {
    headers: {
      Cookie: cookieHeader,
    },
    cache: "no-store",
  });

  if (res.status === 404) notFound();
  if (!res.ok) return { ok: false };

  const json = await res.json();

  return {
    ok: true,
    regulation: json?.regulation ?? null,
  };
}

export default async function RegulationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: projectId } = await params;

  if (!projectId) {
    throw new Error("Missing projectId in route");
  }

  const result = await getRegulationSafe(projectId);

  /* ---------------- API FAILURE ---------------- */
  if (!result.ok) {
    return (
      <ServerErrorClient
        title="Failed to load regulation"
        message="We could not fetch the regulation for this project."
      />
    );
  }

  const regulation = result.regulation;

  /* ---------------- EMPTY STATE ---------------- */
  if (!regulation) {
    return (
      <div className="max-w-3xl space-y-6">
        <h1 className="text-2xl font-semibold">Project Regulation</h1>
        <div className="rounded-lg border p-6 text-slate-400 italic">
          No regulation metadata has been linked to this project yet.
        </div>
      </div>
    );
  }

  /* ---------------- NORMAL STATE ---------------- */
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold">Project Regulation</h1>
        <p className="text-muted-foreground">
          Regulatory framework governing this project
        </p>
      </div>

      <div className="rounded-lg border p-4 space-y-4">
        <div>
          <div className="text-sm text-muted-foreground">Regulation</div>
          <div className="text-lg font-medium">{regulation.name}</div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-muted-foreground">Key</div>
            <div className="font-mono">{regulation.key}</div>
          </div>

          <div>
            <div className="text-sm text-muted-foreground">Version</div>
            <div>{regulation.version ?? "Not specified"}</div>
          </div>

          <div>
            <div className="text-sm text-muted-foreground">Jurisdiction</div>
            <div>{regulation.jurisdiction ?? "Not specified"}</div>
          </div>
        </div>

        <div>
          <div className="text-sm text-muted-foreground">Official Source</div>
          {regulation.source_url ? (
            <a
              href={regulation.source_url}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 underline"
            >
              View regulation source
            </a>
          ) : (
            <span className="italic text-slate-400">
              No official source link available
            </span>
          )}
        </div>

        <div className="pt-4">
          <GenerateClausesButton projectId={projectId} />
        </div>
      </div>
    </div>
  );
}
