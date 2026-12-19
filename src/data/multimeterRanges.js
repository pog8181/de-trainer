export const ranges = [
  ["off", "OFF"],
  ["20", "20 Ω", 20, 0.01, "Ω"],
  ["200", "200 Ω", 200, 0.1, "Ω"],
  ["2k", "2 kΩ", 2000, 1, "kΩ"],
  ["20k", "20 kΩ", 20000, 10, "kΩ"],
  ["200k", "200 kΩ", 200000, 100, "kΩ"],
  ["2m", "2 MΩ", 2e6, 1000, "MΩ"],
  ["20m", "20 MΩ", 2e7, 10000, "MΩ"],
  ["max", "MAX Ω", 2e8, 100000, "MΩ"],
].map(([id, label, maxOhms, resolutionOhms, displayUnit]) => ({
  id,
  label,
  maxOhms,
  resolutionOhms,
  displayUnit,
}));
export const defaultRange = "200";
