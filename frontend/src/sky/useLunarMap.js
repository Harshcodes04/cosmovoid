import { useEffect, useState } from "react";

export function useLunarMap(size = 540) {
  const [lunarMap, setLunarMap] = useState(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const buffer = document.createElement("canvas");
      // The phase strip uses smaller discs than the homepage planner.
      buffer.width = Math.min(img.width, size * 4);
      buffer.height = Math.round(buffer.width * img.height / img.width);
      const ctx = buffer.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, buffer.width, buffer.height);
      const pixels = ctx.getImageData(0, 0, buffer.width, buffer.height);
      // Keep the large pixel array out of React's state traversal in development.
      setLunarMap({ read: () => pixels });
    };
    img.src = "/space/moon.jpg";
    return () => { img.onload = null; };
  }, [size]);
  return lunarMap;
}
