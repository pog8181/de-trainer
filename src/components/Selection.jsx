import React, { useState } from "react";
import { Grid, Actions, Modal } from "./ui";
import { columns } from "../data/equipmentVariants";
import { catalog, pdf } from "../data/equipmentCatalog/index";
import {
  buildEquipmentRequirements,
  findSuitableEquipment,
  validateEquipmentSelection,
  describe,
  search,
  norm,
  names,
} from "../lib/equipment";
const colors = {
  correct: "good",
  warning: "warn",
  incorrect: "bad",
  unknown: "",
};
export default function Selection({ v, results, items, save }) {
  const [checked, check] = useState(false);
  const [review, showReview] = useState(false);
  const finished = !!items.finished;
  const requirements = buildEquipmentRequirements(v, results);
  const defaults = Object.keys(requirements);
  const ids = items.rows ?? defaults;
  const [type, setType] = useState("KM");
  const family = (id) =>
    /^Кабель/.test(id) ? "Кабель" : id.replace(/\d+$/, "");
  const types = [...new Set(defaults.map(family))];
  const missing = defaults.filter((id) => !ids.includes(id));
  function add() {
    let id = missing.find((x) => family(x) === type);
    if (!id) {
      let n = 1;
      do {
        id = type + (type === "Кабель" ? " М" : "") + n++;
      } while (ids.includes(id));
    }
    save({ ...items, rows: [...ids, id] });
    check(false);
  }
  function remove(id) {
    const copy = { ...items, rows: ids.filter((x) => x !== id) };
    for (let j = 1; j <= 4; j++) delete copy[id + "-" + j];
    save(copy);
    check(false);
  }
  function fill() {
    const d = { ...items };
    for (const id of ids) {
      const x = best(id);
      if (!x || norm(items[id + "-2"])) continue;
      d[id + "-1"] ||= names[x.category];
      d[id + "-2"] = x.model;
      d[id + "-3"] ||= describe(x.specs);
    }
    save(d);
    check(false);
    showReview(false);
  }
  const candidates = Object.fromEntries(
    ids.map((id) => [
      id,
      requirements[id] ? findSuitableEquipment(requirements[id], catalog) : [],
    ]),
  );
  const group = (id) =>
    catalog.filter((x) => x.category === requirements[id].category);
  const best = (id) => candidates[id][0];
  function status(id, x) {
    const r = requirements[id];
    if (!r)
      return {
        status: "unknown",
        message: "Дополнительная позиция без проверки",
      };
    if (!x && r.category === "breaker" && !r.curve)
      return {
        status: "unknown",
        message: "Для характеристики нужны пусковые токи",
      };
    if (r.category === "cable" && !r.cores)
      return {
        status: "unknown",
        message: "Требуется уточнить количество жил",
      };
    if (!group(id).length)
      return {
        status: "unknown",
        message: "База этой категории пока не заполнена",
      };
    return validateEquipmentSelection(x, r, best(id));
  }
  function selected(id) {
    const value = items[id + "-2"];
    if (!norm(value)) return { message: "Не заполнено", status: "unknown" };
    const matches = search(value, catalog);
    return status(id, matches.length === 1 ? matches[0] : null);
  }

  function feedback(id) {
    const res = selected(id);
    if (res.status === "correct") return { ...res, message: "Подходит" };
    if (res.status === "warning")
      return { ...res, message: "Подходит с запасом. Есть меньший номинал." };
    return res;
  }
  const started = ids.some((id) => norm(items[id + "-2"]));
  function finish() {
    if (
      !confirm(
        "Завершить подбор для этого варианта? Ведомость сохранится без возможности редактирования до новой попытки.",
      )
    )
      return;
    save({ ...items, finished: true });
  }
  return (
    <>
      <p>
        Введите модель или артикул в поле «Тип, марка». Проверка оценивает это
        поле. Остальные графы заполняйте самостоятельно.
      </p>
      {!finished && (
        <div className="actions">
          <select
            aria-label="Тип оборудования"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {types.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button onClick={add}>Добавить строку</button>
          <button disabled={!ids.length} onClick={() => showReview(true)}>
            Подобрать автоматически
          </button>
        </div>
      )}
      {(checked || finished) && missing.length > 0 && (
        <p className="warn">Отсутствуют позиции — {missing.join(", ")}</p>
      )}
      <Grid heads={[...columns, ...(checked || finished ? ["Проверка"] : [])]}>
        {ids.map((id) => {
          const result = checked || finished ? feedback(id) : null;
          return (
            <tr key={id} className={colors[result?.status] || ""}>
              <td>
                {id}
                {!finished && (
                  <button
                    aria-label={"Удалить " + id}
                    onClick={() => remove(id)}
                  >
                    Удалить
                  </button>
                )}
              </td>
              {columns.slice(1).map((label, i) => {
                const key = id + "-" + (i + 1);
                return (
                  <td key={key}>
                    <input
                      aria-label={id + " " + label}
                      autoComplete="off"
                      readOnly={finished}
                      value={items[key] ?? ""}
                      onChange={(e) => {
                        check(false);
                        save({ ...items, [key]: e.target.value });
                      }}
                    />
                  </td>
                );
              })}
              {result && <td>{result.message}</td>}
            </tr>
          );
        })}
      </Grid>
      {finished ? (
        <div className="actions">
          <b>Подбор завершён</b>
          <button className="primary" onClick={() => showReview(true)}>
            Показать ответы
          </button>
          <button
            onClick={() => {
              if (
                confirm(
                  "Очистить ведомость этого варианта и начать подбор заново?",
                )
              ) {
                check(false);
                save({});
              }
            }}
          >
            Повторить подбор
          </button>
        </div>
      ) : (
        <div className="actions">
          <button className="primary" onClick={() => check(true)}>
            Проверить
          </button>
          <button disabled={!started} onClick={finish}>
            Завершить попытку
          </button>
          <button
            onClick={() => {
              check(false);
              save({});
            }}
          >
            Очистить
          </button>
        </div>
      )}
      {review && (
        <Modal
          wide
          title={finished ? "Разбор ведомости" : "Автоподбор"}
          close={() => showReview(false)}
        >
          {!finished && (
            <button className="primary" onClick={fill}>
              Заполнить пустые строки
            </button>
          )}
          <p>
            Показаны примеры подходящих моделей. Ваши ответы сохранены отдельно.
          </p>
          <Grid
            heads={["Позиция", "Ваш ответ", "Пример из каталога", "Требования"]}
          >
            {ids.map((id) => {
              const x = best(id);
              return (
                <tr key={id}>
                  <td>{id}</td>
                  <td>{items[id + "-2"] || "—"}</td>
                  <td>
                    {x ? (
                      <>
                        {x.model}
                        <br />
                        <a
                          href={pdf + "#page=" + (x.source.page + 1)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {x.article}
                        </a>
                      </>
                    ) : (
                      status(id, null).message
                    )}
                  </td>
                  <td>{requirements[id] ? describe(requirements[id]) : "—"}</td>
                </tr>
              );
            })}
          </Grid>
        </Modal>
      )}
    </>
  );
}
