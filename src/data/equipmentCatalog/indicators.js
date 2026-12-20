export default ["красная", "жёлтая", "зелёная"].map((color, i) => [
  "indicator",
  "AD16DS",
  "AD16DS 230 В " + color,
  "BLS10-ADDS-230-K0" + (4 + i) + "-16",
  { voltage: 230, color, ac: true },
  777,
  ["AD16DS " + color],
]);
