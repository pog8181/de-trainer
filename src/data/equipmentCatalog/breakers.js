export default [
  [1, "C", 16],
  ...["C", "D"].flatMap((c) =>
    [16, 20, 25, 32, 40, 50, 63].map((n) => [3, c, n]),
  ),
].map(([poles, curve, ratedCurrent]) => [
  "breaker",
  "ВА47-29",
  "ВА47-29 " + poles + "P " + curve + ratedCurrent,
  "MVA20-" + poles + "-0" + ratedCurrent + "-" + curve,
  { poles, curve, ratedCurrent, voltage: poles === 1 ? 230 : 400 },
  poles === 1 ? 26 : 28,
  [
    curve + ratedCurrent + " " + poles + "P",
    poles + "P " + curve + ratedCurrent,
  ],
]);
