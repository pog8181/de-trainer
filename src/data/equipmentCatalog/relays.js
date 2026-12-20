export default [116, 208, 308, 316].map((n) => [
  "intermediateRelay",
  "OIR",
  "OIR-" + n + " AC230V",
  "OIR-" + n + "-AC230V",
  { coilVoltage: 230, ac: true },
  1063,
]);
