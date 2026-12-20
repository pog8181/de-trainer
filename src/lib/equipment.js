import { examMethod as defaults } from "../data/examMethod.js";
export const fmt = (n) =>
  Number.isFinite(n) ? n.toFixed(2).replace(".", ",") : "—";
export function buildEquipmentRequirements(v, rows, m = defaults) {
  const total = rows.at(-1),
    k = total.start != null && total.work > 0 ? total.start / total.work : null;
  const ranges = m.breakerCurveRanges;
  const band = ranges.findLast((x) => k >= x.min && k <= x.max);
  const curve =
    band &&
    ranges[
      Math.min(
        ranges.length - 1,
        ranges.indexOf(band) + Number(m.promoteBreakerCurve),
      )
    ].curve;
  const line = v.voltageLine ?? m.lineVoltage,
    control = v.controlVoltage ?? m.controlVoltage;
  const req = {};
  for (const id of v.requiredPositions ?? v.requiredEquipment) {
    const current = rows.find((x) => x.id === v.equipmentMapping?.[id])?.work;
    const cable = v.cableRequirements?.find((c) => c.id === id);
    if (id === "QF1")
      req[id] = {
        category: "breaker",
        poles: m.mainPoles,
        curve,
        voltageMin: line,
        minRatedCurrent:
          total.work == null ? null : total.work * m.workingCurrentReserve,
      };
    else if (id === "SF1") {
      const { voltage, ...rest } = m.controlBreaker;
      req[id] = { category: "breaker", ...rest, voltageMin: voltage };
    } else if (m.colors[id])
      req[id] = {
        category: "indicator",
        color: m.colors[id],
        voltage: control,
        ac: true,
      };
    else if (/^KM/.test(id))
      req[id] = {
        category: "contactor",
        ...m.contactor,
        minRatedCurrent: current,
        voltageMin: line,
        coilVoltage: control,
        ac: true,
      };
    else if (/^KK/.test(id))
      req[id] = { category: "thermalRelay", targetCurrent: current };
    else if (id === "K1")
      req[id] = {
        category: "intermediateRelay",
        coilVoltage: control,
        ac: true,
      };
    else if (id === "KT1")
      req[id] = {
        category: "timeRelay",
        supplyVoltage: control,
        ac: true,
        ...v.timer,
      };
    else if (id === "ЩУ") req[id] = { category: "enclosure", ...m.enclosure };
    else if (cable) {
      const { phases, neutral, pe, currentSource } = cable;
      req[id] = {
        category: "cable",
        purpose: cable.purpose === "control" ? "control" : "power",
        material: "медь",
        cores: [phases, neutral, pe].every(Number.isInteger)
          ? { phases, neutral, pe, total: phases + neutral + pe }
          : null,
        minRatedCurrent:
          currentSource === "totalWorkingCurrent"
            ? total.work
            : (rows.find((r) => r.id === currentSource?.split(".")[0])?.work ??
              cable.current),
        voltageMin: cable.purpose === "control" ? control : line,
        ...cable.specs,
      };
    }
  }
  return req;
}
export const names = {
  breaker: "Автоматический выключатель",
  contactor: "Контактор",
  indicator: "Сигнальная лампа",
  thermalRelay: "Тепловое реле",
  timeRelay: "Реле времени",
  intermediateRelay: "Промежуточное реле",
  enclosure: "Корпус металлический с монтажной панелью",
  cable: "Кабель",
};
const labels = {
  poles: "Полюса",
  curve: "Характеристика",
  ratedCurrent: "Номинал, А",
  minRatedCurrent: "Ток от, А",
  voltageMin: "Напряжение от, В",
  voltage: "Напряжение, В",
  coilVoltage: "Катушка, В",
  supplyVoltage: "Питание, В",
  ac: "Переменный ток",
  color: "Цвет",
  utilizationCategory: "Применение",
  targetCurrent: "Ток двигателя, А",
  adjustmentMin: "От, А",
  adjustmentMax: "До, А",
  type: "Тип",
  material: "Материал",
  mounting: "Монтаж",
  hasMountingPlate: "Монтажная панель",
  climate: "Исполнение",
  ip: "IP",
  dimensions: "Размер, мм",
  cores: "Жилы",
  crossSectionMm2: "Сечение, мм²",
  purpose: "Назначение",
  brand: "Марка",
  delay: "Выдержка, с",
  function: "Функция",
};
function show(k, x) {
  if (x == null) return "уточнить";
  if (typeof x === "boolean") return x ? "да" : "нет";
  if (k === "cores")
    return (
      x.total + " (фазы " + x.phases + ", N " + x.neutral + ", PE " + x.pe + ")"
    );
  if (Array.isArray(x)) return x.join("×");
  if (typeof x === "number" && !Number.isInteger(x)) return fmt(x);
  return { power: "силовой", control: "управление" }[x] ?? x;
}
export const describe = (r) =>
  Object.entries(r)
    .filter(([k]) => k !== "category")
    .map(([k, x]) => (labels[k] ?? k) + " " + show(k, x))
    .join(" · ");
