import test from "node:test";
import assert from "node:assert/strict";
import { generate, read } from "./src/lib/meter.js";
import { ranges } from "./src/data/multimeterRanges.js";
import {
  parseRussianNumber,
  normalizeInfinity,
  calculateWorkingCurrent,
  calculate,
} from "./src/lib/math.js";
test("Сценарии и измерения", () => {
  const ids = new Set();
  for (const seed of [1, 1000, 2500, 10000, 50000]) {
    const s = generate(seed, 0),
      p = s.motorNameplate;
    ids.add(p.id);
    assert.deepEqual(s, generate(seed, 0));
    const r = Object.values(s.windingResistance);
    assert.ok(
      Math.max(...r) / Math.min(...r) <= 1 + p.maxDeviationPercent / 100,
    );
    const show = (a, b, i = "max", rel = true) =>
      read(
        s,
        [a, b],
        ranges.find((x) => x.id === i),
        rel,
      )[0];
    assert.equal(show("U1", "U2"), show("U2", "U1"));
    assert.equal(show("U1", "V2"), "OL");
    assert.equal(show("U1", "U1"), "0,00");
    assert.notEqual(show("U1", "U1", "max", false), "0,00");
    assert.equal(show("U1", "XP:N"), "—");
    assert.equal(show("U1", "U2", "off"), "OFF");
    assert.equal(show("U1", ""), "----");
    assert.equal(show("U1", "U2"), r[0].toFixed(2).replace(".", ","));
    assert.equal(
      ranges.some((x) => x.maxOhms === 20),
      false,
    );
    assert.match(show("PE щита", "Корпус щита", "200"), /^0,\d$/);
    assert.equal(
      show("U1", "U2", "2k"),
      (Math.round(r[0]) / 1000).toFixed(3).replace(".", ","),
    );
  }
  assert.equal(ids.size, 2);
});
test("Расчёт и ввод", () => {
  assert.equal(parseRussianNumber(" 68,3 Ом "), 68.3);
  assert.ok(["OL", "ol", "1", "бесконечность", "∞"].every(normalizeInfinity));
  for (const c of [0, null, "", 1.2])
    assert.equal(calculateWorkingCurrent(4, 380, c), null);
  const m = { powerKw: 4, cosPhi: "0,8", startCoefficient: 5 };
  const rows = calculate([m, m], 380);
  assert.equal(rows[2].start.toFixed(2), "75.97");
});
