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
  names,
  fmt,
  norm,
} from "../lib/equipment";
const colors = {
  correct: "good",
  warning: "warn",
  incorrect: "bad",
  unknown: "",
};
export default function Selection({ v, results, items, save }) {
  const [checked, check] = useState(false),
    [mode, setMode] = useState(""),
    [focus, open] = useState(""),
    [q, query] = useState("");
  const requirements = buildEquipmentRequirements(v, results);
  const ids = Object.keys(requirements);
  const candidates = Object.fromEntries(
    ids.map((id) => [id, findSuitableEquipment(requirements[id], catalog)]),
  );
  const group = (id) =>
    catalog.filter((x) => x.category === requirements[id].category);
  const best = (id) => candidates[id][0];
  function status(id, x) {
    const r = requirements[id];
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
  function fill(entries) {
    const d = { ...items };
    for (const [id, x] of entries)
      if (x) {
        d[id + "-1"] = names[x.category];
        d[id + "-2"] = x.model;
        d[id + "-3"] = describe(x.specs);
      }
    save(d);
    check(false);
    open("");
  }
  function choose(id) {
    query("");
    open(id);
  }
  return (
    <>
      <p>
        Проверяется модель из поля «Тип, марка» по учебной методике. Контакты и
        свободные примечания не оцениваются.
      </p>
      <div className="actions">
        <button onClick={() => setMode(mode === "req" ? "" : "req")}>
          Рассчитать требования
        </button>
        <button onClick={() => choose(ids[0])}>
          Показать подходящие модели
        </button>
        <button onClick={() => setMode("auto")}>Подобрать автоматически</button>
      </div>
      {mode && (
        <>
          <h3>
            {mode === "req" ? "Требования" : "Рекомендации для самопроверки"}
          </h3>
          <p>
            {results
              .map(
                (r) =>
                  r.id + " · " + fmt(r.work) + " А / " + fmt(r.start) + " А",
              )
              .join("  |  ")}{" "}
            (рабочий / пусковой)
          </p>
          <Grid
            heads={[
              "Позиция",
              "Требования",
              ...(mode === "auto" ? ["Рекомендация"] : []),
            ]}
          >
            {ids.map((id) => (
              <tr key={id}>
                <td>{id}</td>
                <td>{describe(requirements[id])}</td>
                {mode === "auto" && (
                  <td>{best(id)?.model ?? status(id, null).message}</td>
                )}
              </tr>
            ))}
          </Grid>
          {mode === "auto" && (
            <button
              className="primary"
              onClick={() => {
                if (
                  ids.some(
                    (id) =>
                      best(id) && [1, 2, 3].some((j) => items[id + "-" + j]),
                  ) &&
                  !confirm(
                    "Заменить введённые данные в строках с рекомендациями?",
                  )
                )
                  return;
                fill(ids.map((id) => [id, best(id)]));
              }}
            >
              Заполнить рекомендуемыми
            </button>
          )}
        </>
      )}
      <Grid heads={[...columns, "Проверка"]}>
        {ids.map((id) => {
          const result = checked ? selected(id) : null;
          return (
            <tr key={id} className={colors[result?.status] || ""}>
              <td>{id}</td>
              {columns.slice(1).map((label, i) => {
                const key = id + "-" + (i + 1),
                  value = items[key] ?? "";
                return (
                  <td key={key}>
                    <input
                      aria-label={id + " " + label}
                      value={value}
                      list={
                        i === 1 ? "list-" + id.replaceAll(" ", "_") : undefined
                      }
                      onChange={(e) => {
                        save({ ...items, [key]: e.target.value });
                        check(false);
                      }}
                    />
                    {i === 1 && (
                      <>
                        <datalist id={"list-" + id.replaceAll(" ", "_")}>
                          {search(value, group(id)).map((x) => (
                            <option key={x.id} value={x.model}>
                              {x.article}
                            </option>
                          ))}
                        </datalist>
                        <button onClick={() => choose(id)}>Модели {id}</button>
                      </>
                    )}
                  </td>
                );
              })}
              <td>{result?.message ?? "—"}</td>
            </tr>
          );
        })}
      </Grid>
      <Actions
        check={() => check(true)}
        clear={() => {
          save({});
          check(false);
        }}
      />
      {focus && (
        <Modal title="Модели IEK" close={() => open("")} wide>
          <div className="actions">
            <select
              aria-label="Позиция"
              value={focus}
              onChange={(e) => choose(e.target.value)}
            >
              {ids.map((id) => (
                <option key={id}>{id}</option>
              ))}
            </select>
            <input
              style={{ width: 260 }}
              aria-label="Поиск по каталогу"
              placeholder="Модель или артикул"
              value={q}
              onChange={(e) => query(e.target.value)}
            />
          </div>
          <p>
            {names[requirements[focus].category]} ·{" "}
            {describe(requirements[focus])}
          </p>
          {!group(focus).length && <p>База этой категории пока не заполнена</p>}
          {group(focus).length > 0 && !search(q, group(focus)).length && (
            <p>Модель не найдена в локальной базе</p>
          )}
          {search(q, [...new Set([...candidates[focus], ...group(focus)])]).map(
            (x) => {
              const res = status(focus, x);
              return (
                <section className="pad" key={x.id}>
                  <div className="line">
                    <b>
                      {x.model} · {x.article}
                    </b>
                    <a
                      href={pdf + "#page=" + (x.source.page + 1)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      IEK · стр. {x.source.page}
                    </a>
                  </div>
                  <p>{describe(x.specs)}</p>
                  <p className={colors[res.status]}>
                    {x === best(focus) && "Рекомендуется · "}
                    {res.message}
                  </p>
                  <button onClick={() => fill([[focus, x]])}>Выбрать</button>
                </section>
              );
            },
          )}
        </Modal>
      )}
    </>
  );
}
