export default [
  [1308, 2.5, 4, "D025-0004"],
  [1310, 4, 6, "0004-0006"],
  [1312, 5.5, 8, "D055-0008"],
  [1314, 7, 10, "0007-0010"],
  [1316, 9, 13, "0009-0013"],
  [1321, 12, 18, "0012-0018"],
].map(([n, adjustmentMin, adjustmentMax, code]) => [
  "thermalRelay",
  "РТИ",
  "РТИ-" + n,
  "DRT10-" + code,
  { adjustmentMin, adjustmentMax },
  750,
]);
