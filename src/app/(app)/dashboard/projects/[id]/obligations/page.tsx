import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Obligation } from "@/types/obligation";
import GenerateObligationsButton from "./GenerateObligationsButton";
import ObligationCard from "./ObligationCard";
import ServerErrorClient from "@/app/components/ui/ServerErrorClient";

// 1. Safe Fetcher (Next.js 15 Compatible)
async function getObligations(projectId: string): Promise<Obligation[]> {
  const cookieStore = await cookies(); // ✅ Await cookies

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);

  if (!baseUrl) throw new Error("Missing NEXT_PUBLIC_APP_URL");

  // ✅ Manually construct cookie header (Reliable)
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  const res = await fetch(`${baseUrl}/api/projects/${projectId}/obligations`, {
    headers: {
      cookie: cookieHeader, // ✅ Use manual string
    },
    cache: "no-store",
  });

  if (res.status === 404) notFound();

  if (!res.ok) {
    const errText = await res.text();
    console.error("Obligations Fetch Failed:", errText); // Log real error for debugging
    throw new Error("Failed to fetch obligations");
  }

  const json = await res.json();
  return json.obligations;
}

// 2. Page Component
export default async function ObligationsPage({
  params,
}: {
  params: Promise<{ id: string }>; // ✅ Promise type
}) {
  const { id: projectId } = await params; // ✅ Await params

  let obligations: Obligation[] = [];
  let errorMsg = null;

  try {
    obligations = await getObligations(projectId);
  } catch (err) {
    console.error("Page Load Error:", err);
    errorMsg = err instanceof Error ? err.message : "Unknown error";
  }

  if (errorMsg) {
    return (
      <ServerErrorClient
        title="Error loading obligations"
        message="We couldn't load the compliance obligations for this project."
      />
    );
  }

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900">Obligations</h1>
        <p className="text-slate-500">
          Operational requirements derived from the regulation clauses.
        </p>
      </div>

      {/* Main Content */}
      {obligations.length === 0 ? (
        <GenerateObligationsButton projectId={projectId} />
      ) : (
        <div className="space-y-4">
          {obligations.map((obligation) => (
            <ObligationCard key={obligation.id} obligation={obligation} />
          ))}
        </div>
      )}
    </main>
  );
}
