// Временные учебные сопротивления участков PE, Ом
export const settings = {
  leads: true,
  lead: [0.1, 0.25],
  bond: [0.008, 0.022],
  tolerance: 0.0051,
  contactStep: 0.1,
  settlingMs: 480,
  peakSteps: [2, 3, 4],
  bondTolerance: 0.050001,
};
export const pePaths = {
  "XP:PE": ["input"],
  "PE-шина": [],
  "SQ1:PE": ["sq1"],
  "SQ2:PE": ["sq2"],
  "Корпус щита": ["panel"],
  "PE щита": ["panel", "rail"],
  "PE двигателя": ["line"],
  "Корпус двигателя": ["line", "frame"],
};
export const extraPairs = []; // [контакт, контакт, число Ом или 'OL']

