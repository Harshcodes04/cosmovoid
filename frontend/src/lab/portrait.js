import { disk, tau } from "./drawing.js";
import { planets } from "./physics.js";

export function portrait(ctx, image, x, y, radius, index) {
  const rings = front => {
    for (let i = 0; i < 13; i++) {
      const a = (1.3 + i * .068) * radius;
      ctx.strokeStyle = i === 8 ? "#261e25" : i < 4 ? "#ddcca26e" : "#e6d5b8ad";
      ctx.lineWidth = radius * .052;
      ctx.beginPath();
      ctx.ellipse(x,y,a,a*.25,-.34, front ? 0 : Math.PI, front ? Math.PI : tau);
      ctx.stroke();
    }
  };
  if (index === 5) rings(false);
  if (image) ctx.drawImage(image, x-radius, y-radius, radius*2, radius*2);
  else disk(ctx,x,y,radius,planets[index][2]);
  if (index === 5) rings(true);
}
