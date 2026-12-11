const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  PageBreak
} = require('docx');
const fs = require('fs');

const AMBER = "F59E0B";
const DARK = "0C0C10";
const SURFACE = "17171E";
const MUTED = "6B7280";
const WHITE = "F0EDE8";

const border = { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" };
const borders = { top: border, bottom: border, left: border, right: border };

function heading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    heading: level,
    spacing: { before: 320, after: 120 },
    children: [new TextRun({ text, bold: true, size: level === HeadingLevel.HEADING_1 ? 32 : 26, font: "Arial" })],
  });
}

function para(text, opts = {}) {
  return new Paragraph({
    spacing: { before: 80, after: 80 },
    children: [new TextRun({ text, font: "Arial", size: 22, ...opts })],
  });
}

function label(text) {
  return new TextRun({ text, font: "Arial", size: 20, color: MUTED });
}

function fieldRow(labelText, value) {
  return new TableRow({
    children: [
      new TableCell({
        borders,
        width: { size: 3000, type: WidthType.DXA },
        shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: labelText, font: "Arial", size: 20, color: MUTED })] })],
      }),
      new TableCell({
        borders,
        width: { size: 6360, type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: value, font: "Arial", size: 20, bold: true })] })],
      }),
    ],
  });
}

function testCaseTable(fields) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [3000, 6360],
    rows: fields.map(([l, v]) => fieldRow(l, v)),
  });
}

function divider() {
  return new Paragraph({
    spacing: { before: 200, after: 200 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "E5E7EB", space: 1 } },
    children: [],
  });
}

function noteBox(text) {
  return new Paragraph({
    spacing: { before: 120, after: 240 },
    indent: { left: 360 },
    children: [new TextRun({ text: `💡 ${text}`, font: "Arial", size: 18, color: "92400E", italics: true })],
  });
}

const testCases = [
  {
    id: "TC-01",
    name: "EdTech Cloud Lab — Non-Rotational Seat Trap",
    context: "An online university for AI skills is paying a cloud lab vendor on non-rotational per-seat licenses. As student enrollment grows, old inactive seats cannot be reassigned. This is the origin story behind Crossover.",
    step1: [
      ["Vendor name", "CloudLab Pro"],
      ["Pricing model", "Per seat"],
      ["Current monthly cost ($)", "3,000"],
      ["Contract length", "1 year"],
      ["License type", "Non-rotational"],
    ],
    step2: [
      ["Current users / seats", "150"],
      ["Expected monthly growth rate", "30%"],
      ["Time horizon", "24 months"],
    ],
    step3: [
      ["One-time build cost ($)", "60,000"],
      ["Monthly maintenance cost ($)", "2,500"],
      ["Engineering team size", "2–3 engineers"],
    ],
    expectedInsight: "With non-rotational licenses and 30% monthly growth, the vendor cost should compound aggressively. Expect crossover around month 10–13. The chart should show a steep vendor curve diverging from a relatively flat build curve after the initial investment.",
  },
  {
    id: "TC-02",
    name: "B2B SaaS — Per-Seat CRM Tool",
    context: "An early-stage B2B SaaS startup is using a CRM on a per-seat basis. The sales team is growing quickly. They are evaluating whether to build a lightweight internal CRM or continue with the vendor.",
    step1: [
      ["Vendor name", "SalesForce Lite"],
      ["Pricing model", "Per seat"],
      ["Current monthly cost ($)", "1,200"],
      ["Contract length", "Month-to-month"],
      ["License type", "Rotational"],
    ],
    step2: [
      ["Current users / seats", "40"],
      ["Expected monthly growth rate", "15%"],
      ["Time horizon", "24 months"],
    ],
    step3: [
      ["One-time build cost ($)", "35,000"],
      ["Monthly maintenance cost ($)", "1,500"],
      ["Engineering team size", "2–3 engineers"],
    ],
    expectedInsight: "Month-to-month contract means low switching cost. Rotational licenses reduce the seat trap. Crossover likely around month 16–18. Good test for whether the chart correctly handles moderate growth with a relatively low build cost.",
  },
  {
    id: "TC-03",
    name: "Fintech — Usage-Based Payment Processing",
    context: "A consumer fintech startup processes payments through a third-party vendor that charges per transaction. As transaction volume grows, costs scale linearly. The team is evaluating building a proprietary payment rail.",
    step1: [
      ["Vendor name", "PayStream"],
      ["Pricing model", "Usage-based"],
      ["Current monthly cost ($)", "5,000"],
      ["Contract length", "Month-to-month"],
      ["License type", "N/A"],
    ],
    step2: [
      ["Current users / seats", "500"],
      ["Expected monthly growth rate", "25%"],
      ["Time horizon", "18 months"],
    ],
    step3: [
      ["One-time build cost ($)", "120,000"],
      ["Monthly maintenance cost ($)", "4,000"],
      ["Engineering team size", "4–6 engineers"],
    ],
    expectedInsight: "High upfront build cost and a large engineering team mean opportunity cost is significant. Usage-based pricing compounds quickly at 25% growth. Expect crossover around month 12–15. Good test for usage-based model math.",
  },
  {
    id: "TC-04",
    name: "No Crossover Case — Flat-Fee Analytics Tool",
    context: "A small startup (4 employees) is using a flat-fee analytics vendor. Since it's a flat fee, vendor cost does not grow with users. The build cost is high relative to the savings. This case should produce no crossover within the 12-month window.",
    step1: [
      ["Vendor name", "DataSight Analytics"],
      ["Pricing model", "Flat fee"],
      ["Current monthly cost ($)", "800"],
      ["Contract length", "1 year"],
      ["License type", "N/A"],
    ],
    step2: [
      ["Current users / seats", "10"],
      ["Expected monthly growth rate", "20%"],
      ["Time horizon", "12 months"],
    ],
    step3: [
      ["One-time build cost ($)", "50,000"],
      ["Monthly maintenance cost ($)", "1,200"],
      ["Engineering team size", "Solo engineer"],
    ],
    expectedInsight: "Flat-fee vendor doesn't scale with users, so vendor cost stays constant. Build cost is high and maintenance exceeds vendor cost. No crossover should appear within 12 months. Good test for the 'no crossover' branch of the UI logic.",
  },
];

