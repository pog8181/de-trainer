// TODO сверить маркировку, шины и положение вспомогательных контактов по схеме.
// Проценты получаются из координат на оригинале 1672 × 941.
export const contacts = [];
function add(label, x, y, group) {
  contacts.push({
    id: label,
    label,
    group,
    xPercent: +((100 * x) / 1672).toFixed(3),
    yPercent: +((100 * y) / 941).toFixed(3),
  });
}
function row(group, labels, xs, y) {
  labels.split(" ").forEach((id, i) => add(id, xs[i], y, group));
}
row("Двигатель", "W2 U2 V2", [1246, 1296, 1346], 584);
row("Двигатель", "U1 V1 W1", [1246, 1296, 1346], 656);
add("PE двигателя", 1398, 626, "Двигатель");
add("Корпус двигателя", 1369, 802, "Двигатель");
add("Корпус щита", 49, 886, "Щит");
// На длинной колодке вывода кабелей измерений нет.
const nodes = new Map();
for (const [bus, ys] of [
  ["N-шина", [282, 315, 349, 383]],
  ["PE-шина", [425, 459, 493, 527]],
]) {
  ys.forEach((y, i) => {
    const id = i ? bus + " · " + (i + 1) : bus;
    add(id, 1073, y, "Щит");
    nodes.set(id, bus);
  });
}
export const nodeOf = (id) => nodes.get(id) ?? id;
for (const [group, xs, top, bottom] of [
  ["QF1", [137, 179, 221], 219, 391],
  ["SF1", [305], 219, 391],
  ["KM1", [470, 514, 558], 212, 393],
  ["KM2", [691, 735, 779], 212, 393],
  ["KK1", [545, 586, 626], 496, 597],
]) {
  xs.forEach((x, i) => {
    add(group + ":" + (2 * i + 1), x, top, group);
    add(group + ":" + (2 * i + 2), x, bottom, group);
  });
}
for (const [km, x] of [
  ["KM1", 424],
  ["KM2", 824],
]) {
  add(km + ":A1", x, 262, km);
  add(km + ":A2", x, 357, km);
}
row("KK1", "KK1:95 KK1:96", [675, 710], 533);
row("KK1", "KK1:97 KK1:98", [675, 710], 597);
for (const [id, x, y] of [
  ["L1", 171, 696],
  ["L2", 215, 665],
  ["L3", 259, 696],
  ["N", 167, 748],
  ["PE", 214, 774],
])
  add("XP:" + id, x, y, "XP");
// Нумерация кнопок и концевиков условная, по положению на фото.
for (const [group, x, y] of [
  ["SB1", 1250, 281],
  ["SB2", 1352, 281],
  ["SB3", 1454, 281],
  ["SQ1", 494, 772],
  ["SQ2", 693, 772],
]) {
  for (let i = 0; i < 4; i++)
    add(
      group + ":" + (i + 1),
      x + (i % 2) * 41,
      y + Math.floor(i / 2) * 35,
      group,
    );
}
add("SQ1:PE", 460, 768, "SQ1");
add("SQ2:PE", 658, 768, "SQ2");
export const panelRail = { x: 1210, y: 392, width: 300, height: 52, count: 5 };
for (let i = 0; i < panelRail.count; i++) {
  const id = i ? "PE щита · " + (i + 1) : "PE щита";
  add(
    id,
    panelRail.x + ((i + 0.5) * panelRail.width) / panelRail.count,
    panelRail.y + panelRail.height / 2,
    "Щит",
  );
  nodes.set(id, "PE щита");
}
