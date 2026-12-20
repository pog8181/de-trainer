import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Zap,
  RefreshCw,
  Eraser,
  Info,
  SlidersHorizontal,
  Boxes,
  Moon,
  Sun,
} from "lucide-react";
import Bench from "./components/Bench";
import Protocols from "./components/Protocols";
import Equipment from "./components/Equipment";
import { Modal } from "./components/ui";
import { generate } from "./lib/meter";
import { defaultRange } from "./data/multimeterRanges";
import { variants } from "./data/equipmentVariants";
import "./style.css";
const storage = "de-080209-v1";
function fresh() {
  return {
    scenario: generate(crypto.getRandomValues(new Uint32Array(1))[0]),
    probes: ["", ""],
    active: 0,
    range: defaultRange,
    rel: false,
    answers: {},
    inputs: {},
    variant: variants[0].id,
    page: 0,
  };
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storage)) || fresh();
    saved.probes = saved.probes.map((id) => (id.startsWith("XT:") ? "" : id));
    const s = saved.scenario;
    if (s.metalBondResistance.rail == null) {
      const updated = generate(s.seed, s.createdAt);
      s.measurementPairs = {
        ...updated.measurementPairs,
        ...s.measurementPairs,
      };
      Object.assign(s.metalBondResistance, {
        rail: updated.metalBondResistance.rail,
        sq1: updated.metalBondResistance.sq1,
        sq2: updated.metalBondResistance.sq2,
      });
    }
    if (saved.range === "20") saved.range = defaultRange;
    return saved;
  } catch {
    return fresh();
  }
}
const pages = ["Пусконаладка", "Подбор оборудования"];
function App() {
  const [state, set] = useState(load),
    [about, open] = useState(false),
    [error, fail] = useState(false),
    [reset, bump] = useState(0);
  const [dark, setDark] = useState(() => { try { return localStorage.getItem("de-theme") === "dark"; } catch { return false; } });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("de-theme", dark ? "dark" : "light"); } catch {}
  }, [dark]);
  const patch = (obj) => set((old) => ({ ...old, ...obj }));
  const save = (key, value) =>
    patch({ answers: { ...state.answers, [key]: value } });
  useEffect(() => {
    try {
      localStorage.setItem(storage, JSON.stringify(state));
      fail(false);
    } catch {
      fail(true);
    }
  }, [state]);
  const { page, scenario } = state;
  function clear(all) {
    if (
      !confirm(
        all
          ? "Начать новую попытку? Ответы и временные исходные данные будут очищены."
          : "Очистить ответы во всех таблицах? Измерения и исходные данные сохранятся.",
      )
    )
      return;
    patch(all ? { ...fresh(), page, variant: state.variant } : { answers: {} });
    bump(reset + 1);
  }
  return (
    <>
      <header>
        <div className="wrap">
          <div className="brand">
            <span>
              <Zap />
            </span>
            Тренажёр ДЭ 08.02.09
          </div>
          <nav>
            {pages.map((t, i) => (
              <button
                key={t}
                aria-pressed={i === page}
                onClick={() => patch({ page: i })}
              >
                {i ? <Boxes /> : <SlidersHorizontal />}
                {t}
              </button>
            ))}
          </nav>
          <div className="headerTools">
          <button aria-label={dark ? "Светлая тема" : "Тёмная тема"} title={dark ? "Светлая тема" : "Тёмная тема"} onClick={() => setDark(v => !v)}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            aria-label="О программе"
            title="О программе"
            onClick={() => open(true)}
          >
            <Info />
          </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="line heading">
          <div>
            <h1>{pages[page]}</h1>
            <small>
              Попытка № {scenario.seed}　·　
              {error ? "Сохранение недоступно" : "Автосохранение на устройстве"}
            </small>
          </div>
          <div className="actions">
            <button onClick={() => clear(false)}>
              <Eraser />
              Сбросить таблицы
            </button>
            <button className="primary" onClick={() => clear(true)}>
              <RefreshCw />
              Новая попытка
            </button>
          </div>
        </div>
        <div hidden={!!page}>
          <Bench {...{ state, patch }} />
          <Protocols key={reset} {...{ state, save, patch }} />
        </div>
        <div hidden={!page}>
          <Equipment key={reset} {...{ state, patch, save }} />
        </div>
      </main>
      {about && (
        <Modal title="О программе" close={() => open(false)}>
          <p>
            Учебная модель исправного стенда для ДЭ 08.02.09. Условная
            маркировка двигателя на фото — сверху W2, U2, V2, снизу U1, V1, W1.
            Адреса и сопротивления металлосвязи демонстрационные.
          </p>
          <p>
            Выберите щуп и нажмите на точку или выберите контакт из списка.
            Второй щуп активируется автоматически. Для обнуления сопротивления
            щупов включите REL.
          </p>
          <p>
            OL означает отсутствие соединения или превышение диапазона. Прочерк
            означает, что пара ещё не настроена. Переносите результаты вручную.
          </p>
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);


