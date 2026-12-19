const common = {
  name: "Асинхронный трёхфазный электродвигатель",
  serialNumberPrefix: "УЧ",
  voltage: "220/380 В",
  connection: "Δ/Y",
  frequencyHz: 50,
  protection: "IP55",
};
export const profiles = [
  {
    ...common,
    id: "motor-68",
    type: "АИС56А4",
    powerKw: 0.06,
    current: "0,56/0,33 А",
    speedRpm: 1360,
    cosPhi: 0.56,
    windingBaseMin: 67.8,
    windingBaseMax: 68.6,
    maxDeviationPercent: 1,
  },
  {
    ...common,
    id: "motor-1",
    type: "АИС100LC4",
    powerKw: 4,
    current: "15,2/8,8 А",
    speedRpm: 1430,
    cosPhi: 0.82,
    windingBaseMin: 0.9,
    windingBaseMax: 1.15,
    maxDeviationPercent: 2,
  },
];
