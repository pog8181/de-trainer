import React, { useState } from "react";
import { ClipboardList } from "lucide-react";
import { details, windings, groups } from "../data/protocolDefinitions";
import { contacts, nodeOf } from "../data/benchConfig";
import { parseRussianNumber } from "../lib/math";
import { settings, pePaths } from "../data/measurementProfiles";
import { makePairKey } from "../lib/meter";
import { normalizeInfinity, compareWithTolerance, same } from "../lib/math";
import { Grid, Actions, fieldFactory } from "./ui";
export default function Protocols({ state, save, patch }) {
  const [tab, select] = useState(0),
    [check, set] = useState(false);
  const key = "protocol" + tab,
    values = state.answers[key] || {},
    group = groups[tab];
  const update = (v) => {
    save(key, v);
    set(false);
  };
  const field = fieldFactory(values, update);
  const p = state.scenario.motorNameplate;
  const isolated = group.isolated;
  const options = contacts
    .filter((c) =>
      tab === 3
        ? c.group === "QF1"
        : isolated
          ? /^[UVW][12]$/.test(c.id)
          : nodeOf(c.id) in pePaths,
    )
    .map((c) => c.id);
  const indices = values.indices ?? group.rows.map((_, i) => i);
  const records = indices.map((i) => {
    const id = "r" + i,
      row = group.rows[i] || {};
    const legacy = (k) => (tab === 3 ? values[k + i] : undefined);
    return {
      id,
      i,
      a: values[id + "a"] ?? legacy("Откуда") ?? row.a ?? "",
      b: values[id + "b"] ?? legacy("Куда") ?? row.b ?? "",
      actual: values[id] ?? legacy("Показание") ?? "",
      conclusion: values[id + "conclusion"] ?? legacy("Вывод") ?? "",
      limit: values[id + "norm"] ?? row.norm ?? "",
    };
  });
  function result(id, a, b, record) {
    if (!check) return ["", "—"];
    if (!a || !b) return ["", "Выберите адреса"];
    if (nodeOf(a) === nodeOf(b)) return ["bad", "Один и тот же узел"];
    const r = state.scenario.measurementPairs[makePairKey(a, b)];
    if (r == null || (record && !!isolated !== (r === "OL")))
      return ["", "Пара вне модели"];
    const answer = record?.actual ?? values[id];
    if (!answer?.trim()) return ["", "Нет показания"];
    const correct =
      r === "OL"
        ? normalizeInfinity(answer)
        : compareWithTolerance(
            answer,
            r,
            record ? settings.bondTolerance : settings.tolerance,
          );
    if (!correct)
      return ["bad", r === "OL" ? "Проверьте соединение" : "Проверьте R и REL"];
    if (!record) return ["good", "Верно"];
    const { limit, conclusion } = record;
    if (!isolated && !String(limit).trim()) return ["", "R верно · нет нормы"];
    const n = parseRussianNumber(String(limit).replace(/^\s*(≤|<=)/, ""));
    if (!isolated && (n == null || n < 0))
      return ["bad", "Укажите предел в Ом"];
    if (!conclusion) return ["", "R верно · нужен вывод"];
    const expected = isolated
      ? "Нет соединения"
      : parseRussianNumber(answer) <= n
        ? "Соответствует"
        : "Не соответствует";
    return same(conclusion, expected)
      ? ["good", "Верно"]
      : ["bad", "Проверьте вывод"];
  }
  function measure(a, b, range) {
    patch({ probes: [a, b], active: 0, range, rel: true });
    document.querySelector(".meter")?.scrollIntoView({ block: "center" });
  }
  function remove(i) {
    const next = { ...values, indices: indices.filter((x) => x !== i) };
    for (const k of ["", "a", "b", "norm", "conclusion"])
      delete next["r" + i + k];
    update(next);
  }
  return (
    <section className="pad protocols">
      <div className="line">
        <h2>
          <ClipboardList />
          Протоколы измерений · учебные формы
        </h2>
      </div>
      <div className="tabs">
        {[
          "Двигатель",
          "Металлосвязь щита",
          "Изоляция",
          "Отсутствие КЗ и вывод",
        ].map((t, i) => (
          <button
            key={t}
            aria-pressed={tab === i}
            onClick={() => {
              select(i);
              set(false);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {!tab && (
        <>
          <h3>Общие сведения</h3>
          <div className="fields">
            {Object.entries(details).map(([k, label]) => {
              const target = String(p[k]).replace(/ [ВА]$/, "");
              const ok = same(values[k], target) || same(values[k], p[k]);
              return (
                <label
                  key={k}
                  className={check && p[k] != null ? (ok ? "good" : "bad") : ""}
                >
                  {label}
                  {field(
                    k,
                    label,
                    ["powerKw", "speedRpm", "frequencyHz"].includes(k),
                  )}
                  {check &&
                    p[k] != null &&
                    (ok ? "Верно" : "Сверьте с шильдиком")}
                </label>
              );
            })}
          </div>
          <h3>Сопротивление обмоток</h3>
          <p>
            Выберите учебный режим MAX Ω и включите REL. Запишите сопротивление
            в омах.
          </p>
          <Grid
            heads={[
              "Маркировка выводов",
              "Схема подключения",
              "Сопротивление, Ом",
              "Проверка",
            ]}
          >
            {windings.map(([a, b]) => {
              const [cls, text] = result(a, a, b);
              return (
                <tr key={a} className={cls}>
                  <td>
                    {a}–{b}
                  </td>
                  <td>
                    <button onClick={() => measure(a, b, "max")}>
                      {a} ─ (Ω) ─ {b}
                    </button>
                  </td>
                  <td>{field(a, a + "–" + b, true)}</td>
                  <td>{text}</td>
                </tr>
              );
            })}
          </Grid>
        </>
      )}

      <div className="line">
        <h3>{group.title} · 200 Ω</h3>
        <small>
          Показаний {records.filter((x) => x.actual.trim()).length} из{" "}
          {records.length}
        </small>
      </div>
      <p>
        «Измерить» ставит щупы и включает REL. Перенесите показание вручную.{" "}
        {isolated
          ? "Для отсутствия связи принимаются ∞, OL, 1. Прочерк означает, что пара не настроена."
          : "Укажите верхний предел из задания. Проверка вывода опирается на введённый предел. Без него проверяется только R."}
      </p>
      {tab === 2 && (
        <p>
          Проверяется отсутствие соединения между обмотками. Это не испытание
          сопротивления изоляции.
        </p>
      )}
      <div className="protocolRows">
        <Grid
          heads={[
            "№",
            "Адрес 1",
            "Адрес 2",
            ...(!isolated ? ["R нормы ≤, Ом"] : []),
            isolated ? "Показание" : "R факт., Ом",
            "Вывод",
            "Проверка",
            "Действия",
          ]}
        >
          {records.map((record, j) => {
            const { id, i, a, b, actual, limit, conclusion } = record;
            const [cls, text] = result(id, a, b, record);
            const choices = isolated
              ? ["Нет соединения", "Есть соединение"]
              : ["Соответствует", "Не соответствует"];
            const label = (s) => s + " · " + (j + 1);
            function put(k, v) {
              update({ ...values, [id + k]: v });
            }
            return (
              <tr key={id} className={cls}>
                <td>{j + 1}</td>
                {["a", "b"].map((k, l) => (
                  <td key={k}>
                    <select
                      aria-label={label("Адрес " + (l + 1))}
                      value={record[k]}
                      onChange={(e) => put(k, e.target.value)}
                    >
                      <option value="">Выберите</option>
                      {[...new Set([...options, record[k]])]
                        .filter(Boolean)
                        .map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                    </select>
                  </td>
                ))}
                {!isolated && (
                  <td>
                    <input
                      aria-label={label("Норма")}
                      inputMode="decimal"
                      placeholder="Из задания"
                      value={limit}
                      onChange={(e) => put("norm", e.target.value)}
                    />
                  </td>
                )}
                <td>
                  <input
                    aria-label={label("Показание")}
                    inputMode={isolated ? "text" : "decimal"}
                    placeholder={isolated ? "—" : "Ом"}
                    value={actual}
                    onChange={(e) => put("", e.target.value)}
                  />
                </td>
                <td>
                  <select
                    aria-label={label("Вывод")}
                    value={conclusion}
                    onChange={(e) => put("conclusion", e.target.value)}
                  >
                    <option value="">Выберите</option>
                    {[...new Set([...choices, conclusion])]
                      .filter(Boolean)
                      .map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                  </select>
                </td>
                <td>{text}</td>
                <td>
                  <div className="actions">
                    <button
                      disabled={!a || !b || nodeOf(a) === nodeOf(b)}
                      onClick={() => measure(a, b, "200")}
                    >
                      Измерить
                    </button>
                    <button
                      aria-label={label("Удалить строку")}
                      onClick={() => remove(i)}
                    >
                      ×
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </Grid>
      </div>
      <label>
        {tab === 3
          ? "Итоговый вывод о работоспособности электроустановки"
          : "Заключение по результатам измерений"}
        {field("summary", "Заключение")}
      </label>
      <Actions
        check={() => set(true)}
        clear={() => {
          if (
            confirm("Очистить текущий протокол и восстановить исходные строки?")
          )
            update({});
        }}
      >
        <button
          onClick={() =>
            update({
              ...values,
              indices: [
                ...indices,
                Math.max(group.rows.length, ...indices) + 1,
              ],
            })
          }
        >
          Добавить строку
        </button>
      </Actions>
    </section>
  );
}
