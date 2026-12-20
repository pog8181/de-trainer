import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "./src/data/equipmentCatalog/index.js";
import { variants } from "./src/data/equipmentVariants.js";
import { calculate } from "./src/lib/math.js";
import {
  buildEquipmentRequirements as build,
  findSuitableEquipment as find,
  validateEquipmentSelection as validate,
  search,
} from "./src/lib/equipment.js";
test("Проверка по характеристикам", () => {
  const req = build(variants[0], [
    { id: "M1", work: 13.9 },
    { work: 29.84, start: 179.04 },
  ]);
  const get = (q) => search(q, catalog)[0];
  const status = (q, id) =>
    validate(get(q), req[id], find(req[id], catalog)[0]).status;
  assert.ok(Math.abs(req.QF1.minRatedCurrent - 34.316) < 1e-8);
  assert.equal(find(req.QF1, catalog)[0].specs.ratedCurrent, 40);
  for (const [id, q, res] of [
    ["QF1", "D32 3P", "incorrect"],
    ["QF1", "D40 3P", "correct"],
    ["QF1", "D50 3P", "warning"],
    ["KM1", "КМИ11210", "incorrect"],
    ["KM1", "КМИ11810 230", "correct"],
    ["KM1", "КМИ11810 400", "incorrect"],
    ["KK1", "РТИ1321", "correct"],
    ["KK1", "РТИ1316", "incorrect"],
    ["HLG1", "AD16DS красная", "incorrect"],
    ["HLG1", "AD16DS зелёная", "correct"],
    ["ЩУ", "ЩМП 60.50.20 УХЛ1 IP66", "correct"],
    ["SF1", "нет такой", "unknown"],
  ])
    assert.equal(status(q, id), res, q);
  const x = get("КМИ11810 230");
  assert.equal(
    validate({ ...x, specs: { ...x.specs, contacts: 99 } }, req.KM1).status,
    "correct",
  );
});
test("Варианты и отсутствующие данные", () => {
  for (const v of variants) {
    const req = build(v, calculate(v.motors, v.voltageLine));
    assert.equal(Object.keys(req).length, 17);
    for (const [id, r] of Object.entries(req)) {
      const ok = find(r, catalog);
      if (r.category === "cable" || (id === "QF1" && !v.given))
        assert.equal(ok.length, 0);
      else assert.ok(ok.length, v.title + id);
    }
  }
});
