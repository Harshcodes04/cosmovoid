import { useEffect, useRef } from "react";

// Radius, inclination and roll are matched to the three illustration plates.
// Coordinates below are fractions of the plate height.
const views = {
  "black-hole": { roll: -0.245, tilt: 0.32, radius: 0.294, outer: 0.76 },
  quasar: { roll: -0.48, tilt: 0.19, radius: 0.045, outer: 0.58 },
  saturn: { roll: -0.36, tilt: 0.17, radius: 0.367, outer: 0.8 },
};

function bloom(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, "#fff");
  light.addColorStop(0.18, color);
  light.addColorStop(1, "transparent");
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function paintOrbit(ctx, scene, particles, seconds, scale) {
  const { roll, tilt, radius, outer } = views[scene];
  ctx.save();
  ctx.translate(scale * 0.75, scale * 0.5);
  ctx.rotate(roll);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.strokeStyle = scene === "black-hole" ? "#ddd1ff" : "#ffe4bb";
  for (const { phase, spread, depth, size } of particles) {
    const r = radius * 1.13 + spread * (outer - radius * 1.13);
    // Inner particles orbit faster. Hide the far side behind the central body.
    const speed = 0.085 / Math.pow(r, 1.5);
    const angle = phase + seconds * speed;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r * tilt + depth * (scene === "saturn" ? 0.003 : 0.017);
    if (x * x + y * y < radius * radius && (y < 0 || (scene === "black-hole" && y < 0.155))) continue;
    ctx.lineWidth = 0.45 + size * 0.85;
    ctx.globalAlpha = (0.18 + size * 0.58) * Math.pow(1 - spread, 0.65);
    ctx.beginPath();
    ctx.moveTo(x * scale, y * scale);
    const trail = Math.min(speed * 0.032, 0.08);
    ctx.lineTo(Math.cos(angle - trail) * r * scale,
      (y + (Math.sin(angle - trail) - Math.sin(angle)) * r * tilt) * scale);
    ctx.stroke();
  }
  if (scene === "black-hole") {
    // Light travels along the near side of the disk before disappearing behind it.
    for (let i = 0; i < 4; i++) {
      const angle = (seconds * 0.48 + i * Math.PI / 4) % Math.PI;
      const distance = scale * (0.57 + i * 0.027);
      ctx.save();
      ctx.translate(distance * Math.cos(angle), distance * tilt * Math.sin(angle));
      ctx.rotate(-Math.atan2(tilt * Math.cos(angle), Math.sin(angle)));
      ctx.scale(1, 0.22);
      ctx.globalAlpha = 0.48 * Math.sin(angle);
      bloom(ctx, 0, 0, scale * 0.17, "#ac84ff");
      ctx.restore();
    }
    // Far-side emission bends over the upper edge of the shadow.
    ctx.rotate(0.245);
    const phase = (seconds * 0.45) % Math.PI;
    ctx.globalAlpha = 0.44 * Math.sin(phase);
    bloom(ctx, -scale * 0.36 * Math.cos(phase), -scale * 0.36 * Math.sin(phase), scale * 0.115, "#aa82ff");
    ctx.strokeStyle = "#b899ff";
    for (let i = 0; i < 100; i++) {
      const { phase, size, depth } = particles[i];
      const angle = (phase + seconds * 0.33) % Math.PI + Math.PI;
      ctx.lineWidth = 0.5 + size;
      ctx.globalAlpha = Math.abs(Math.sin(angle)) * size * 0.57;
      ctx.beginPath();
      ctx.arc(0, 0, scale * (0.35 + 0.034 * depth), angle, angle + size * 0.18);
      ctx.stroke();
    }
  }
  if (scene === "quasar") {
    ctx.rotate(-0.18);
    ctx.globalAlpha = 0.55 + Math.sin(seconds * 2.2) * 0.3;
    bloom(ctx, 0, 0, scale * 0.16, "#ffcca6");
    ctx.strokeStyle = "#a1d8ff";
    for (let i = 0; i < 260; i++) {
      const { phase, spread, depth, size } = particles[i];
      const distance = (phase + seconds * (0.32 + spread * 0.15)) % 0.68;
      const y = distance * Math.sign(depth) * scale;
      const x = depth * distance * scale * 0.11;
      ctx.globalAlpha = size * (0.68 - distance);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x * 1.03, y * 1.03);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export default function SpaceScene({ scene, playing }) {
  const canvas = useRef(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element.getContext("2d");
    if (!ctx) return;

    // Keep the star field in place when pausing or changing the subject.
    let seed = 193;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const particles = Array.from({ length: 1050 }, () => ({
      phase: rand() * 2 * Math.PI, spread: rand(), depth: rand() * 2 - 1, size: rand(),
    }));
    const stars = Array.from({ length: 570 }, () => ({
      x: rand(), y: rand(), phase: rand() * 6.28, size: rand() ** 3,
    }));
    let frame, last = 0, visible = false, width, height, scale, left, top;
    function draw() {
      const time = elapsed.current;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#e7e5ff";
      for (const star of stars) {
        const x = (star.x * width + time * (0.6 + star.size * 2.6)) % width;
        const y = star.y * height;
        if (Math.hypot(x - left - 0.75 * scale, y - top - scale / 2) < views[scene].radius * scale) continue;
        ctx.globalAlpha = 0.37 + 0.33 * Math.sin(time * (0.5 + star.size) + star.phase);
        ctx.beginPath();
        ctx.arc(x, y, 0.32 + star.size * 0.94, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(left, top);
      paintOrbit(ctx, scene, particles, time, scale);
      ctx.restore();
    }

    function resize() {
      const plate = element.previousElementSibling.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      width = box.width;
      height = box.height;
      scale = plate.height;
      left = plate.left - box.left;
      top = plate.top - box.top;
      element.width = width * dpr;
      element.height = height * dpr;
      ctx.scale(dpr, dpr);
      draw();
    }
    function tick(now) {
      if (now - last >= 1000 / 32) {
        elapsed.current += Math.min((now - last) / 1000, 0.08);
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && playing && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(element);
    resizeObserver.observe(element.previousElementSibling);
    inView.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      inView.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [playing, scene]);

  return (
    <div className="space-scene" aria-hidden="true">
      <div className="plate">
        <img key={scene} alt="" fetchPriority="high" src={`/space/${scene}.webp`} />
      </div>
      <canvas ref={canvas} />
    </div>
  );
}
