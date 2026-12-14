import { useLayoutEffect, useRef, useState } from "react";
import { useFrame } from "./useFrame";

export default function Viewport({ draw, label, drag, pick, playing = false, fps, onZoom }) {
  const ref = useRef(null);
  const gesture = useRef(null);
  const [size, setSize] = useState(null);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  function paint(dt) {
    const canvas = ref.current;
    if (!canvas || !size?.width || !size.height) return;
    const { width, height } = size;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const w = Math.round(width * dpr), h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    draw(ctx, width, height, dt);
    ctx.restore();
  }
  useFrame(ref, playing, paint, fps);
  useLayoutEffect(() => { paint(0); });

  return <canvas className={drag ? "lab-canvas draggable" : "lab-canvas"} ref={ref} role="img" aria-label={label}
    tabIndex={drag ? 0 : undefined}
    onKeyDown={e => {
      if (!drag || e.ctrlKey || e.metaKey || e.altKey) return;
      const arrows = {ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]};
      if (Object.hasOwn(arrows,e.key)) {
        e.preventDefault();
        drag(...arrows[e.key]);
      } else if (onZoom && ["+","=","-"].includes(e.key)) {
        e.preventDefault();
        onZoom(e.key==="-" ? -.25 : .25);
      }
    }}
    onPointerDown={e => {
      if (!e.isPrimary || (!drag && !pick)) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current = {x: e.clientX, y: e.clientY, moved: false};
    }}
    onPointerMove={e => {
      const g = gesture.current;
      if (!g || !e.isPrimary) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.moved && Math.hypot(dx,dy) < 4) return;
      drag?.(dx,dy);
      gesture.current = {x:e.clientX, y:e.clientY, moved:true};
    }}
    onPointerCancel={() => { gesture.current = null; }}
    onPointerUp={e => {
      if (!e.isPrimary) return;
      if (gesture.current && !gesture.current.moved) {
        const box = e.currentTarget.getBoundingClientRect();
        pick?.(e.clientX - box.left, e.clientY - box.top);
      }
      gesture.current = null;
    }} />;
}
