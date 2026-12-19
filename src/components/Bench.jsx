import React, { useState } from "react";
import { CircuitBoard, IdCard, Gauge, Unplug, Power } from "lucide-react";
import { contacts, panelRail } from "../data/benchConfig";
import { ranges } from "../data/multimeterRanges";
import { useReading } from "../lib/useReading";
import { Zoom, Modal } from "./ui";
import { ru } from "../lib/math";
const editing =
  new URLSearchParams(location.search).get("editHotspots") === "1";
function Plate({ p, close }) {
  const fields = {
    Тип: p.type,
    "Зав. №": p.serialNumber,
    Мощность: ru(p.powerKw) + " кВт",
    Напряжение: p.voltage,
    Соединение: p.connection,
    Ток: p.current,
    Скорость: p.speedRpm + " об/мин",
    Частота: p.frequencyHz + " Гц",
    "cos φ": ru(p.cosPhi),
    Защита: p.protection,
    "Класс изоляции": p.insulationClass,
  };
  return (
    <Modal title="Шильдик двигателя" close={close}>
      <div className="plate">
        <h3>{p.name}</h3>
        {Object.entries(fields).map(
          ([k, v]) =>
            v && (
              <div key={k}>
                {k}
                <b>{v}</b>
              </div>
            ),
        )}
      </div>
    </Modal>
  );
}
export default function Bench({ state, patch }) {
  const [zoom, set] = useState(1),
    [plate, show] = useState(false),
    [coord, mark] = useState("");
  const { scenario, probes, active, rel } = state;
  const range = ranges.find((r) => r.id === state.range) || ranges[0];
  const [value, msg] = useReading(scenario, probes, range, rel);
  function toggleProbe(id) {
    if (editing) return;
    if (!probes.includes(id)) return place(id);
    const index = probes[active] === id ? active : probes.indexOf(id);
    patch({
      probes: probes.map((p, i) => (i === index ? "" : p)),
      active: index,
    });
  }
  function place(id, i = active) {
    patch({ probes: probes.map((p, j) => (j === i ? id : p)), active: 1 - i });
  }
  function locate(e) {
    if (!editing) return;
    const b = e.currentTarget.getBoundingClientRect();
    mark(
      JSON.stringify({
        xPercent: +(((e.clientX - b.left) * 100) / b.width).toFixed(2),
        yPercent: +(((e.clientY - b.top) * 100) / b.height).toFixed(2),
      }),
    );
  }
  return (
    <div className="lab">
      <section className="bench">
        <div className="line bar">
          <h2>
            <CircuitBoard />
            Учебный стенд
          </h2>
          <button onClick={() => patch({ hideMarkers: !state.hideMarkers })}>
            {state.hideMarkers ? "Показать маркеры" : "Скрыть маркеры"}
          </button>
          <Zoom {...{ zoom, set }} />
        </div>
        <div className="help">
          Повторный клик снимает щуп. PE концевиков — винты слева от SQ1 и SQ2 ·
          Увеличьте фото или выберите контакт в списке щупов
        </div>
        <div className="photoScroll">
          <div
            className={state.hideMarkers ? "photo hiddenMarkers" : "photo"}
            style={{ width: zoom * 100 + "%" }}
            onClick={locate}
          >
            <img
              src={`${import.meta.env.BASE_URL}stand.png`}
              alt="Электромонтажный стенд с двигателем"
              draggable="false"
            />
            <div
              aria-hidden="true"
              className="panelRail"
              style={{
                left: panelRail.x / 16.72 + "%",
                top: panelRail.y / 9.41 + "%",
                width: panelRail.width / 16.72 + "%",
                height: panelRail.height / 9.41 + "%",
              }}
            >
              {Array.from({ length: panelRail.count }, (_, i) => (
                <span key={i} />
              ))}
            </div>
            {contacts.map(({ id, xPercent, yPercent }) => (
              <button
                key={id}
                aria-label={id}
                title={id}
                data-name={id}
                data-motor={/^[UVW][12]$/.test(id) || undefined}
                style={{ left: xPercent + "%", top: yPercent + "%" }}
                className={
                  "point " +
                  (probes[0] === id ? "black " : "") +
                  (probes[1] === id ? "red" : "")
                }
                onClick={() => toggleProbe(id)}
              />
            ))}
          </div>
        </div>
        {editing && (
          <div>
            {coord}
            <button onClick={() => navigator.clipboard.writeText(coord)}>
              Скопировать координаты
            </button>
          </div>
        )}
        <div className="line bar foot">
          <span>
            <i />
            Перемычки двигателя сняты
          </span>
          <button className="soft" onClick={() => show(true)}>
            <IdCard />
            Посмотреть шильдик двигателя
          </button>
        </div>
        {plate && (
          <Plate p={scenario.motorNameplate} close={() => show(false)} />
        )}
      </section>
      <section className="meter">
        <div className="line">
          <h2>
            <Gauge />
            Мультиметр
          </h2>
          <button
            title="Обнулить щупы"
            disabled={!range.maxOhms}
            aria-pressed={rel}
            onClick={() => patch({ rel: !rel })}
          >
            REL
          </button>
        </div>
        <div className="lcd" aria-live="polite">
          <small>{rel ? "REL" : range.label}</small>
          <strong>{value}</strong>
          {range.displayUnit}
        </div>
        <div className="message">{msg}</div>
        <details>
          <summary>Когда OL, ∞ или прочерк?</summary>OL с пометкой ∞ — цепи нет,
          например U1–V1 или разные полюса QF1 без внешних связей. При
          перегрузке увеличьте диапазон. Один прочерк — пара не описана. Четыре
          — установите оба щупа.
        </details>
        <div className="ranges">
          {ranges.map((r) => (
            <button
              key={r.id}
              aria-pressed={r === range}
              onClick={() => patch({ range: r.id, rel: rel && !!r.maxOhms })}
            >
              {r.id === "off" && <Power />}
              {r.label}
            </button>
          ))}
        </div>
        <div className="line">
          <b>Щупы</b>
          <button
            className="detach"
            onClick={() => patch({ probes: ["", ""], active: 0 })}
          >
            <Unplug />
            Снять щупы
          </button>
        </div>
        {["COM", "VΩ"].map((port, i) => (
          <div
            className={"probe " + (active === i ? "selected" : "")}
            key={port}
          >
            <button
              aria-pressed={active === i}
              aria-label={i ? "Красный щуп" : "Чёрный щуп"}
              onClick={() => patch({ active: i })}
            >
              <em className={i ? "positive" : ""} />
              {port}
              {active === i && <small>активен</small>}
            </button>
            <select
              aria-label={"Контакт " + port}
              value={probes[i]}
              onChange={(e) => place(e.target.value, i)}
            >
              <option value="">Не выбран</option>
              {contacts.map((c) => (
                <option key={c.id}>{c.id}</option>
              ))}
            </select>
          </div>
        ))}
      </section>
    </div>
  );
}
