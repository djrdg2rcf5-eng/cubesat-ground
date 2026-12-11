/**
 * Extrait et valide un champ numérique obligatoire depuis la table des champs décodés.
 */
function parseNumericField(fields, key) {
  const raw = fields[key];
  if (raw === undefined || raw.trim() === "") {
    return null;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/**
 * Parse une ligne de télémétrie simplifiée au format :
 * - v1 : "SAT1|BAT:78|TEMP:24|MODE:NOMINAL"
 * - v2 : "V2|SAT1|BAT:78|TEMP:24|SOLAR:1|MODE:NOMINAL"
 */
export function parseTelemetryFrame(rawLine) {
  if (typeof rawLine !== "string" || rawLine.trim() === "") {
    return { valid: false, error: "Trame vide ou invalide" };
  }

  const parts = rawLine.trim().split("|");
  const isV2 = parts[0] === "V2";
  const offset = isV2 ? 1 : 0;

  const satId = parts[offset];
  if (!satId) {
    return { valid: false, error: "Identifiant satellite manquant" };
  }
  const minParts = offset + 1;
  if(parts.length <= minParts) {
    return { valid: false, error: "Aucune donnée fournie" };
  }
  const fields = {};
  for (let i = offset + 1; i < parts.length; i++) {
    const [key, value] = parts[i].split(":");
    if (!key || value === undefined) {
      return { valid: false, error: `Champ mal formé : ${parts[i]}` };
    }
    fields[key] = value;
  }

  const battery = parseNumericField(fields, "BAT");
  if (battery === null) {
    return { valid: false, error: "Champ BAT manquant ou invalide" };
  }

  const temp = parseNumericField(fields, "TEMP");
  if (temp === null) {
    return { valid: false, error: "Champ TEMP manquant ou invalide" };
  }

  const alert = battery < 20 || temp > 45;

  return {
    valid: true,
    version: isV2 ? "v2" : "v1",
    satId,
    battery,
    temp,
    solarActive: isV2 ? fields.SOLAR === "1" : null,
    mode: fields.MODE || "UNKNOWN",
    alert,
    raw: rawLine.trim(),
  };
}

export function evaluatePassWindow(elevationDeg, minElevationDeg = 15) {
  if (typeof elevationDeg !== "number" || Number.isNaN(elevationDeg)) {
    throw new Error("Élévation invalide");
  }
  return {
    visible: elevationDeg >= minElevationDeg,
    elevationDeg,
    minElevationDeg,
  };
}
