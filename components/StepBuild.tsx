"use client";

import StepLayout from "./StepLayout";
import { BuildCosts } from "./CrossoverApp";

type Props = {
  data: BuildCosts;
  onChange: (d: BuildCosts) => void;
  onBack: () => void;
  onAnalyze: () => void;
};

const inputCls = "w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all focus:border-amber-500";
const selectCls = inputCls + " appearance-none cursor-pointer";
const style = { background: "var(--surface)", borderColor: "var(--border)", color: "var(--foreground)" };

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      {hint && <p className="text-xs mb-2" style={{ color: "var(--muted)" }}>{hint}</p>}
      {children}
    </div>
  );
}

export default function StepBuild({ data, onChange, onBack, onAnalyze }: Props) {
  const set = <K extends keyof BuildCosts>(k: K, v: BuildCosts[K]) =>
    onChange({ ...data, [k]: v });

  const isValid = data.oneTimeCost > 0 && data.monthlyMaintenance >= 0;

  return (
    <StepLayout
      step={3}
      title="Build cost estimate"
      subtitle="What would it take to build this in-house? Use your best estimate."
      onBack={onBack}
      onNext={onAnalyze}
      nextLabel="Run analysis →"
      nextDisabled={!isValid}
    >
      <Field label="One-time build cost ($)" hint="Engineering time, infrastructure setup, and initial development — total upfront investment.">
        <input
          type="number"
          className={inputCls}
          style={style}
          placeholder="e.g. 40000"
          min={0}
          value={data.oneTimeCost || ""}
          onChange={e => set("oneTimeCost", parseFloat(e.target.value) || 0)}
        />
      </Field>

      <Field label="Monthly maintenance cost ($)" hint="Ongoing cost to run and maintain the built solution — engineering time, infrastructure, etc.">
        <input
          type="number"
          className={inputCls}
          style={style}
          placeholder="e.g. 2000"
          min={0}
          value={data.monthlyMaintenance || ""}
          onChange={e => set("monthlyMaintenance", parseFloat(e.target.value) || 0)}
        />
      </Field>

      <Field label="Engineering team size" hint="Used to surface opportunity cost — time spent building can't be spent on your core product.">
        <select
          className={selectCls}
          style={style}
          value={data.teamSize}
          onChange={e => set("teamSize", e.target.value as BuildCosts["teamSize"])}
        >
          <option value="1">Solo engineer</option>
          <option value="2-3">2–3 engineers</option>
          <option value="4-6">4–6 engineers</option>
          <option value="7+">7 or more engineers</option>
        </select>
      </Field>

      <div className="p-4 rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <p className="text-xs" style={{ color: "var(--muted)" }}>
          Unsure? Estimate on the high side. The analysis will surface what you may have missed.
          Claude will identify hidden costs you haven't factored in.
        </p>
      </div>
    </StepLayout>
  );
}
