import { nodeOf } from "../data/benchConfig.js";
import { profiles } from "../data/motorProfiles.js";
import { windings, groups } from "../data/protocolDefinitions.js";
import { settings, pePaths, extraPairs } from "../data/measurementProfiles.js";
export const makePairKey = (a, b) => [a, b].map(nodeOf).sort().join("::");
export function generate(seed, createdAt = Date.now()) {
  let n = seed;
  const rand = () =>
    (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  const between = (a, b) => a + (b - a) * rand();
  const p = profiles[Math.floor(rand() * profiles.length)];
  const motorNameplate = {
    ...p,
    serialNumber: p.serialNumberPrefix + "-" + String(seed).padStart(6, "0"),
  };
  const base = between(p.windingBaseMin, p.windingBaseMax);
  const measurementPairs = {},
    windingResistance = {},
    metalBondResistance = {};
  const put = (a, b, r) => (measurementPairs[makePairKey(a, b)] = r);
  windings.forEach(([a, b], i) => {
    const r = base * (1 + (between(-0.49, 0.49) * p.maxDeviationPercent) / 100);
    windingResistance[a + "_" + b] = r;
    put(a, b, r);
    for (const other of windings.slice(i + 1))
      for (const x of other) {
        put(a, x, "OL");
        put(b, x, "OL");
      }
  });
  for (const id of new Set(Object.values(pePaths).flat()))
    metalBondResistance[id] = between(...settings.bond);
  for (const [a, path] of Object.entries(pePaths))
    for (const [b, path2] of Object.entries(pePaths)) {
      const segments = [...new Set([...path, ...path2])].filter(
        (s) => path.includes(s) !== path2.includes(s),
      );
      put(
        a,
        b,
        segments.reduce((sum, k) => sum + metalBondResistance[k], 0),
      );
    }
  for (const g of groups)
    if (g.isolated) for (const { a, b } of g.rows) put(a, b, "OL");
  // Учебный стенд без внешних перемычек между полюсами QF1.
  for (const left of [1, 2, 3, 4, 5, 6])
    for (const right of [1, 2, 3, 4, 5, 6])
      if (Math.ceil(left / 2) !== Math.ceil(right / 2))
        put("QF1:" + left, "QF1:" + right, "OL");
  for (const pair of extraPairs) put(...pair);
  return {
    seed,
    createdAt,
    motorProfileId: p.id,
    motorNameplate,
    windingResistance,
    metalBondResistance,
    measurementPairs,
    leadResistance: settings.leads ? between(...settings.lead) : 0,
  };
}
export function read(s, [a, b], range, rel, contact = 0) {
  if (!range.maxOhms) return ["OFF", "Выберите диапазон сопротивления"];
  if (!a || !b)
    return [
      "----",
      a || b ? "Установите второй щуп" : "Выберите две точки на стенде",
    ];
  const r = nodeOf(a) === nodeOf(b) ? 0 : s.measurementPairs[makePairKey(a, b)];
  if (
    r == null &&
    [a, b].some((x) => /^SQ[12]:[1-4]$/.test(x)) &&
    [a, b].some((x) => pePaths[nodeOf(x)])
  )
    return ["—", "Для корпуса выберите SQ1:PE или SQ2:PE"];
  if (r == null) return ["—", "Нет данных о связи этой пары"];
  if (r === "OL") return ["OL", "∞ · Нет соединения в модели"];
  const value = r + (rel ? 0 : s.leadResistance + contact);
  if (value > range.maxOhms)
    return ["OL", "Превышен предел · Увеличьте диапазон"];
  const step = range.resolutionOhms,
    unit = { Ω: 1, kΩ: 1000, MΩ: 1e6 }[range.displayUnit];
  return [
    ((Math.round(value / step) * step) / unit)
      .toFixed(Math.round(Math.log10(unit / step)))
      .replace(".", ","),
    rel ? "Сопротивление щупов вычтено" : "Учтено сопротивление щупов",
  ];
}
