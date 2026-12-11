import test from "node:test";
import assert from "node:assert/strict";
import {
  parseLcov,
  pickBadgeColor,
  formatPercentage,
  renderCoverageBadgeSvg,
  renderCoverageHtml,
} from "../../scripts/coverage-badge.mjs";

const SAMPLE_LCOV = `TN:
SF:src/telemetry.js
FNF:3
FNH:3
BRF:10
BRH:8
DA:1,1
DA:2,1
DA:3,0
DA:4,2
LF:4
LH:3
end_of_record
TN:
SF:src/utils.js
FNF:2
FNH:1
BRF:4
BRH:2
DA:10,1
DA:11,0
LF:2
LH:1
end_of_record
`;

test("parseLcov agrège les métriques par fichier et globales", () => {
  const summary = parseLcov(SAMPLE_LCOV);

  assert.equal(summary.files.length, 2);
  assert.equal(summary.files[0].file, "src/telemetry.js");
  assert.equal(summary.files[0].linePct, 75);
  assert.deepEqual(summary.files[0].uncoveredLines, [3]);

  assert.equal(summary.totals.linesFound, 6);
  assert.equal(summary.totals.linesHit, 4);
  assert.equal(summary.totals.branchesFound, 14);
  assert.equal(summary.totals.branchesHit, 10);
  assert.equal(summary.totals.funcsFound, 5);
  assert.equal(summary.totals.funcsHit, 4);
  assert.equal(formatPercentage(summary.totals.linePct), "66.7%");
});

test("parseLcov gère un rapport vide sans division par zéro", () => {
  const summary = parseLcov("");
  assert.equal(summary.files.length, 0);
  assert.equal(summary.totals.linePct, 0);
  assert.equal(formatPercentage(summary.totals.linePct), "0%");
});

test("pickBadgeColor retourne la couleur adaptée au pourcentage", () => {
  assert.equal(pickBadgeColor(95), "#4c1");
  assert.equal(pickBadgeColor(82), "#97ca00");
  assert.equal(pickBadgeColor(72), "#a4a61d");
  assert.equal(pickBadgeColor(62), "#dfb317");
  assert.equal(pickBadgeColor(52), "#fe7d37");
  assert.equal(pickBadgeColor(40), "#e05d44");
});

test("renderCoverageBadgeSvg génère un SVG autonome avec le libellé et le taux", () => {
  const svg = renderCoverageBadgeSvg(92.31);

  assert.match(svg, /^<svg\b/);
  assert.match(svg, /<\/svg>$/);
  assert.match(svg, /coverage/);
  assert.match(svg, /92\.3%/);
  assert.match(svg, /#4c1/);
  assert.doesNotMatch(svg, /shields\.io|href="https?:\/\//);
});

test("renderCoverageHtml génère un rapport HTML autonome avec le détail par fichier", () => {
  const summary = parseLcov(SAMPLE_LCOV);
  const html = renderCoverageHtml(summary);

  assert.match(html, /<!doctype html>/i);
  assert.match(html, /src\/telemetry\.js/);
  assert.match(html, /src\/utils\.js/);
  assert.match(html, /66\.7%/);
});
