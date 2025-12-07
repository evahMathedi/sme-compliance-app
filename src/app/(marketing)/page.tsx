import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* CONTAINER */}
      <div className="mx-auto flex max-w-5xl flex-col px-4 pb-16 pt-10 md:px-8 md:pt-16 lg:pt-20">
        {/* HERO */}
        <header className="mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/60 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-slate-700/70">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Early access for South African agencies
          </div>

          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xl space-y-6">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl md:text-5xl">
                Stop guessing if you&apos;re POPIA &amp; GDPR compliant.
              </h1>
              <p className="text-base text-slate-300 sm:text-lg">
                A simple compliance operating system for agencies, IT providers,
                and SaaS companies that handle client data — without
                spreadsheets or stress.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="#early-access"
                  className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-medium text-slate-950 shadow-md shadow-emerald-500/40 transition hover:bg-emerald-400"
                >
                  Join Early Access
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900/60 px-5 py-2.5 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-900"
                >
                  See How It Works
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/70 px-3 py-1 ring-1 ring-slate-800">
                  Built for South African service businesses
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/70 px-3 py-1 ring-1 ring-slate-800">
                  POPIA + GDPR ready
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/70 px-3 py-1 ring-1 ring-slate-800">
                  No legal complexity. Just operational clarity.
                </span>
              </div>
            </div>

            {/* Simple hero “card” */}
            <div className="mt-8 w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-lg md:mt-0">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-300">
                Snapshot
              </p>
              <p className="mt-2 text-sm text-slate-200">
                One workspace to see obligations, tasks, documents, and evidence
                — so you can answer client compliance questions with confidence.
              </p>
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Obligations covered</span>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                    POPIA · GDPR
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Compliance progress</span>
                  <span className="font-medium text-emerald-400">In sight</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Audit-ready proof</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-slate-200">
                    Centralised
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* PROBLEM */}
        <section id="problem" className="mb-14 space-y-4">
          <h2 className="text-xl font-semibold text-slate-50 md:text-2xl">
            Compliance shouldn&apos;t feel like chaos.
          </h2>
          <p className="text-sm text-slate-300">
            If you handle client data, you&apos;ve probably felt this:
          </p>
          <ul className="mt-2 space-y-2 text-sm text-slate-300">
            <li>
              • A client asks “Are you POPIA/GDPR compliant?” — and your stomach
              drops.
            </li>
            <li>
              • Everything is scattered across emails, Google Docs, and memory.
            </li>
            <li>• No clear checklist of what&apos;s required.</li>
            <li>• Audits and security questionnaires feel overwhelming.</li>
            <li>
              • You hope nothing goes wrong with client data… but you&apos;re
              not 100% sure.
            </li>
          </ul>
          <p className="mt-3 text-sm font-medium text-slate-200">
            You&apos;re not careless — you&apos;re just running a business
            without a compliance system.
          </p>
        </section>

        {/* SOLUTION */}
        <section id="how-it-works" className="mb-14 space-y-4">
          <h2 className="text-xl font-semibold text-slate-50 md:text-2xl">
            One system. Total visibility. Real proof.
          </h2>
          <p className="text-sm text-slate-300">
            ClearProof turns complex regulations into:
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
            <li>✔ Clear obligations</li>
            <li>✔ Actionable tasks</li>
            <li>✔ Required documents</li>
            <li>✔ Living evidence</li>
          </ul>
          <p className="mt-3 text-sm text-slate-300">
            You always know what needs to be done, what&apos;s in progress, and
            what&apos;s complete. So when a client asks,{" "}
            <span className="font-semibold text-slate-50">
              “Are you compliant?”
            </span>{" "}
            you don&apos;t scramble — you{" "}
            <span className="font-semibold text-emerald-400">show proof</span>.
          </p>
        </section>

        {/* BEFORE / AFTER */}
        <section className="mb-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h3 className="text-sm font-semibold text-slate-100">
              Before ClearProof
            </h3>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
              <li>• Scattered documents and ad-hoc notes</li>
              <li>• Manual audits and questionnaires</li>
              <li>• Stress whenever clients ask about compliance</li>
              <li>• Guessing what POPIA/GDPR actually requires</li>
              <li>• No single source of truth</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/70 p-5 shadow-[0_0_40px_-24px_rgba(16,185,129,0.8)]">
            <h3 className="text-sm font-semibold text-emerald-300">
              After ClearProof
            </h3>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-200">
              <li>• One compliance workspace for your business</li>
              <li>• Clear tasks and realistic deadlines</li>
              <li>• Evidence tracked and centralised</li>
              <li>• Audit-ready reports for clients</li>
              <li>• Confident, honest answers to compliance questions</li>
            </ul>
          </div>
        </section>

        {/* WHO IT'S FOR */}
        <section className="mb-14 space-y-3">
          <h2 className="text-xl font-semibold text-slate-50 md:text-2xl">
            Built for businesses that handle client data daily.
          </h2>
          <p className="text-sm text-slate-300">
            ClearProof is designed for small teams that touch sensitive client
            data but don&apos;t have a full-time compliance officer:
          </p>
          <ul className="mt-2 flex flex-wrap gap-2 text-xs text-slate-200">
            {[
              "Digital & creative agencies",
              "IT service providers (MSPs)",
              "SaaS companies",
              "HR & recruitment agencies",
              "Payroll & bookkeeping firms",
              "Consulting practices",
            ].map((item) => (
              <li
                key={item}
                className="rounded-full bg-slate-900/70 px-3 py-1 ring-1 ring-slate-700"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* FEATURES */}
        <section className="mb-14 space-y-4">
          <h2 className="text-xl font-semibold text-slate-50 md:text-2xl">
            Run compliance like an operation, not an afterthought.
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <FeatureCard
              title="POPIA + GDPR workspace"
              desc="Centralise the regulations that matter, in a workspace designed for small service businesses."
            />
            <FeatureCard
              title="Obligations → tasks"
              desc="See what each regulation actually expects of you, broken down into clear, actionable tasks."
            />
            <FeatureCard
              title="Documents & templates"
              desc="Keep your key policies and compliance documents accessible, versioned, and tied to obligations."
            />
            <FeatureCard
              title="Evidence tracking"
              desc="Store and organise proof that tasks were completed — for yourself and for client audits."
            />
            <FeatureCard
              title="Compliance dashboard"
              desc="Get a quick read on where you stand, and what needs attention next."
            />
            <FeatureCard
              title="Audit-ready exports"
              desc="Export what clients and auditors need to see — without last-minute chaos."
            />
          </div>
        </section>

        {/* WHAT WE DON'T PROMISE */}
        <section className="mb-14 space-y-3">
          <h2 className="text-xl font-semibold text-slate-50 md:text-2xl">
            No legal theatre. Just real operational clarity.
          </h2>
          <p className="text-sm text-slate-300">
            ClearProof is not a law firm and doesn&apos;t replace legal advice.
            We don&apos;t guarantee zero fines or real-time regulation
            monitoring (yet).
          </p>
          <p className="text-sm text-slate-200">
            We do give you structure, visibility, and proof — so you&apos;re no
            longer guessing.
          </p>
        </section>

        {/* PRICING PREVIEW */}
        <section className="mb-16 space-y-6">
          <h2 className="text-xl font-semibold text-slate-50 md:text-2xl">
            Simple, transparent pricing for small teams.
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <PricingCard
              label="Starter"
              price="R349–R499"
              subtitle="per month"
              bullets={[
                "For solo founders & very small agencies",
                "All core compliance features",
                "Single workspace",
              ]}
            />
            <PricingCard
              label="Growth"
              highlight
              price="R899–R1,199"
              subtitle="per month"
              bullets={[
                "For teams of 4–10 people",
                "Multi-user access",
                "Audit-ready exports",
                "Advanced workflows",
              ]}
            />
            <PricingCard
              label="Pro / MSP"
              price="Custom"
              subtitle="by request"
              bullets={[
                "For MSPs & mid-sized agencies",
                "Multiple client workspaces (future)",
                "Dedicated onboarding & support",
              ]}
            />
          </div>
          <p className="text-xs text-slate-400">
            Early Access users receive founding discounts and priority
            onboarding.
          </p>
        </section>

        {/* EARLY ACCESS / FORM ANCHOR */}
        <section id="early-access" className="mb-16 space-y-4">
          <h2 className="text-xl font-semibold text-slate-50 md:text-2xl">
            Join Early Access.
          </h2>
          <p className="text-sm text-slate-300">
            Be one of the first agencies to run compliance with confidence — not
            fear.
          </p>

          {/* Placeholder form – wire it to your backend or a form tool */}
          <form className="mt-4 grid gap-3 md:max-w-lg">
            <input
              type="text"
              name="name"
              placeholder="Your name"
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="email"
              name="email"
              placeholder="Work email"
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="text"
              name="business"
              placeholder="Agency / business name"
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <select
              name="type"
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Business type</option>
              <option>Agency</option>
              <option>IT / MSP</option>
              <option>SaaS</option>
              <option>HR / Recruitment</option>
              <option>Other</option>
            </select>
            <button
              type="submit"
              className="mt-1 inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-medium text-slate-950 shadow-md shadow-emerald-500/40 transition hover:bg-emerald-400"
            >
              Request Early Access
            </button>
            <p className="text-xs text-slate-500">
              No spam, ever. You&apos;ll only hear from me when there&apos;s
              real value or an update.
            </p>
          </form>
        </section>

        {/* FOOTER / FOUNDER NOTE */}
        <footer className="border-t border-slate-800 pt-6 text-xs text-slate-500">
          <p>
            ClearProof is built for small agencies and service businesses who
            take client trust seriously — but don&apos;t have the luxury of a
            full-time compliance team.
          </p>
          <p className="mt-2">
            © {new Date().getFullYear()} ClearProof (working name). All rights
            reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}

interface FeatureCardProps {
  title: string;
  desc: string;
}

function FeatureCard({ title, desc }: FeatureCardProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
      <p className="mt-2 text-xs text-slate-300">{desc}</p>
    </div>
  );
}

