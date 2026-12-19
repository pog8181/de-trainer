const requiredEquipment =
  "QF1 SF1 K1 KM1 KM2 KM3 KK1 KK2 KK3 KT1 HLG1 HLR1 HLY1 HA1 YA1 SB1 SB2 SB3 SQ1 SQ2 SQ3"
    .split(" ")
    .concat("Проводники и кабели");
export const tolerance = 0.05;
// [кВт, cos φ] для расчёта или [кВт, Iраб, Iпуск] для готовых токов.
const sets = [
  [
    [7.5, 10.8, 65],
    [3.2, 5.3, 37.2],
    [4, 7, 48.7],
  ],
  [
    [4, 0.8],
    [2.2, 0.82],
    [3, 0.78],
  ],
  [
    [5.5, 0.85],
    [3, 0.79],
    [1.5, 0.76],
  ],
  [
    [7.5, 0.86],
    [2.2, 0.8],
    [4, 0.84],
  ],
  [
    [3, 0.78],
    [4, 0.82],
    [2.2, 0.79],
  ],
  [
    [5.5, 0.83],
    [1.5, 0.75],
    [3, 0.81],
  ],
  [
    [4, 7.6, 38],
    [2.2, 4.2, 25.2],
    [3, 5.7, 34.2],
  ],
  [
    [5.5, 10, 60],
    [3, 5.6, 28],
    [1.5, 3, 18],
  ],
  [
    [7.5, 13.4, 80.4],
    [2.2, 4, 20],
    [4, 7.4, 51.8],
  ],
  [
    [3, 5.9, 29.5],
    [4, 7.5, 45],
    [2.2, 4.3, 21.5],
  ],
  [
    [5.5, 10.2, 71.4],
    [1.5, 3.1, 15.5],
    [3, 5.8, 34.8],
  ],
];
export const variants = sets.map((rows, i) => {
  const given = i === 0 || i > 5;
  return {
    id: i ? "practice-" + i : "photo",
    title: i
      ? "Вариант " + i + (given ? " · Токи даны" : " · P и cos φ")
      : "Оригинал · Фото преподавателя",
    given,
    image: i ? null : "/variants/original.png",
    voltageLine: 380,
    controlVoltage: 230,
    calculationMode: "sum",
    motors: rows.map(([powerKw, a, b], j) => ({
      id: "M" + (j + 1),
      mechanism: j === 0 ? "Транспортёр" : null,
      powerKw,
      ...(given ? { work: a, start: b } : { cosPhi: a }),
    })),
    requiredEquipment,
    answerKey: Object.fromEntries(requiredEquipment.map((id) => [id, null])),
  };
});
export const columns = [
  "Обозначение",
  "Наименование оборудования",
  "Тип, марка",
  "Технические характеристики",
  "Примечание",
];

