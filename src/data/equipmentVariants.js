import { examMethod } from "./examMethod.js";
const cableRequirements = ["Ввод", "Кабель М1", "Кабель М2", "Кабель М3"].map(
  (id, i) => ({
    id,
    purpose: i ? "motor" : "input",
    currentSource: i ? "M" + i : "totalWorkingCurrent",
    phases: 3,
    neutral: null,
    pe: null,
  }),
);
const requiredEquipment = "QF1 SF1 HLG1 HLR1 HLY1 KM1 KM2 KK1 KK2 KK3 KT1 K1 ЩУ"
  .split(" ")
  .concat(cableRequirements.map((c) => c.id));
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
    voltageLine: examMethod.lineVoltage,
    controlVoltage: examMethod.controlVoltage,
    calculationMode: "sum",
    motors: rows.map(([powerKw, a, b], j) => ({
      id: "M" + (j + 1),
      mechanism: j === 0 ? "Транспортёр" : null,
      powerKw,
      ...(given ? { work: a, start: b } : { cosPhi: a }),
    })),
    requiredEquipment,
    requiredPositions: requiredEquipment,
    cableRequirements,
    equipmentMapping: { KM1: "M1", KM2: "M2", KK1: "M1", KK2: "M2", KK3: "M3" },
  };
});
export const columns = [
  "Обозначение",
  "Наименование оборудования",
  "Тип, марка",
  "Технические характеристики",
  "Примечание",
];
