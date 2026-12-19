export function parseRussianNumber(value) {
  const t = String(value ?? "")
    .trim()
    .replace(/\s*(ом|Ω|а|a|в|квт|гц)$/i, "")
    .replace(",", ".");
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(t) && Number.isFinite(+t)
    ? +t
    : null;
}
export const normalizeInfinity = (v) =>
  ["∞", "ol", "1", "бесконечность"].includes(String(v).trim().toLowerCase());
export function compareWithTolerance(actual, expected, tolerance) {
  const n = parseRussianNumber(actual);
  return (
    n !== null &&
    Number.isFinite(expected) &&
    Math.abs(n - expected) <= tolerance + 1e-10
  );
}
export function calculateWorkingCurrent(powerKw, voltageLine, cosPhi) {
  const [p, u, c] = [powerKw, voltageLine, cosPhi].map(parseRussianNumber);
  const i = (p * 1000) / (Math.sqrt(3) * u * c);
  return p > 0 && u > 0 && c > 0 && c <= 1 && Number.isFinite(i) ? i : null;
}
export function calculate(motors, u, mode) {
  const rows = motors.map((m) => {
    if (m.work != null && m.start != null) return { ...m };
    const work = calculateWorkingCurrent(m.powerKw, u, m.cosPhi),
      k = parseRussianNumber(m.startCoefficient);
    return {
      ...m,
      work,
      start:
        k > 0 && work != null && Number.isFinite(work * k) ? work * k : null,
    };
  });
  const sum = (key) =>
    rows.every((r) => r[key] != null)
      ? rows.reduce((s, r) => s + r[key], 0)
      : null;
  return [
    ...rows,
    {
      id: "Итого",
      work: sum("work"),
      start: typeof mode === "function" ? mode(rows) : sum("start"),
    },
  ];
}
export const ru = (v) => String(v ?? "").replace(".", ",");
export const same = (a, b) =>
  String(a ?? "")
    .toLowerCase()
    .replace(/\s/g, "")
    .replaceAll(".", ",") ===
  String(b).toLowerCase().replace(/\s/g, "").replaceAll(".", ",");
