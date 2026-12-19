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

