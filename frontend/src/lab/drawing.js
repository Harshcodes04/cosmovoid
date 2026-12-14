export const rad = Math.PI / 180;
export const tau = Math.PI * 2;
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function disk(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  disk(ctx, x, y, r, g);
}

export function label(ctx, x, y, text, color = "#eeeaff", size = 12) {
  ctx.font = "550 " + size + "px 'Manrope Variable', sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#060611cf";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function stars(ctx, w, h) {
  let seed = 126;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = "#d6d4ff";
  for (let i = 0; i < w * h / 560; i++) {
    ctx.globalAlpha = rand() ** 3 * .75 + .09;
    const side = .45 + rand() * 1.25;
    ctx.fillRect(rand() * w, rand() * h, side, side);
  }
  ctx.globalAlpha = 1;
}

// Orthographic globe. East is right and north is up when looking down on Earth.
export function project(lat, lon, center) {
  const p = lat * rad, a = (lon - center.lon) * rad, t = center.lat * rad;
  const x = Math.cos(p) * Math.sin(a);
  const v = Math.cos(p) * Math.cos(a);
  return { x, y: Math.sin(t) * v - Math.cos(t) * Math.sin(p), z: Math.cos(t) * v + Math.sin(t) * Math.sin(p) };
}

export function readMap(image, width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = width / 2;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, width, width / 2);
  return ctx.getImageData(0, 0, width, width / 2);
}

// Precompute texture coordinates, limb shading and atmosphere. Rotation at a
// fixed latitude only offsets longitude, so a frame needs no new pixel buffer.
export function globeRenderer(map, size, earth = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frame = ctx.createImageData(size, size);
  const length = size * size;
  const column = new Uint16Array(length);
  const row = new Uint32Array(length);
  const light = new Float32Array(length);
  const rim = new Float32Array(length);
  let latitude;
  let offset;

  function prepare(lat) {
    const cos = Math.cos(lat * rad), sin = Math.sin(lat * rad);
    for (let j = 0; j < size; j++) {
      const y = 1 - (2 * j + 1) / size;
      for (let i = 0; i < size; i++) {
        const x = (2 * i + 1) / size - 1;
        const zz = 1 - x*x - y*y;
        if (zz <= 0) continue;
        const z = Math.sqrt(zz);
        const u = Math.atan2(x, z * cos - y * sin) / tau + .5;
        const v = .5 - Math.asin(clamp(y * cos + z * sin, -1, 1)) / Math.PI;
        const k = j * size + i;
        column[k] = Math.floor(u * map.width);
        row[k] = Math.min(map.height - 1, Math.floor(v * map.height)) * map.width;
        light[k] = .23 + .97 * Math.sqrt(Math.max(0, z * .76 + y * .28 - x * .53));
        if (earth) rim[k] = (1 - z) ** 3;
        frame.data[k*4 + 3] = Math.min(255, zz * size * 100);
      }
    }
  }

  return (lat, lon) => {
    const shift = Math.round(((lon % 360) + 360) / 360 * map.width) % map.width;
    if (latitude === lat && shift === offset) return canvas;
    if (latitude !== lat) prepare(lat);
    latitude = lat;
    offset = shift;
    for (let k = 0; k < length; k++) {
      if (!light[k]) continue;
      const src = 4 * (row[k] + (column[k] + shift) % map.width);
      const dest = 4 * k;
      frame.data[dest] = map.data[src] * light[k] + rim[k] * 60;
      frame.data[dest+1] = map.data[src+1] * light[k] + rim[k] * 130;
      frame.data[dest+2] = map.data[src+2] * light[k] + rim[k] * 220;
    }
    ctx.putImageData(frame, 0, 0);
    return canvas;
  };
}

// Illustrative rotation rates keep surface detail legible at accelerated orbital speeds.
const spinRates = {Mercury:9, Venus:-8, Earth:22, Mars:20, Jupiter:38, Saturn:35, Uranus:-28, Neptune:29};
export function spinningPlanet(name, map, size) {
  const draw = globeRenderer(map, size, name === "Earth");
  return seconds => draw(8, 35 + seconds * spinRates[name]);
}
