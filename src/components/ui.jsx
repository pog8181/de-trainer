import React, { useEffect, useRef } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw, CheckCheck } from "lucide-react";
export function Modal({ title, close, children, wide }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      className={wide ? "wide" : ""}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="pad">
        <div className="line">
          <h2>{title}</h2>
          <button aria-label="Закрыть" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Zoom({ zoom, set }) {
  return (
    <div className="zoom">
      <button
        aria-label="Уменьшить"
        disabled={zoom <= 1}
        onClick={() => set(zoom - 0.5)}
      >
        <ZoomOut />
      </button>
      <button onClick={() => set(1)}>{zoom * 100}%</button>
      <button
        aria-label="Увеличить"
        disabled={zoom >= 4}
        onClick={() => set(zoom + 0.5)}
      >
        <ZoomIn />
      </button>
    </div>
  );
}
export function Grid({ heads, children }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {heads.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
export function Actions({ check, clear, label = "Проверить", children }) {
  return (
    <div className="actions">
      <button className="primary" onClick={check}>
        <CheckCheck />
        {label}
      </button>
      {children}
      <button onClick={clear}>
        <RotateCcw />
        Очистить
      </button>
    </div>
  );
}
export function fieldFactory(values, update) {
  return (key, label, num = false, initial = "", hint = "—") => (
    <input
      aria-label={label}
      inputMode={num ? "decimal" : "text"}
      placeholder={hint}
      value={values[key] ?? initial}
      onChange={(e) => update({ ...values, [key]: e.target.value })}
    />
  );
}
