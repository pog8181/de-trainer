export const details = {
  purpose: "Цель измерений",
  mechanism: "Наименование механизма",
  name: "Наименование электрической машины",
  type: "Тип",
  serialNumber: "Заводской номер",
  powerKw: "Мощность, кВт",
  voltage: "Напряжение, В",
  current: "Ток, А",
  speedRpm: "Частота вращения, об/мин",
  frequencyHz: "Частота сети, Гц",
};
export const windings = ["U", "V", "W"].map((p) => [p + "1", p + "2"]);
// TODO заменить учебные адреса и добавить нормативы после получения бланков
export const groups = [
  {
    id: "motor",
    title: "Металлосвязь двигателя",
    pairs: [
      ["PE двигателя", "Корпус двигателя"],
      ["PE-шина", "Корпус двигателя"],
      ["PE-шина", "PE двигателя"],
    ],
  },
  {
    id: "panel",
    title: "Металлосвязь щита",
    pairs: [
      ["XP:PE", "PE-шина"],
      ["PE щита", "Корпус щита"],
      ["XP:PE", "Корпус щита"],
      ["PE-шина", "PE щита"],
      ["PE-шина", "SQ1:PE"],
      ["PE-шина", "SQ2:PE"],
    ],
  },
  {
    id: "iso",
    title: "Проверка отсутствия соединения между обмотками",
    isolated: true,
    pairs: [
      ["U1", "V1"],
      ["V1", "W1"],
      ["W1", "U1"],
    ],
  },
  {
    id: "short",
    title: "Отсутствие КЗ между полюсами QF1",
    isolated: true,
    pairs: [
      ["QF1:1", "QF1:3"],
      ["QF1:3", "QF1:5"],
      ["QF1:5", "QF1:1"],
    ],
  },
].map((g) => ({
  ...g,
  rows: g.pairs.map(([a, b]) => ({
    a,
    b,
    confirmed: false,
    norm: null,
    conclusion: null,
  })),
}));
