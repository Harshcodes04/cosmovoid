import { useEffect, useRef } from "react";

// Orthographic projection of NASA SVS's equirectangular LROC map.
// Keep lunar north up. The terminator follows the calculated illuminated fraction.
function drawMoon(canvas, pixels, angle, fraction) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width;
  const frame = ctx.createImageData(size, size);
  // Read the canvas buffers once, outside the per-pixel lighting loop.
  const source = pixels.data;
  const target = frame.data;
  const sz = 2 * fraction - 1;
  const sx = (angle < 180 ? 1 : -1) * Math.sqrt(1 - sz * sz);
  const stride = pixels.width;
  for (let row = 0; row < size; row++) {
    const y = 2 * (row + 0.5) / size - 1;
    const v = Math.floor((0.5 + Math.asin(y) / Math.PI) * pixels.height);
    for (let col = 0; col < size; col++) {
      const x = 2 * (col + 0.5) / size - 1;
      const z2 = 1 - x * x - y * y;
      if (z2 < 0) continue;
      const z = Math.sqrt(z2);
      const u = Math.floor((0.5 + Math.atan2(x, z) / (2 * Math.PI)) * stride);
      const i = 4 * (row * size + col);
      const j = 4 * (v * stride + u);
      const light = Math.max(0, sx * x + sz * z);
      const brightness = 0.09 + 1.24 * Math.pow(light, 0.4);
      target[i] = source[j] * brightness + 3;
      target[i + 1] = source[j + 1] * brightness + 4;
      target[i + 2] = source[j + 2] * brightness + 12;
      target[i + 3] = 255;
    }
  }
  ctx.putImageData(frame, 0, 0);
}

export default function LunarDisc({ lunarMap, angle, fraction, size = 540 }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (lunarMap) drawMoon(canvas.current, lunarMap.read(), angle, fraction);
  }, [lunarMap, angle, fraction, size]);
  return <canvas ref={canvas} width={size} height={size} aria-hidden="true" />;
}
