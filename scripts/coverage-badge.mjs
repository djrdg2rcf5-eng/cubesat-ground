import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const COLOR_THRESHOLDS = [
  { min: 90, color: "#4c1" },
  { min: 80, color: "#97ca00" },
  { min: 70, color: "#a4a61d" },
  { min: 60, color: "#dfb317" },
  { min: 50, color: "#fe7d37" },
  { min: 0, color: "#e05d44" },
];

function computePct(hit, found) {
  if (!found) return 0;
  return (hit / found) * 100;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Formate un pourcentage pour l'affichage (ex. 92.3% ou 100%).
 */
export function formatPercentage(pct) {
  const rounded = Math.round(pct * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

/**
 * Sélectionne la couleur du badge selon le taux de couverture.
 */
export function pickBadgeColor(pct) {
  const match = COLOR_THRESHOLDS.find((entry) => pct >= entry.min);
  return match ? match.color : "#e05d44";
}

/**
 * Parse un rapport LCOV et agrège les métriques par fichier et globales.
 */
export function parseLcov(lcovText) {
  const files = [];
  let current = null;

  for (const rawLine of String(lcovText).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("SF:")) {
      current = {
        file: line.slice(3).replaceAll("\\", "/"),
        linesFound: 0,
        linesHit: 0,
        branchesFound: 0,
        branchesHit: 0,
        funcsFound: 0,
        funcsHit: 0,
        uncoveredLines: [],
      };
    } else if (current && line.startsWith("DA:")) {
      const [lineNumStr, hitsStr] = line.slice(3).split(",");
      const lineNum = Number(lineNumStr);
      const hits = Number(hitsStr);
      if (Number.isFinite(lineNum) && hits === 0) {
        current.uncoveredLines.push(lineNum);
      }
    } else if (current && line.startsWith("LF:")) {
      current.linesFound = Number(line.slice(3)) || 0;
    } else if (current && line.startsWith("LH:")) {
      current.linesHit = Number(line.slice(3)) || 0;
    } else if (current && line.startsWith("BRF:")) {
      current.branchesFound = Number(line.slice(4)) || 0;
    } else if (current && line.startsWith("BRH:")) {
      current.branchesHit = Number(line.slice(4)) || 0;
    } else if (current && line.startsWith("FNF:")) {
      current.funcsFound = Number(line.slice(4)) || 0;
    } else if (current && line.startsWith("FNH:")) {
      current.funcsHit = Number(line.slice(4)) || 0;
    } else if (current && line === "end_of_record") {
      files.push({
        ...current,
        linePct: computePct(current.linesHit, current.linesFound),
        branchPct: computePct(current.branchesHit, current.branchesFound),
        funcPct: computePct(current.funcsHit, current.funcsFound),
      });
      current = null;
    }
  }

  const totals = files.reduce(
    (acc, item) => ({
      linesFound: acc.linesFound + item.linesFound,
      linesHit: acc.linesHit + item.linesHit,
      branchesFound: acc.branchesFound + item.branchesFound,
      branchesHit: acc.branchesHit + item.branchesHit,
      funcsFound: acc.funcsFound + item.funcsFound,
      funcsHit: acc.funcsHit + item.funcsHit,
    }),
    {
      linesFound: 0,
      linesHit: 0,
      branchesFound: 0,
      branchesHit: 0,
      funcsFound: 0,
      funcsHit: 0,
    }
  );

  return {
    files,
    totals: {
      ...totals,
      linePct: computePct(totals.linesHit, totals.linesFound),
      branchPct: computePct(totals.branchesHit, totals.branchesFound),
      funcPct: computePct(totals.funcsHit, totals.funcsFound),
    },
  };
}

/**
 * Génère un badge SVG local autonome (sans appel à un service tiers).
 */
export function renderCoverageBadgeSvg(pct, label = "coverage") {
  const valueText = formatPercentage(pct);
  const color = pickBadgeColor(pct);
  const labelWidth = Math.max(54, label.length * 7 + 14);
  const valueWidth = Math.max(44, valueText.length * 7 + 14);
  const totalWidth = labelWidth + valueWidth;
  const labelX = Math.round((labelWidth / 2) * 10);
  const valueX = Math.round((labelWidth + valueWidth / 2) * 10);
  const safeLabel = escapeXml(label);
  const safeValue = escapeXml(valueText);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" role="img" aria-label="${safeLabel}: ${safeValue}">
  <title>${safeLabel}: ${safeValue}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${totalWidth}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${labelWidth}" height="20" fill="#555"/>
    <rect x="${labelWidth}" width="${valueWidth}" height="20" fill="${color}"/>
    <rect width="${totalWidth}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="110">
    <text aria-hidden="true" x="${labelX}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)" textLength="${(labelWidth - 10) * 10}">${safeLabel}</text>
    <text x="${labelX}" y="140" transform="scale(.1)" fill="#fff" textLength="${(labelWidth - 10) * 10}">${safeLabel}</text>
    <text aria-hidden="true" x="${valueX}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)" textLength="${(valueWidth - 10) * 10}">${safeValue}</text>
    <text x="${valueX}" y="140" transform="scale(.1)" fill="#fff" textLength="${(valueWidth - 10) * 10}">${safeValue}</text>
  </g>
</svg>`;
}

/**
 * Génère un rapport HTML statique autonome consultable depuis GitHub Pages.
 */
export function renderCoverageHtml(summary) {
  const { files, totals } = summary;
  const rows = files
    .map((file) => {
      const uncovered =
        file.uncoveredLines.length > 0
          ? file.uncoveredLines.join(", ")
          : "Aucune";
      return `<tr>
          <td><code>${escapeXml(file.file)}</code></td>
          <td>${formatPercentage(file.linePct)} (${file.linesHit}/${file.linesFound})</td>
          <td>${formatPercentage(file.branchPct)} (${file.branchesHit}/${file.branchesFound})</td>
          <td>${formatPercentage(file.funcPct)} (${file.funcsHit}/${file.funcsFound})</td>
          <td>${escapeXml(uncovered)}</td>
        </tr>`;
    })
    .join("\n        ");

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Couverture des tests — Station Sol CubeSat 3U</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; margin: 2rem auto; max-width: 900px; padding: 0 1rem; color: #1f2937; }
      header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
      .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
      .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; background: #f9fafb; }
      .card strong { display: block; font-size: 1.5rem; margin-top: 0.25rem; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #e5e7eb; padding: 0.6rem 0.75rem; text-align: left; }
      th { background: #f3f4f6; }
    </style>
  </head>
  <body>
    <header>
      <h1>Couverture des tests — Station Sol CubeSat 3U</h1>
      <img src="./badges/coverage.svg" alt="Badge de couverture" />
    </header>
    <section class="summary">
      <div class="card">Lignes<strong>${formatPercentage(totals.linePct)}</strong><span>${totals.linesHit} / ${totals.linesFound}</span></div>
      <div class="card">Branches<strong>${formatPercentage(totals.branchPct)}</strong><span>${totals.branchesHit} / ${totals.branchesFound}</span></div>
      <div class="card">Fonctions<strong>${formatPercentage(totals.funcPct)}</strong><span>${totals.funcsHit} / ${totals.funcsFound}</span></div>
    </section>
    <table>
      <thead>
        <tr>
          <th>Fichier</th>
          <th>Lignes</th>
          <th>Branches</th>
          <th>Fonctions</th>
          <th>Lignes non couvertes</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  </body>
</html>`;
}

function runUnitTestsWithCoverage(lcovPath) {
  fs.mkdirSync(path.dirname(lcovPath), { recursive: true });
  const testDir = path.resolve("tests/unit");
  const testFiles = fs
    .readdirSync(testDir)
    .filter((name) => name.endsWith(".test.js"))
    .sort()
    .map((name) => path.join("tests", "unit", name));

  const result = spawnSync(
    process.execPath,
    [
      "--test",
      "--experimental-test-coverage",
      "--test-coverage-include=src/**",
      "--test-reporter=spec",
      "--test-reporter-destination=stdout",
      "--test-reporter=lcov",
      `--test-reporter-destination=${lcovPath}`,
      ...testFiles,
    ],
    { stdio: "inherit" }
  );

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function writeGitHubStepSummary(summary) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;

  const { files, totals } = summary;
  const lines = [
    "## Couverture des tests (`node --test`)",
    "",
    "| Fichier | Lignes | Branches | Fonctions | Lignes non couvertes |",
    "| :--- | :---: | :---: | :---: | :--- |",
    ...files.map(
      (f) =>
        `| \`${f.file}\` | ${formatPercentage(f.linePct)} (${f.linesHit}/${f.linesFound}) | ${formatPercentage(f.branchPct)} (${f.branchesHit}/${f.branchesFound}) | ${formatPercentage(f.funcPct)} (${f.funcsHit}/${f.funcsFound}) | ${f.uncoveredLines.join(", ") || "Aucune"} |`
    ),
    `| **Total** | **${formatPercentage(totals.linePct)}** | **${formatPercentage(totals.branchPct)}** | **${formatPercentage(totals.funcPct)}** | — |`,
    "",
  ];
  fs.appendFileSync(summaryPath, lines.join("\n"), "utf8");
}

function main() {
  const args = new Set(process.argv.slice(2));
  const lcovPath = path.resolve("coverage/lcov.info");
  const reportDir = path.resolve("coverage/report");
  const badgePath = path.join(reportDir, "badges", "coverage.svg");
  const htmlPath = path.join(reportDir, "index.html");

  if (args.has("--run")) {
    runUnitTestsWithCoverage(lcovPath);
  }

  const lcovText = fs.readFileSync(lcovPath, "utf8");
  const summary = parseLcov(lcovText);

  fs.mkdirSync(path.dirname(badgePath), { recursive: true });
  fs.writeFileSync(badgePath, renderCoverageBadgeSvg(summary.totals.linePct), "utf8");
  fs.writeFileSync(htmlPath, renderCoverageHtml(summary), "utf8");
  writeGitHubStepSummary(summary);

  console.log(
    `Badge généré (${formatPercentage(summary.totals.linePct)}) : ${path.relative(process.cwd(), badgePath)}`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
