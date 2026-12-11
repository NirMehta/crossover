"use client";

import { useState } from "react";
import LandingScreen from "./LandingScreen";
import StepVendor from "./StepVendor";
import StepScale from "./StepScale";
import StepBuild from "./StepBuild";
import AnalysisScreen from "./AnalysisScreen";

export type VendorDetails = {
  pricingModel: "flat-fee" | "per-seat" | "usage-based";
  monthlyCost: number;
  contractLength: "month-to-month" | "1yr" | "2yr" | "3yr+";
  licenseType: "rotational" | "non-rotational" | "na";
  vendorName: string;
};

export type ScaleData = {
  currentUsers: number;
  growthRate: number;
  timeHorizon: 12 | 18 | 24;
};

export type BuildCosts = {
  oneTimeCost: number;
  monthlyMaintenance: number;
  teamSize: "1" | "2-3" | "4-6" | "7+";
};

export type AnalysisResult = {
  hidden_costs: string[];
  verdict: string;
  migration_estimate?: string | null;
  error?: string;
};

type Screen = "landing" | "step1" | "step2" | "step3" | "analysis";

export default function CrossoverApp() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [vendorDetails, setVendorDetails] = useState<VendorDetails>({
    pricingModel: "per-seat",
    monthlyCost: 0,
    contractLength: "month-to-month",
    licenseType: "na",
    vendorName: "",
  });
  const [scaleData, setScaleData] = useState<ScaleData>({
    currentUsers: 0,
    growthRate: 20,
    timeHorizon: 24,
  });
  const [buildCosts, setBuildCosts] = useState<BuildCosts>({
    oneTimeCost: 0,
    monthlyMaintenance: 0,
    teamSize: "2-3",
  });
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  return (
    <div className="min-h-screen" style={{ background: "var(--background)", color: "var(--foreground)" }}>
      {screen === "landing" && (
        <LandingScreen onStart={() => setScreen("step1")} />
      )}
      {screen === "step1" && (
        <StepVendor
          data={vendorDetails}
          onChange={setVendorDetails}
          onNext={() => setScreen("step2")}
        />
      )}
      {screen === "step2" && (
        <StepScale
          data={scaleData}
          onChange={setScaleData}
          onBack={() => setScreen("step1")}
          onNext={() => setScreen("step3")}
        />
      )}
      {screen === "step3" && (
        <StepBuild
          data={buildCosts}
          onChange={setBuildCosts}
          onBack={() => setScreen("step2")}
          onAnalyze={async () => {
            setScreen("analysis");
            try {
              const res = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ vendorDetails, scaleData, buildCosts }),
              });
              const data = await res.json();
              if (!res.ok || data.error) {
                setAnalysis({ hidden_costs: [], verdict: "", error: data.error || data.raw || "API request failed." });
              } else {
                setAnalysis(data);
              }
            } catch (e) {
              setAnalysis({ hidden_costs: [], verdict: "", error: String(e) });
            }
          }}
        />
      )}
      {screen === "analysis" && (
        <AnalysisScreen
          vendorDetails={vendorDetails}
          scaleData={scaleData}
          buildCosts={buildCosts}
          analysis={analysis}
          onRestart={() => {
            setAnalysis(null);
            setScreen("landing");
          }}
        />
      )}
    </div>
  );
}
