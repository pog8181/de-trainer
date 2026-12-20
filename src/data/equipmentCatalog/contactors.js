export default [
  [9, 230],
  [12, 230],
  [18, 230],
  [18, 400],
].map(([ratedCurrent, coilVoltage]) => {
  const n = String(ratedCurrent).padStart(2, "0");
  const name = "КМИ-1" + n + "10";
  return [
    "contactor",
    "КМИ",
    name + " " + coilVoltage + " В",
    "KKM11-0" + n + "-" + coilVoltage + "-10",
    {
      ratedCurrent,
      coilVoltage,
      ac: true,
      voltage: 400,
      poles: 3,
      utilizationCategory: "AC-3",
    },
    716,
    [name + " " + coilVoltage],
  ];
});