const result = (status, message) => ({ status, message });
export function validateEquipmentSelection(item, r, best) {
  if (!item || !r)
    return result("unknown", "Модель не найдена или введена неоднозначно");
  const s = item.specs;
  if (item.category !== r.category)
    return result("incorrect", "Требуется " + names[r.category]);
  if (r.category === "cable" && !r.cores)
    return result("unknown", "Требуется уточнить количество жил");
  const missing = [],
    errors = [];
  if (r.category === "cable" && (!s.brand || !(s.crossSectionMm2 > 0)))
    missing.push("марку и сечение");
  for (const [k, v] of Object.entries(r)) {
    if (k === "category") continue;
    if (k === "poles" && r.category === "contactor" && s.poles == null)
      continue;
    if (k === "targetCurrent") {
      if (v == null || s.adjustmentMin == null || s.adjustmentMax == null)
        missing.push(labels[k]);
      else if (v < s.adjustmentMin || v > s.adjustmentMax)
        errors.push(
          fmt(v) +
            " А вне диапазона " +
            s.adjustmentMin +
            "–" +
            s.adjustmentMax +
            " А",
        );
      continue;
    }
    if (k === "delay") {
      if (s.minSeconds == null || s.maxSeconds == null) missing.push(labels[k]);
      else if (v < s.minSeconds || v > s.maxSeconds)
        errors.push("Нет выдержки " + v + " с");
      continue;
    }
    const min = k === "minRatedCurrent" || k === "voltageMin";
    const x =
      k === "minRatedCurrent"
        ? (s.ratedCurrent ?? s.permissibleCurrentA)
        : k === "voltageMin"
          ? (s.voltage ?? s.voltageRating)
          : s[k];
    if (v == null || x == null) {
      missing.push(
        k === "curve" ? "характеристику по пусковым токам" : (labels[k] ?? k),
      );
      continue;
    }
    if (
      min
        ? x < v
        : typeof v === "object"
          ? Object.keys(v).some((key) => v[key] !== x[key])
          : x !== v
    )
      errors.push(
        (labels[k] ?? k) + " " + show(k, x) + ", нужно " + show(k, v),
      );
  }
  if (errors.length) return result("incorrect", errors.join(". "));
  if (missing.length)
    return result("unknown", "Уточните " + missing.join(", "));
  if (
    best &&
    r.minRatedCurrent != null &&
    s.ratedCurrent > best.specs.ratedCurrent
  )
    return result(
      "warning",
      "Подходит с запасом. Ближайший номинал " + best.specs.ratedCurrent + " А",
    );
  return result("correct", "Подходит · " + describe(r));
}
export function findSuitableEquipment(r, catalog) {
  const score = (s) =>
    r.category === "thermalRelay"
      ? -Math.min(
          r.targetCurrent - s.adjustmentMin,
          s.adjustmentMax - r.targetCurrent,
        )
      : (s.ratedCurrent ?? s.crossSectionMm2 ?? 0);
  return catalog
    .filter((i) => validateEquipmentSelection(i, r).status === "correct")
    .sort((a, b) => score(a.specs) - score(b.specs));
}
const letters = {
  а: "a",
  в: "b",
  с: "c",
  е: "e",
  н: "h",
  к: "k",
  м: "m",
  о: "o",
  р: "p",
  т: "t",
  х: "x",
  у: "y",
  ё: "е",
  "×": "x",
};
export const norm = (x) =>
  String(x ?? "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[а-я×]/g, (c) => letters[c] ?? c)
    .replace(/[^a-zа-я0-9]/g, "");
export function search(q, list) {
  const text = norm(q);
  if (!text) return list;
  const match = (i, exact) =>
    [i.model, i.article, i.displayName, ...i.searchAliases].some((x) =>
      exact ? norm(x) === text : norm(x).includes(text),
    );
  const hits = list.filter((i) => match(i, true));
  return hits.length ? hits : list.filter((i) => match(i, false));
}
