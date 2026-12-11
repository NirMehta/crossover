"use client";

import { ReactNode } from "react";

type Props = {
  step: 1 | 2 | 3;
  title: string;
  subtitle: string;
  children: ReactNode;
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
};

export default function StepLayout({ step, title, subtitle, children, onBack, onNext, nextLabel = "Continue →", nextDisabled }: Props) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="px-6 py-5 flex items-center justify-between max-w-2xl mx-auto w-full">
        <span className="text-lg font-semibold tracking-tight">Crossover</span>
        <span className="text-xs" style={{ color: "var(--muted)" }}>Step {step} of 3</span>
      </nav>

      {/* Progress bar */}
      <div className="max-w-2xl mx-auto w-full px-6 mb-8">
        <div className="h-1 rounded-full" style={{ background: "var(--border)" }}>
          <div
            className="h-1 rounded-full transition-all duration-500"
            style={{ background: "var(--accent)", width: `${(step / 3) * 100}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs" style={{ color: "var(--muted)" }}>
          <span>Vendor details</span>
          <span>Scale & growth</span>
          <span>Build cost</span>
        </div>
      </div>

      <main className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-6 pb-16">
        <h2 className="text-2xl font-bold mb-1">{title}</h2>
        <p className="text-sm mb-8" style={{ color: "var(--muted)" }}>{subtitle}</p>

        <div className="space-y-6 flex-1">
          {children}
        </div>

        <div className="flex gap-3 mt-10">
          {onBack && (
            <button
              onClick={onBack}
              className="px-6 py-3 rounded-xl border text-sm font-medium transition-all hover:opacity-80"
              style={{ borderColor: "var(--border)", color: "var(--muted)" }}
            >
              ← Back
            </button>
          )}
          <button
            onClick={onNext}
            disabled={nextDisabled}
            className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: "var(--accent)", color: "#0c0c10" }}
          >
            {nextLabel}
          </button>
        </div>

        <p className="mt-4 text-xs text-center" style={{ color: "var(--muted)" }}>
          Your inputs are estimates. Nothing is stored or sent anywhere except to generate this analysis.
        </p>
      </main>
    </div>
  );
}
