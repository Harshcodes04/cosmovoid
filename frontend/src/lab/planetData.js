// Equatorial diameter in km, gravity in m/s², mean temperature in °C,
// mean solar distance in millions of km. NASA Planetary Fact Sheet.
export const facts = {
  Mercury: [4879, 3.7, 167, 57.9],
  Venus: [12104, 8.9, 464, 108.2],
  Earth: [12756, 9.8, 15, 149.6],
  Mars: [6792, 3.7, -65, 228],
  Jupiter: [142984, 23.1, -110, 778.5],
  Saturn: [120536, 9, -140, 1432],
  Uranus: [51118, 8.7, -195, 2867],
  Neptune: [49528, 11, -200, 4515],
};

export function comparison(name, imperial) {
  const [diameter, gravity, temp, distance] = facts[name];
  const units = imperial ? 1 / 1.609344 : 1;
  const length = imperial ? " mi" : " km";
  return [
    Math.round(diameter * units).toLocaleString("en-US") + length,
    (imperial ? gravity / .3048 : gravity).toFixed(1) + (imperial ? " ft/s²" : " m/s²"),
    (imperial ? Math.round(temp * 1.8 + 32) + " °F" : temp + " °C"),
    (distance * units).toFixed(1) + "M" + length,
  ];
}
