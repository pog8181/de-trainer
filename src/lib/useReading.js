import { useEffect, useState } from "react";
import { nodeOf } from "../data/benchConfig";
import { settings, pePaths } from "../data/measurementProfiles";
import { read } from "./meter";

// Меняем только модель контакта щупов, сохраняя цепь и ключи проверки.
const offset = crypto.getRandomValues(new Uint32Array(1))[0] % 3;
const pad = Object.fromEntries(
  Object.keys(pePaths).map((id, i) => [id, (offset + i) % 3]),
);
export function useReading(s, probes, range, rel) {
  const [a, b] = probes.map(nodeOf);
  const bond = a !== b && a in pad && b in pad && settings.leads && !rel;
  const contact = bond ? (pad[a] + pad[b]) * settings.contactStep : 0;
  const [value, msg] = read(s, probes, range, rel, contact);
  const moving = bond && range.id === "200" && /^\d/.test(value);
  const [delta, setDelta] = useState(0);
  useEffect(() => {
    if (!moving) {
      setDelta(0);
      return;
    }
    const peaks = settings.peakSteps;
    const peak =
      peaks[crypto.getRandomValues(new Uint32Array(1))[0] % peaks.length];
    setDelta(-1);
    const timers = Array.from({ length: peak + 1 }, (_, i) =>
      setTimeout(() => setDelta(peak - i), settings.settlingMs * (i + 1)),
    );
    return () => timers.forEach(clearTimeout);
  }, [moving, s, probes[0], probes[1], range.id]);
  if (moving && delta)
    return [
      read(s, probes, range, false, contact + delta * range.resolutionOhms)[0],
      "Показание стабилизируется…",
    ];
  return [value, bond ? "Учтены щупы и контакт · REL для протокола" : msg];
}
