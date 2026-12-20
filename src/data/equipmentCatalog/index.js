import breakers from "./breakers.js";
import contactors from "./contactors.js";
import thermal from "./thermalRelays.js";
import relays from "./relays.js";
import timers from "./timeRelays.js";
import lamps from "./indicators.js";
import boxes from "./enclosures.js";
import cables from "./cables.js";
export const pdf = "https://ep.ru/product/katalogs/IEK/IEK_cat_master_2022.pdf";
export const catalog = [
  ...breakers,
  ...contactors,
  ...thermal,
  ...relays,
  ...timers,
  ...lamps,
  ...boxes,
  ...cables,
].map(
  ([category, series, model, article, specs, page, searchAliases = []]) => ({
    category,
    series,
    model,
    article,
    specs,
    id: article,
    manufacturer: "IEK",
    displayName: "IEK " + model,
    source: { catalog: "IEK 2022", page },
    searchAliases,
  }),
);
