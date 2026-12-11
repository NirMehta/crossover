"use client";

import { useRef } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from "recharts";
import { VendorDetails, ScaleData, BuildCosts, AnalysisResult } from "./CrossoverApp";

type Props = {
  vendorDetails: VendorDetails;
  scaleData: ScaleData;
  buildCosts: BuildCosts;
  analysis: AnalysisResult | null;
  onRestart: () => void;
};

function computeData(vendorDetails: VendorDetails, scaleData: ScaleData, buildCosts: BuildCosts) {
  const { monthlyCost, pricingModel, licenseType } = vendorDetails;
  const { currentUsers, growthRate, timeHorizon } = scaleData;
  const { oneTimeCost, monthlyMaintenance } = buildCosts;

  const data = [];
  let cumulativeVendor = 0;
  let cumulativeBuild = oneTimeCost;
  let crossoverMonth: number | null = null;

  for (let month = 1; month <= timeHorizon; month++) {
    const users = currentUsers * Math.pow(1 + growthRate / 100, month - 1);
    const growthFactor = users / currentUsers;

    let vendorMonthly = monthlyCost;
    if (pricingModel === "per-seat") {
      vendorMonthly = monthlyCost * growthFactor;
    } else if (pricingModel === "usage-based") {
      vendorMonthly = monthlyCost * growthFactor;
    }

    // Non-rotational penalty: accumulate licences, can't recycle old ones
    if (licenseType === "non-rotational" && pricingModel === "per-seat") {
      const totalSeatsEver = currentUsers * (1 - Math.pow(1 + growthRate / 100, month)) / (-(growthRate / 100));
      vendorMonthly = (monthlyCost / currentUsers) * totalSeatsEver;
    }

    cumulativeVendor += vendorMonthly;
    cumulativeBuild += monthlyMaintenance;

    if (crossoverMonth === null && cumulativeBuild <= cumulativeVendor) {
      crossoverMonth = month;
    }

    data.push({
      month,
      vendorCost: Math.round(cumulativeVendor),
      buildCost: Math.round(cumulativeBuild),
      vendorMonthly: Math.round(vendorMonthly),
    });
  }

  return { data, crossoverMonth };
}

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`;
  return `$${n}`;
}

export default function AnalysisScreen({ vendorDetails, scaleData, buildCosts, analysis, onRestart }: Props) {
  const { data, crossoverMonth } = computeData(vendorDetails, scaleData, buildCosts);
  const chartRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  const lastDataPoint = data[data.length - 1];
  const crossoverData = crossoverMonth ? data[crossoverMonth - 1] : null;

  const handleDownload = async () => {
    if (!pageRef.current) return;
    const html2canvas = (await import("html2canvas")).default;
    const jsPDF = (await import("jspdf")).default;

    const canvas = await html2canvas(pageRef.current, {
      backgroundColor: "#0c0c10",
      scale: 2,
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    let yPos = 0;
    const pageHeight = pdf.internal.pageSize.getHeight();

    while (yPos < pdfHeight) {
      if (yPos > 0) pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, -yPos, pdfWidth, pdfHeight);
      yPos += pageHeight;
    }

    pdf.save("crossover-analysis.pdf");
  };

  const isLoading = !analysis;
  const hasError = analysis?.error;

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="px-6 py-5 flex items-center justify-between max-w-4xl mx-auto w-full">
        <span className="text-lg font-semibold tracking-tight">Crossover</span>
        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="text-sm px-4 py-2 rounded-lg border transition-all hover:opacity-80"
            style={{ borderColor: "var(--border)", color: "var(--muted)" }}
          >
            ← Start over
          </button>
          <button
            onClick={handleDownload}
            className="text-sm px-4 py-2 rounded-lg font-medium transition-all hover:opacity-90"
            style={{ background: "var(--accent)", color: "#0c0c10" }}
          >
            Download PDF
          </button>
        </div>
      </nav>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pb-16">
        {/* Printable section */}
        <div ref={pageRef} className="space-y-8">
          {/* Header */}
          <div className="pt-2">
            <div className="text-xs font-medium tracking-widest uppercase mb-2" style={{ color: "var(--accent)" }}>
              Build vs Buy Analysis
            </div>
            <h1 className="text-3xl font-bold">
              {vendorDetails.vendorName ? `${vendorDetails.vendorName} — ` : ""}Crossover Analysis
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
              {scaleData.timeHorizon}-month projection · {scaleData.growthRate}% monthly growth · Generated {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          {/* Key stat */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 p-6 rounded-xl border" style={{ background: crossoverMonth ? "#1a1200" : "var(--surface)", borderColor: crossoverMonth ? "#92400e" : "var(--border)" }}>
              {crossoverMonth ? (
                <>
                  <div className="text-xs font-medium mb-2" style={{ color: "#f59e0b" }}>Crossover point</div>
                  <div className="text-4xl font-bold mb-1" style={{ color: "#f59e0b" }}>Month {crossoverMonth}</div>
                  <div className="text-sm" style={{ color: "var(--muted)" }}>
                    At this point you will have spent {fmt(crossoverData?.vendorCost ?? 0)} with your vendor cumulatively.
                    Building would cost {fmt(crossoverData?.buildCost ?? 0)} — breaking even.
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xs font-medium mb-2" style={{ color: "var(--muted)" }}>Crossover point</div>
                  <div className="text-2xl font-bold mb-1">No crossover in {scaleData.timeHorizon} months</div>
                  <div className="text-sm" style={{ color: "var(--muted)" }}>
                    At your growth rate, the build investment does not break even within the selected horizon.
                    The vendor stays cheaper across this period.
                  </div>
                </>
              )}
            </div>
            <div className="p-6 rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="text-xs font-medium mb-3" style={{ color: "var(--muted)" }}>At month {scaleData.timeHorizon}</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>Total vendor spend</span>
                  <span className="font-semibold" style={{ color: "#60a5fa" }}>{fmt(lastDataPoint.vendorCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>Total build cost</span>
                  <span className="font-semibold" style={{ color: "#34d399" }}>{fmt(lastDataPoint.buildCost)}</span>
                </div>
                <div className="border-t pt-2 mt-2" style={{ borderColor: "var(--border)" }}>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--muted)" }}>Difference</span>
                    <span className="font-bold" style={{ color: lastDataPoint.vendorCost > lastDataPoint.buildCost ? "#34d399" : "#f87171" }}>
                      {fmt(Math.abs(lastDataPoint.vendorCost - lastDataPoint.buildCost))}
                      {lastDataPoint.vendorCost > lastDataPoint.buildCost ? " saved by building" : " saved by buying"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="p-6 rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }} ref={chartRef}>
            <div className="text-sm font-medium mb-4">Cumulative cost over {scaleData.timeHorizon} months</div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a35" />
                <XAxis
                  dataKey="month"
                  label={{ value: "Month", position: "insideBottomRight", offset: -10, fill: "#6b7280", fontSize: 11 }}
                  tick={{ fill: "#6b7280", fontSize: 11 }}
                />
                <YAxis
                  tickFormatter={(v) => fmt(v)}
                  tick={{ fill: "#6b7280", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(val, name) => [fmt(Number(val ?? 0)), name === "vendorCost" ? "Vendor (cumulative)" : "Build (cumulative)"]}
                  labelFormatter={(l) => `Month ${l}`}
                  contentStyle={{ background: "#17171e", border: "1px solid #2a2a35", borderRadius: 8, color: "#f0ede8" }}
                />
                <Legend
                  formatter={(val) => val === "vendorCost" ? "Vendor cost" : "Build cost"}
                  wrapperStyle={{ fontSize: 12 }}
                />
                {crossoverMonth && (
                  <ReferenceLine
                    x={crossoverMonth}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{ value: `Crossover`, fill: "#f59e0b", fontSize: 11, position: "top" }}
                  />
                )}
                <Line type="monotone" dataKey="vendorCost" stroke="#60a5fa" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="buildCost" stroke="#34d399" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Input summary */}
          <div className="p-5 rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="text-xs font-medium mb-3" style={{ color: "var(--muted)" }}>Your inputs</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {[
                ["Pricing model", vendorDetails.pricingModel],
                ["Monthly cost", `$${vendorDetails.monthlyCost.toLocaleString()}`],
                ["Contract", vendorDetails.contractLength],
                ["License", vendorDetails.licenseType],
                ["Current users", scaleData.currentUsers.toLocaleString()],
                ["Growth rate", `${scaleData.growthRate}%/month`],
                ["One-time build", `$${buildCosts.oneTimeCost.toLocaleString()}`],
                ["Monthly maintenance", `$${buildCosts.monthlyMaintenance.toLocaleString()}`],
                ["Team size", buildCosts.teamSize],
              ].map(([k, v]) => (
                <div key={k}>
                  <div style={{ color: "var(--muted)" }}>{k}</div>
                  <div className="font-medium mt-0.5">{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Error state */}
          {hasError && (
            <div className="p-5 rounded-xl border text-sm" style={{ background: "#1c0a0a", borderColor: "#7f1d1d", color: "#fca5a5" }}>
              <div className="font-medium mb-1">Could not generate AI analysis</div>
              <p className="text-xs leading-relaxed font-mono" style={{ color: "#f87171" }}>
                {hasError}
              </p>
            </div>
          )}

          {/* Hidden costs */}
          <div className="p-5 rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="text-xs font-medium mb-3" style={{ color: "var(--accent)" }}>Hidden costs to factor in</div>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-4 rounded animate-pulse" style={{ background: "var(--border)", width: `${60 + i * 10}%` }} />
                ))}
              </div>
            ) : hasError ? (
              <p className="text-xs" style={{ color: "var(--muted)" }}>Not available — see error above.</p>
            ) : (
              <ul className="space-y-2">
                {analysis?.hidden_costs.map((cost, i) => (
                  <li key={i} className="text-sm flex gap-2">
                    <span style={{ color: "var(--accent)" }}>→</span>
                    <span style={{ color: "var(--foreground)" }}>{cost}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Verdict */}
          <div className="p-5 rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="text-xs font-medium mb-3" style={{ color: "var(--accent)" }}>What the numbers mean</div>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-4 rounded animate-pulse" style={{ background: "var(--border)", width: `${90 - i * 5}%` }} />
                ))}
              </div>
            ) : hasError ? (
              <p className="text-xs" style={{ color: "var(--muted)" }}>Not available — see error above.</p>
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: "var(--foreground)" }}>
                {analysis?.verdict}
              </p>
            )}
          </div>

          {/* Migration estimate */}
          {analysis?.migration_estimate && analysis.migration_estimate !== "null" && (
            <div className="p-4 rounded-xl border text-sm" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="text-xs font-medium mb-1" style={{ color: "var(--accent)" }}>Migration cost signal</div>
              <p style={{ color: "var(--foreground)" }}>
                Based on your vendor type and team size, migration costs at this stage typically range from <strong>{analysis.migration_estimate}</strong>. This is a rough signal only and is not included in the cost curve above.
              </p>
            </div>
          )}

          {/* Disclaimer */}
          <div className="p-4 rounded-xl border text-xs leading-relaxed" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
            <strong style={{ color: "var(--foreground)" }}>Disclaimer:</strong> This document was generated by Crossover, a structured thinking tool.
            It is not financial or legal advice. All projections are estimates based on user-provided inputs.
            Consult a qualified advisor before making significant financial decisions.
          </div>
        </div>
      </main>
    </div>
  );
}
