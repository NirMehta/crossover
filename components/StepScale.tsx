"use client";

import StepLayout from "./StepLayout";
import { ScaleData } from "./CrossoverApp";

type Props = {
  data: ScaleData;
  onChange: (d: ScaleData) => void;
  onBack: () => void;
  onNext: () => void;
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

export default function StepScale({ data, onChange, onBack, onNext }: Props) {
  const set = <K extends keyof ScaleData>(k: K, v: ScaleData[K]) =>
    onChange({ ...data, [k]: v });

  const isValid = data.currentUsers > 0;

  return (
    <StepLayout
      step={2}
      title="Scale & growth"
      subtitle="How fast are you growing, and how far out do you want to look?"
      onBack={onBack}
      onNext={onNext}
      nextDisabled={!isValid}
    >
      <Field label="Current users / seats" hint="How many users or seats are you paying for right now?">
        <input
          type="number"
          className={inputCls}
          style={style}
          placeholder="e.g. 150"
          min={1}
          value={data.currentUsers || ""}
          onChange={e => set("currentUsers", parseInt(e.target.value) || 0)}
        />
      </Field>

      <Field
        label={`Expected monthly growth rate — ${data.growthRate}%`}
        hint="Your best estimate of how fast your user count grows per month."
      >
        <div className="mt-1">
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            value={data.growthRate}
            onChange={e => set("growthRate", parseInt(e.target.value))}
            className="w-full h-2 rounded-full cursor-pointer"
            style={{ accentColor: "#f59e0b" }}
          />
          <div className="flex justify-between text-xs mt-1" style={{ color: "var(--muted)" }}>
            <span>5% (steady)</span>
            <span>50% (fast)</span>
            <span>100% (hyper-growth)</span>
          </div>
        </div>
      </Field>

      <Field label="Time horizon" hint="How far out do you want to project?">
        <select
          className={selectCls}
          style={style}
          value={data.timeHorizon}
          onChange={e => set("timeHorizon", parseInt(e.target.value) as ScaleData["timeHorizon"])}
        >
          <option value={12}>12 months</option>
          <option value={18}>18 months</option>
          <option value={24}>24 months</option>
        </select>
      </Field>

      <div className="p-4 rounded-xl border text-sm" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <p className="text-xs" style={{ color: "var(--muted)" }}>
          These are estimates, not forecasts. Use your gut — the model shows how sensitive your crossover point is to growth rate, which is the insight that matters.
        </p>
      </div>
    </StepLayout>
  );
}
