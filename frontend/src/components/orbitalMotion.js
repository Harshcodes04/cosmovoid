// World coordinates are in units of the illustration height, centred on the subject.
const tau = 2 * Math.PI;
const { sin, cos, pow } = Math;
const views = {
  "black-hole": { roll: -.25, inclination: .315, inner: .51, outer: .89, radius: .292, color: "#c7afff" },
  quasar: { roll: -.485, inclination: .195, inner: .085, outer: .73, radius: .04, color: "#ffbd7b" },
  saturn: { roll: -.36, inclination: .145, inner: .48, outer: .786, radius: .367, color: "#ffe6bb" },
};

export function createField() {
  let seed = 193;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return {
    dust: Array.from({ length: 900 }, () => ({
      angle: random() * tau, depth: random() * 2 - 1, size: random(), spread: random(),
    })),
    stars: Array.from({ length: 480 }, () => ({
      x: random(), y: random(), phase: random() * tau, size: random() ** 3,
    })),
  };
}

function flare(ctx, x, y, length, height, color, opacity, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(length, height);
  ctx.globalAlpha = opacity;
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  light.addColorStop(0, "#fff");
  light.addColorStop(.17, color);
  light.addColorStop(1, "transparent");
  ctx.fillStyle = light;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function paintSky(ctx, field, scene, time, width, height, center, scale) {
  const radius = views[scene].radius * scale;
  ctx.save();
  ctx.fillStyle = "#e7e5ff";
  for (const star of field.stars) {
    const drift = star.size * 22 + 3;
    const x = (star.x * (width + 60) + time * drift * .095) % (width + 60) - 30;
    const y = star.y * (height + 60) - 30 + sin(star.phase + time * .15) * 3;
    if ((x - center.x) ** 2 + (y - center.y) ** 2 < radius ** 2) continue;
    const pulse = .5 + .5 * sin(time * (.65 + star.size) + star.phase);
    ctx.globalAlpha = .12 + .6 * pulse;
    const size = .38 + star.size * 1.7;
    ctx.fillRect(x, y, size, size);
    if (star.size > .97 && pulse > .72) {
      const brightness = (pulse - .72) * 1.55;
      flare(ctx, x+1, y+1, 7, 7, "#b7caff", brightness);
      flare(ctx, x+1, y+1, 1, 10, "#edeaff", brightness);
      flare(ctx, x+1, y+1, 9, 1, "#edeaff", brightness);
    }
  }
  // Brief streaks in the negative space, with a different trajectory on each pass.
  const pass = Math.floor((time + 6) / 9);
  const age = ((time + 6) % 9) / 1.25;
  if (age < 1) {
    const x = width * (.37 + sin(pass * 4.3) * .13 - age * .26);
    const y = height * (.08 + age * .21 + (pass % 3) * .042);
    ctx.translate(x, y);
    ctx.rotate(-Math.atan2(height * .21, width * .26));
    const length = Math.min(144, width * .17);
    const trail = ctx.createLinearGradient(0,0,length,0);
    trail.addColorStop(0, "#eee6ff");
    trail.addColorStop(1, "transparent");
    ctx.globalAlpha = .78 * sin(age * Math.PI);
    ctx.fillStyle = trail;
    ctx.fillRect(0,-.6,length,1.2);
    flare(ctx,0,0,10,3,"#b698ff",ctx.globalAlpha);
  }
  ctx.restore();
}

// Project differentially rotating particles. Inner material overtakes the outer streams.
function disk(ctx, field, scene, time, scale) {
  const { inclination, inner, outer, radius, color } = views[scene];
  const saturn = scene === "saturn";
  const hole = scene === "black-hole";
  ctx.strokeStyle = color;
  for (const grain of field.dust) {
    const { angle, size, spread, depth } = grain;
    const r = inner + spread * (outer - inner);
    const velocity = Math.min(2.2, (saturn ? .082 : .207) / pow(r,1.5));
    const a = angle + time * velocity;
    const x = r * cos(a);
    const z = r * sin(a);
    const y = z * inclination + depth * (saturn ? .002 : .012);
    if (x*x + y*y < radius*radius && (z < 0 || (hole && y < .165))) continue;
    const trail = velocity * (.019 + size * .06);
    ctx.lineWidth = (.45 + size * .82) / scale;
    ctx.globalAlpha = (.08 + .46 * size) * (1 - spread * .68) * (.67 + .33 * cos(4*a + depth + spread*6));
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(cos(a - trail)*r, y + (sin(a - trail)*r-z)*inclination);
    ctx.stroke();
  }
  // Broader knots of emission pass through the stream beneath the fine grains.
  for (let i = 0; i < 18; i++) {
    const r = inner + (.1 + .74 * field.dust[i].spread) * (outer - inner);
    const a = i * 2.39 + time * (saturn ? .08 : .24) / pow(r,1.5);
    const x = r * cos(a), y = inclination * r * sin(a);
    if (x*x + y*y < radius*radius && y < 0) continue;
    const alpha = (saturn ? .16 : .29) * (.5 + .5 * sin(a * 2 + i));
    flare(ctx,x,y,r*.24,saturn ? .009 : .026,color,alpha,Math.atan2(inclination*cos(a),-sin(a)));
  }
}

function lensedDisk(ctx, field, time, scale) {
  // Far-side radiation arcs up around the shadow. Keep the central silhouette clear.
  for (let i = 0; i < 175; i++) {
    const { angle, depth, size } = field.dust[i];
    const r = .363 + depth*.046 + .006*sin(angle*3 + time*.47);
    const phase = (angle + time*.14 / pow(r,1.5)) % Math.PI;
    const a = phase + Math.PI;
    ctx.strokeStyle = i % 3 ? "#c6afff" : "#fceaff";
    // Break up the even arcs into brighter streaks on the lit side.
    const emission = .68 + .24*cos(phase) + .08*sin(phase*11 - time*.7);
    ctx.globalAlpha = sin(phase) * size * .43 * emission;
    ctx.lineWidth = (.52 + 1.25*size) / scale;
    ctx.beginPath();
    ctx.arc(0,0,r,a,a + size*.15);
    ctx.stroke();
  }
  for (let i=0;i<6;i++) {
    const a = (field.dust[i].angle + time*(.51 + .017*i)) % Math.PI;
    const r = .35 + .023*cos(4*i);
    flare(ctx,-r*cos(a),-r*sin(a),.105,.041,"#b489ff",.32*sin(a),a+Math.PI/2);
  }
  // Photon ring and its narrow moving highlights.
  ctx.translate(-.006,-.01);
  for (let i=0;i<3;i++) {
    const a=time*(.6+i*.05) + field.dust[i].angle;
    const x=.292*cos(a), y=.288*sin(a);
    const intensity = .46 - .21*cos(a) + .09*sin(5*a + i);
    flare(ctx,x,y,.054,.005,"#c29bff",intensity,a+Math.PI/2);
    flare(ctx,x,y,.035,.019,"#c29bff",intensity*.4,a+Math.PI/2);
  }
}

function jets(ctx,field,time,scale) {
  ctx.rotate(-.66);
  // Opposed outflows expand and twist away from the accretion disk.
  for (const sign of [-1,1]) {
    for (let i=0;i<230;i++) {
      const { angle, size, spread } = field.dust[sign < 0 ? i : i + 230];
      const travel = (angle + time*(.41 + .16*size)) % .68;
      if (sign>0 && travel<.092) continue;
      const bend = travel*32 - time*2.6 + sign;
      const x = travel * (.027*sin(bend + angle*.22) + (spread-.5)*.11);
      ctx.globalAlpha = size * (.8 - travel) * (.72 + .28*cos(bend));
      ctx.lineWidth = (.42 + size) / scale;
      ctx.strokeStyle = i%2 ? "#80abff" : "#d7f5ff";
      ctx.beginPath();
      ctx.moveTo(x,travel*sign);
      ctx.lineTo(x*1.04,(travel+.014*size)*sign);
      ctx.stroke();
    }
    for (let i=0;i<4;i++) {
      const offset=(time*(.34+i*.016) + field.dust[i].spread) % .704;
      const intensity=sin(offset/.704*Math.PI);
      const x=offset*.024*sin(offset*32-time*2.6+sign);
      flare(ctx,x,sign*offset,.008+offset*.059,.065,"#93b6dc",.36*intensity);
    }
  }
  const pulse=.5+.3*sin(time*2.4)+.2*cos(time*4.1);
  flare(ctx,0,0,.115+pulse*.048,.14,"#ffcdae",.56+pulse*.34);
  flare(ctx,0,0,.01,.32,"#89c8ff",.65*pulse);
}

function moon(ctx,field,time) {
  // A foreground moon transits Saturn, then passes behind the globe.
  const phase = time*.19 + .65;
  const x=.586*cos(phase), y=.192*sin(phase);
  if (y<0 && x*x+y*y < .397**2) return;
  const r=.023*(1+.15*sin(phase));
  ctx.globalCompositeOperation="source-over";
  ctx.globalAlpha=1;
  if (x*x+y*y<.31**2) {
    const shade=ctx.createRadialGradient(x+.047,y+.035,0,x+.047,y+.035,r*1.4);
    shade.addColorStop(0,"#261609a3");shade.addColorStop(1,"transparent");
    ctx.fillStyle=shade;
    ctx.fillRect(x+.047-r*1.4,y+.035-r*1.4,2.8*r,2.8*r);
  }
  const g=ctx.createRadialGradient(x-r*.65,y-r*.57,0,x-r*.58,y-r*.5,r*1.58);
  g.addColorStop(0,"#fff6dc");g.addColorStop(.32,"#c3a780");g.addColorStop(.72,"#352e2c");g.addColorStop(1,"#07070b");
  ctx.fillStyle=g;
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  // Use the same fixed grains each frame so the moon's surface never flickers.
  ctx.save();
  ctx.clip();
  for (let i=0;i<72;i++) {
    const {angle,spread,size} = field.dust[i];
    const distance=r*Math.sqrt(spread);
    const px=x+distance*cos(angle), py=y+distance*sin(angle);
    const radius=r*(.022+.105*size**3);
    ctx.fillStyle="#130f104a";
    ctx.beginPath();
    ctx.arc(px,py,radius,0,tau);
    ctx.fill();
    ctx.strokeStyle="#ffebc22b";
    ctx.lineWidth=radius*.38;
    ctx.beginPath();
    ctx.arc(px,py,radius,.15,1.6);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintSubject(ctx, field, scene, time, scale, center) {
  ctx.save();
  ctx.translate(center.x,center.y);
  ctx.scale(scale,scale);
  ctx.globalCompositeOperation="lighter";
  ctx.lineCap="round";
  const {roll}=views[scene];
  ctx.rotate(roll);
  disk(ctx,field,scene,time,scale);
  ctx.rotate(-roll);
  if (scene==="black-hole") lensedDisk(ctx,field,time,scale);
  if (scene==="quasar") jets(ctx,field,time,scale);
  if (scene==="saturn") {
    ctx.rotate(roll);
    flare(ctx,-.21,-.30,.09,.016,"#ffda96",.29+.15*sin(time*1.6),-.65);
    moon(ctx,field,time);
  }
  ctx.restore();
}
