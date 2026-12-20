export default [1, 2].map((n) => [
  "timeRelay",
  "ORT",
  "ORT-M" + n + " AC230V",
  "ORT-M" + n + "-AC230V",
  { supplyVoltage: 230, ac: true },
  1048,
]);
