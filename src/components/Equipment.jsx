import React, { useState, useEffect } from "react";
import { Maximize, FileImage, Calculator, BookOpen } from "lucide-react";
import { variants, columns, tolerance } from "../data/equipmentVariants";
import { calculate, compareWithTolerance, same, ru } from "../lib/math";
import { Actions, Grid, Modal, Zoom, fieldFactory } from "./ui";
const catalogs = import.meta.glob("/src/catalogs/*.pdf", {
  eager: true,
  query: "?url",
  import: "default",
});
function Scheme({ v }) {
  const [url, setUrl] = useState(""),
    [zoom, set] = useState(1),
    [full, open] = useState(false);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  const src = url || v.image;
  const view = src && (
    <>
      <Zoom {...{ zoom, set }} />
      <div className="scheme">
        <img
          alt="Принципиальная схема"
          src={src}
          style={{ width: zoom * 100 + "%" }}
        />
      </div>
    </>
  );
  return (
    <section className="pad">
      <div className="line">
        <h2>
          <FileImage />
          Принципиальная схема
        </h2>
        {src && (
          <button onClick={() => open(true)}>
            <Maximize />
            Открыть на весь экран
          </button>
        )}
      </div>
      {!src && (
        <p>
          Схема относится к закрытой части задания. Можно открыть изображение до
          перезагрузки страницы.
        </p>
      )}
      <input
        type="file"
        aria-label="Загрузить схему"
        accept="image/*"
        onChange={(e) => {
          if (e.target.files[0]) setUrl(URL.createObjectURL(e.target.files[0]));
        }}
      />
      {full ? (
        <Modal title={v.title} wide close={() => open(false)}>
          {view}
        </Modal>
      ) : (
        view
      )}
    </section>
  );
}
export default function Equipment({ state, patch, save }) {
  const v = variants.find((o) => o.id === state.variant) || variants[0];
  const [graded, grade] = useState(false),
    [checked, check] = useState(false);
  const eq = v.id + "eq",
    items = state.answers[eq] || {},
    c = v.id + "calc",
    answers = state.answers[c] || {};
  const equipmentRows = state.inputs?.[v.id]?.equipmentRows ?? v.requiredEquipment;
  const types = [...new Set(v.requiredEquipment.map(id => id.replace(/\d+$/, "")))];
  const [addType, setAddType] = useState("QF");
  function setRows(rows) {
    patch({ inputs: { ...state.inputs, [v.id]: { ...state.inputs?.[v.id], equipmentRows: rows } } });
    grade(false);
  }
  function addRow() {
    const nums = equipmentRows.map(id => id.replace(/\d+$/, "") === addType ? Number(id.match(/\d+$/)?.[0] || 0) : 0);
    const id = addType === "Проводники и кабели" ? addType : addType + (Math.max(0, ...nums) + 1);
    if (!equipmentRows.includes(id)) setRows([...equipmentRows, id]);
  }
  function removeRow(id) {
    const cleaned = Object.fromEntries(Object.entries(items).filter(([k]) => !k.startsWith(id + "-")));
    patch({ inputs: { ...state.inputs, [v.id]: { ...state.inputs?.[v.id], equipmentRows: equipmentRows.filter(x => x !== id) } }, answers: { ...state.answers, [eq]: cleaned } });
    grade(false);
  }
  const item = fieldFactory(items, (d) => {
    save(eq, d);
    grade(false);
  });
  const field = fieldFactory(answers, (d) => {
    save(c, d);
    check(false);
  });
  const rows = v.given
    ? [
        ["P, кВт", "powerKw"],
        ["Iраб, А", "work"],
        ["Iпуск, А", "start"],
      ]
    : [
        ["P, кВт", "powerKw"],
        ["cos φ", "cosPhi"],
      ];
  const results = calculate(v.motors, v.voltageLine, v.calculationMode);
  function change(id) {
    patch({ variant: id });
    check(false);
    grade(false);
  }
  function next() {
    if (variants.length > 1)
      change(variants[(variants.indexOf(v) + 1) % variants.length].id);
    else if (
      confirm(
        "Доступен один вариант. Начать его заново и очистить исходные данные и ответы этого варианта?",
      )
    ) {
      patch({
        answers: { ...state.answers, [c]: {}, [eq]: {} },
        inputs: { ...state.inputs, [v.id]: {} },
      });
      change(v.id);
    }
  }
  return (
    <>
      <div className="actions">
        <select
          aria-label="Вариант"
          value={v.id}
          onChange={(e) => change(e.target.value)}
        >
          {variants.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title}
            </option>
          ))}
        </select>
        <button onClick={next}>Новый вариант</button>
        <button
          onClick={() => {
            const list = variants.filter((x) => x !== v && x.id !== "photo");
            if (list.length)
              change(list[Math.floor(Math.random() * list.length)].id);
          }}
        >
          Случайный вариант
        </button>
        <span>{v.voltageLine} В</span>
      </div>
      {v.image && <Scheme v={v} />}
      <section className="pad">
        <h2>
          <Calculator />
          Исходные данные
        </h2>
        <div className="motorData">
          <Grid heads={["Параметр", ...v.motors.map((m) => m.id)]}>
            {rows.map(([title, key]) => (
              <tr key={key}>
                <th>{title}</th>
                {v.motors.map((m) => (
                  <td key={m.id}>{ru(m[key])}</td>
                ))}
              </tr>
            ))}
          </Grid>
        </div>
        <details key={v.id}>
          <summary style={{ cursor: "pointer" }}>
            {v.given ? "Проверить суммы токов" : "Проверить рабочие токи"}
          </summary>
          <Grid
            heads={[
              "Двигатель",
              "Iраб, А",
              ...(v.given ? ["Iпуск, А"] : []),
              "Проверка",
            ]}
          >
            {results
              .filter((r) => !v.given || r.id === "Итого")
              .map((r) => {
                const ok =
                  compareWithTolerance(
                    answers[r.id + "w"],
                    r.work,
                    tolerance,
                  ) &&
                  (!v.given ||
                    compareWithTolerance(
                      answers[r.id + "s"],
                      r.start,
                      tolerance,
                    ));
                return (
                  <tr
                    key={r.id}
                    className={checked ? (ok ? "good" : "bad") : ""}
                  >
                    <td>{r.id}</td>
                    <td>{field(r.id + "w", r.id + " Iраб", true)}</td>
                    {v.given && (
                      <td>{field(r.id + "s", r.id + " Iпуск", true)}</td>
                    )}
                    <td>
                      {checked ? (ok ? "Верно" : "Проверьте расчёт") : "—"}
                    </td>
                  </tr>
                );
              })}
          </Grid>
          <Actions
            label="Проверить расчёты"
            check={() => check(true)}
            clear={() => {
              save(c, {});
              check(false);
            }}
          />
        </details>
      </section>
      <section className="pad">
        <h2>
          <BookOpen />
          Модуль 3 · Ведомость оборудования
        </h2>
        <p>
          <a style={{ color: "var(--blue)", fontWeight: 600 }} href="https://ep.ru/product/katalogs/IEK/IEK_cat_master_2022.pdf" target="_blank" rel="noopener noreferrer">Каталог IEK (PDF) ↗</a>
        </p>
        {Object.entries(catalogs).map(([name, url]) => (
          <p key={name}>
            <a href={url} target="_blank" rel="noreferrer">
              Открыть каталог · {name.split("/").pop()}
            </a>
          </p>
        ))}
        <div className="actions" style={{marginTop: 16}}>
          <select aria-label="Тип оборудования" value={addType} onChange={e => setAddType(e.target.value)}>
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={addRow}>+ Добавить позицию</button>
        </div>
        <Grid heads={[...columns, "Проверка", "Удалить"]}>
          {equipmentRows.map((id) => {
            const key = v.answerKey[id],
              ok =
                key &&
                key.every(
                  (x, j) =>
                    x == null || same(items[id + "-" + j] ?? (j ? "" : id), x),
                );
            return (
              <tr
                key={id}
                className={!graded || !key ? "" : ok ? "good" : "bad"}
              >
                {columns.map((col, j) => (
                  <td key={col}>
                    {item(id + "-" + j, id + " " + col, false, j ? "" : id)}
                  </td>
                ))}
                <td>
                  {!key
                    ? "Эталон пока не задан"
                    : !graded
                      ? "—"
                      : ok
                        ? "Верно"
                        : "Проверьте выбор"}
                </td>
                <td><button title={"Удалить " + id} aria-label={"Удалить " + id} onClick={() => removeRow(id)}>×</button></td>
              </tr>
            );
          })}
        </Grid>
        <Actions
          check={() => grade(true)}
          clear={() => {
            save(eq, {});
            grade(false);
          }}
        />
      </section>
    </>
  );
}
