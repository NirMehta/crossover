"use client";

import StepLayout from "./StepLayout";
import { VendorDetails } from "./CrossoverApp";

type Props = {
  data: VendorDetails;
  onChange: (d: VendorDetails) => void;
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

export default function StepVendor({ data, onChange, onNext }: Props) {
  const set = (k: keyof VendorDetails, v: string | number) =>
    onChange({ ...data, [k]: v });

  const isValid = data.monthlyCost > 0;

  return (
    <StepLayout
      step={1}
      title="Your vendor deal"
      subtitle="Tell us about the vendor relationship you're evaluating."
      onNext={onNext}
      nextDisabled={!isValid}
    >
      <Field label="Vendor name" hint="Optional — used only for the analysis narrative.">
        <input
          className={inputCls}
          style={style}
          placeholder="e.g. Acme Cloud Labs"
          value={data.vendorName}
          onChange={e => set("vendorName", e.target.value)}
        />
      </Field>

      <Field label="Pricing model" hint="How does the vendor charge you?">
        <select
          className={selectCls}
          style={style}
          value={data.pricingModel}
          onChange={e => set("pricingModel", e.target.value as VendorDetails["pricingModel"])}
        >
          <option value="flat-fee">Flat fee — same price regardless of usage</option>
          <option value="per-seat">Per seat — scales with users</option>
          <option value="usage-based">Usage-based — scales with consumption</option>
        </select>
      </Field>

      <Field label="Current monthly cost ($)" hint="What are you paying right now per month?">
        <input
          type="number"
          className={inputCls}
          style={style}
          placeholder="e.g. 2500"
          min={0}
          value={data.monthlyCost || ""}
          onChange={e => set("monthlyCost", parseFloat(e.target.value) || 0)}
        />
      </Field>

      <Field label="Contract length" hint="How locked in are you?">
        <select
          className={selectCls}
          style={style}
          value={data.contractLength}
          onChange={e => set("contractLength", e.target.value as VendorDetails["contractLength"])}
        >
          <option value="month-to-month">Month-to-month</option>
          <option value="1yr">1 year</option>
          <option value="2yr">2 years</option>
          <option value="3yr+">3 years or more</option>
        </select>
      </Field>

      <Field label="License type" hint="Non-rotational licenses can't be reassigned — a hidden cost trap as you scale.">
        <select
          className={selectCls}
          style={style}
          value={data.licenseType}
          onChange={e => set("licenseType", e.target.value as VendorDetails["licenseType"])}
        >
          <option value="rotational">Rotational — seats can be reassigned</option>
          <option value="non-rotational">Non-rotational — seats are locked to one user</option>
          <option value="na">Not applicable</option>
        </select>
      </Field>

      {data.licenseType === "non-rotational" && (
        <div className="p-4 rounded-xl border text-sm" style={{ background: "#1c1008", borderColor: "#92400e", color: "#fbbf24" }}>
          ⚠ Non-rotational licenses compound as you grow. Old licenses for churned or inactive users can't be reused — you pay for them forever.
        </div>
      )}
    </StepLayout>
  );
}
