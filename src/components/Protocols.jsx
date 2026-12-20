import React, { useState } from "react";
import { ClipboardList } from "lucide-react";
import { details, windings, groups } from "../data/protocolDefinitions";
import { settings } from "../data/measurementProfiles";
import { makePairKey } from "../lib/meter";
import { normalizeInfinity, compareWithTolerance, same } from "../lib/math";
import { Grid, Actions, fieldFactory } from "./ui";
export default function Protocols({ state, save }) {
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
  function result(id, a, b, row = {}) {
    const r = state.scenario.measurementPairs[makePairKey(a, b)];
    if (r == null) return ["", "Эталон пока не задан"];
    const correct =
      r === "OL"
        ? normalizeInfinity(values[id])
        : compareWithTolerance(
            values[id],
            r,
            row.a ? settings.bondTolerance : settings.tolerance,
          );
    const other = ["norm", "conclusion"].every(
      (k) => row[k] == null || same(values[id + k], row[k]),
    );
    return !check
      ? ["", "—"]
      : correct && other
        ? ["good", row.a && !row.norm ? "R верно" : "Верно"]
        : ["bad", correct ? "Проверьте вывод и норму" : "Проверьте R"];
  }
  return (
    <section className="pad">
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
            Выберите учебный режим MAX Ω и включите REL.
            Запишите сопротивление в омах.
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
                    {a} ─ (Ω) ─ {b}
                  </td>
                  <td>{field(a, a + "–" + b, true)}</td>
                  <td>{text}</td>
                </tr>
              );
            })}
          </Grid>
        </>
      )}
      {tab === 3 ? (
        <>
          <h3>Модуль 2 · Проверка отсутствия короткого замыкания · 200 Ω</h3>
          <p>
            Укажите пары по схеме вашего щита. Без приложения 4 адреса и выводы
            остаются для самостоятельной проверки. OL может означать превышение
            диапазона.
          </p>
          <Grid heads={["Адрес 1", "Адрес 2", "Показание", "Вывод"]}>
            {groups[1].rows.map((_, i) => (
              <tr key={i}>
                {["Откуда", "Куда", "Показание", "Вывод"].map((k) => (
                  <td key={k}>{field(k + i, k + " " + (i + 1))}</td>
                ))}
              </tr>
            ))}
          </Grid>
          <label>
            Вывод о работоспособности электроустановки по результатам проверки
            металлосвязи и отсутствия КЗ
            {field("summary", "Вывод о работоспособности электроустановки")}
          </label>
          <div className="actions">
            <button onClick={() => update({})}>Очистить</button>
          </div>
        </>
      ) : (
        <>
          <h3>{group.title} · 200 Ω</h3>
          <p>
            Запишите число в омах при измеренной связи. Для изолированной пары
            укажите ∞ или OL. Прочерк — нет данных, вывод не делайте.
          </p>
          {tab === 0 && (
            <p>
              Модуль 3 · Задание 2. Проверьте цепь защитного проводника от
              кросс-модуля до двигателя. В модели за исходную точку принята
              PE-шина.
            </p>
          )}
          {tab === 2 && (
            <p>
              Дополнительное упражнение. OL между обмотками не подтверждает
              нормативное сопротивление изоляции.
            </p>
          )}
          {group.rows.some((r) => !r.confirmed) && (
            <p className="warn">
              Учебные адреса. Проверяется только фактическое показание
              {group.isolated
                ? " (∞, OL, 1 или «бесконечность»)."
                : " с REL на диапазоне 200 Ω. Нормативы пока не заданы."}
            </p>
          )}
          <Grid
            heads={[
              "Адрес 1",
              "Адрес 2",
              "R нормативное, Ом",
              "R фактическое, Ом",
              "Вывод о соответствии",
              "Проверка",
            ]}
          >
            {group.rows.map((row, i) => {
              const id = "r" + i,
                a = values[id + "a"] ?? row.a,
                b = values[id + "b"] ?? row.b;
              const [cls, text] = result(id, a, b, row);
              return (
                <tr key={id} className={cls}>
                  <td>{field(id + "a", "Адрес 1", false, row.a)}</td>
                  <td>{field(id + "b", "Адрес 2", false, row.b)}</td>
                  <td>{field(id + "norm", "Норма")}</td>
                  <td>{field(id, "Фактическое R", !group.isolated)}</td>
                  <td>{field(id + "conclusion", "Вывод")}</td>
                  <td>{text}</td>
                </tr>
              );
            })}
          </Grid>
          <Actions check={() => set(true)} clear={() => update({})} />
        </>
      )}
    </section>
  );
}