const children = [
  new Paragraph({
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: "CROSSOVER", font: "Arial", size: 52, bold: true, color: "0C0C10" })],
  }),
  new Paragraph({
    spacing: { before: 0, after: 320 },
    children: [new TextRun({ text: "Test Cases — Build vs Buy Analysis", font: "Arial", size: 26, color: MUTED })],
  }),
  para("This document contains 4 test cases for manually verifying the Crossover app. Each test case includes inputs for all 3 steps and a description of the expected output. Use these to confirm the cost curve, crossover point, and AI verdict are working correctly."),
  divider(),
];

for (const tc of testCases) {
  children.push(
    new Paragraph({
      spacing: { before: 360, after: 80 },
      children: [
        new TextRun({ text: `${tc.id}  `, font: "Arial", size: 22, bold: true, color: AMBER }),
        new TextRun({ text: tc.name, font: "Arial", size: 28, bold: true }),
      ],
    }),
    para(tc.context, { color: "444444" }),
    new Paragraph({ spacing: { before: 160, after: 60 }, children: [new TextRun({ text: "Step 1 — Vendor Details", font: "Arial", size: 22, bold: true })] }),
    testCaseTable(tc.step1),
    new Paragraph({ spacing: { before: 160, after: 60 }, children: [new TextRun({ text: "Step 2 — Scale & Growth", font: "Arial", size: 22, bold: true })] }),
    testCaseTable(tc.step2),
    new Paragraph({ spacing: { before: 160, after: 60 }, children: [new TextRun({ text: "Step 3 — Build Cost Estimate", font: "Arial", size: 22, bold: true })] }),
    testCaseTable(tc.step3),
    new Paragraph({ spacing: { before: 160, after: 60 }, children: [new TextRun({ text: "Expected Insight", font: "Arial", size: 22, bold: true })] }),
    noteBox(tc.expectedInsight),
    divider(),
  );
}

children.push(
  new Paragraph({
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text: "Reminder: Ethical Guardrails", font: "Arial", size: 22, bold: true })],
  }),
  para("The AI verdict must describe what the numbers show — never recommend a course of action. Check each result for directive language like 'you should build', 'the better choice is', or 'we recommend'. If found, flag it as a prompt regression."),
);

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    children,
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('/Users/nirjarimehta/Desktop/crossover/crossover_test_cases.docx', buf);
  console.log('Written: crossover_test_cases.docx');
});
