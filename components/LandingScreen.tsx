"use client";

export default function LandingScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto w-full">
        <span className="text-lg font-semibold tracking-tight" style={{ color: "var(--foreground)" }}>
          Crossover
        </span>
        <span className="text-xs px-3 py-1 rounded-full border" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
          No data stored · Session only
        </span>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-2xl mx-auto w-full py-16">
        <div className="mb-4 text-xs font-medium tracking-widest uppercase" style={{ color: "var(--accent)" }}>
          Build vs Buy · Cost Analysis
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight mb-6" style={{ color: "var(--foreground)" }}>
          See the cost cliff<br />before you fall off it.
        </h1>
        <p className="text-lg leading-relaxed mb-10 max-w-lg" style={{ color: "var(--muted)" }}>
          Enter your vendor deal and growth trajectory. Crossover models what that relationship
          actually costs as you scale — and shows you the exact month building in-house becomes cheaper.
        </p>

        <button
          onClick={onStart}
          className="px-8 py-4 rounded-xl font-semibold text-base transition-all hover:opacity-90 active:scale-95"
          style={{ background: "var(--accent)", color: "#0c0c10" }}
        >
          Start for free →
        </button>

        <p className="mt-4 text-xs" style={{ color: "var(--muted)" }}>
          Takes 3 minutes · Nothing is saved · Not financial advice
        </p>

        {/* How it works */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left w-full">
          {[
            { step: "01", title: "Enter your vendor deal", desc: "Pricing model, monthly cost, contract terms, license type." },
            { step: "02", title: "Describe your growth", desc: "Current users, growth rate, and how far out you want to look." },
            { step: "03", title: "Get your analysis", desc: "A cost curve, crossover point, hidden costs, and a plain-English verdict." },
          ].map(({ step, title, desc }) => (
            <div key={step} className="p-5 rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="text-xs font-mono mb-3" style={{ color: "var(--accent)" }}>{step}</div>
              <div className="font-semibold mb-2 text-sm">{title}</div>
              <div className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{desc}</div>
            </div>
          ))}
        </div>

        {/* Origin note */}
        <div className="mt-12 p-5 rounded-xl border text-left w-full" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="text-xs font-medium mb-2" style={{ color: "var(--accent)" }}>Why this exists</div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
            An edtech startup partnered with a cloud lab vendor on non-rotational per-seat licenses. As enrollment grew,
            old licenses couldn't be reassigned. The cost compounded quietly. By the time they realised building was cheaper,
            they had significantly overpaid. The "rotational license trap" is real, common, and invisible — until it's expensive.
          </p>
        </div>
      </main>

      <footer className="text-center py-6 text-xs" style={{ color: "var(--muted)" }}>
        This is a structured thinking tool, not financial or legal advice.
      </footer>
    </div>
  );
}
