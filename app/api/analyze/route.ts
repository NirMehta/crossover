import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { vendorDetails, scaleData, buildCosts } = body;

  const prompt = `You are a financial clarity advisor helping a first-time startup founder evaluate a Build vs Buy decision.

Here are their inputs:

VENDOR DETAILS:
- Vendor name: ${vendorDetails.vendorName || "Unnamed vendor"}
- Pricing model: ${vendorDetails.pricingModel}
- Current monthly cost: $${vendorDetails.monthlyCost}
- Contract length: ${vendorDetails.contractLength}
- License type: ${vendorDetails.licenseType}

SCALE & GROWTH:
- Current users/seats: ${scaleData.currentUsers}
- Expected monthly growth rate: ${scaleData.growthRate}%
- Time horizon: ${scaleData.timeHorizon} months

BUILD COST ESTIMATE:
- One-time build cost: $${buildCosts.oneTimeCost}
- Monthly maintenance cost: $${buildCosts.monthlyMaintenance}
- Engineering team size: ${buildCosts.teamSize}

Your task:
1. List exactly 3 hidden costs (one short sentence each, max 20 words per item).
2. Write a verdict of exactly 3 sentences following these strict rules:
   - Sentence 1: State the projected vendor cost at the end of the time horizon in dollar terms.
   - Sentence 2: State the crossover month (if one exists within the horizon) and what the cumulative vendor spend is at that point, or state that no crossover occurs within the horizon and what that means in dollar terms.
   - Sentence 3: End with exactly this sentence: "Factors like your engineering capacity, risk tolerance, and strategic priorities are outside the scope of this analysis and should inform your final decision."
   - NEVER use directive language such as "you should build", "you should buy", "we recommend", "the better choice", "the financially sounder choice", or any equivalent phrasing. Only describe what the numbers show.
3. If the founder did not provide a migration cost, add a "migration_estimate" field with a rough dollar range based on their vendor type (${vendorDetails.pricingModel}) and team size (${buildCosts.teamSize}). Label it as a rough signal only. Format as a short string like "$5,000–$15,000".

Respond with ONLY raw JSON, no markdown, no code fences:
{"hidden_costs":["cost 1","cost 2","cost 3"],"verdict":"3 sentence verdict here.","migration_estimate":"$X–$Y or null if migration cost was already factored in"}`;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY not set" }, { status: 500 });
  }

  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gemini-2.5-flash",
        max_tokens: 4096,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: `Gemini API ${res.status}: ${err}` }, { status: 500 });
    }

    const data = await res.json();
    let raw: string = data.choices?.[0]?.message?.content ?? "";
    console.log("Raw model response:", JSON.stringify(raw));

    // Unwrap double-encoded JSON string
    if (raw.startsWith('"') && raw.endsWith('"')) {
      raw = JSON.parse(raw);
    }

    // Strip markdown fences
    raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();

    // Extract JSON object
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: `No JSON in response: ${raw}` }, { status: 500 });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