interface PricingCardProps {
  label: string;
  price: string;
  subtitle: string;
  bullets: string[];
  highlight?: boolean;
}

function PricingCard({
  label,
  price,
  subtitle,
  bullets,
  highlight,
}: PricingCardProps) {
  return (
    <div
      className={`flex flex-col rounded-2xl border bg-slate-900/70 p-4 ${
        highlight
          ? "border-emerald-500/50 shadow-[0_0_40px_-24px_rgba(16,185,129,0.8)]"
          : "border-slate-800"
      }`}
    >
      <div className="mb-3">
        <h3
          className={`text-sm font-semibold ${
            highlight ? "text-emerald-300" : "text-slate-100"
          }`}
        >
          {label}
        </h3>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-lg font-semibold text-slate-50">{price}</span>
          <span className="text-[11px] text-slate-400">{subtitle}</span>
        </div>
      </div>
      <ul className="mb-4 space-y-1.5 text-xs text-slate-300">
        {bullets.map((b) => (
          <li key={b}>• {b}</li>
        ))}
      </ul>
      <button
        type="button"
        className={`mt-auto inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-medium ${
          highlight
            ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
            : "bg-slate-800 text-slate-100 hover:bg-slate-700"
        } transition`}
      >
        Join Early Access
      </button>
    </div>
  );
}
