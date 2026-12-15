import { disk, glow, label, tau } from "./drawing.js";
import { planets } from "./physics.js";

// Cache dense particle fields at one resolution. Only the camera changes each frame.
export function createAtlas() {
  let seed = 485;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const normal = () => random()+random()+random()-1.5;
  function sheet() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1000;
    const ctx = canvas.getContext("2d");
    ctx.translate(500,500);
    return ctx;
  }
  const galaxy = sheet();
  galaxy.globalCompositeOperation="lighter";
  glow(galaxy,0,0,490,"#473d873f");
  for(let i=0;i<54000;i++) {
    // Four logarithmic spiral arms, with a broad halo and bright star-forming knots.
    const r = 25+random()**.91*410;
    const a = i%4 * Math.PI/2 + Math.log(r/90)*2.95 + normal()*.26;
    const spread = i%5 ? 12 + r*.057 : 85;
    const x = r*Math.cos(a)+normal()*spread, y = r*Math.sin(a)+normal()*spread;
    if (Math.hypot(x,y)>480) continue;
    galaxy.globalAlpha=(1-r/490)*(.18+random()*.82);
    if (i%31===0) glow(galaxy,x,y,14+random()*36,i%93?"#7884f01d":"#ff7cbd29");
    const size = .65+random()**6*2.3;
    galaxy.fillStyle=i%7===0?"#ffbaba":i%3?"#8facff":"#ffeaff";
    galaxy.fillRect(x,y,size,size);
  }
  galaxy.globalAlpha=1;
  glow(galaxy,0,0,190,"#ffa55d9b");
  glow(galaxy,0,0,95,"#ffc876");
  glow(galaxy,0,0,52,"#fffbd0");
  const web=sheet();
  web.globalCompositeOperation="lighter";
  const nodes=Array.from({length:95},()=>[random()*1000-500,random()*1000-500]);
  for (const [x,y] of nodes) {
    glow(web,x,y,36,"#8161ff95");
    glow(web,x,y,11,"#f0cbff");
    for (const [u,v] of nodes) {
      if (u<=x || Math.hypot(u-x,v-y)>162) continue;
      const curve=normal()*47;
      for (let j=0;j<500;j++) {
        const t=random(), bend=4*t*(1-t)*curve;
        const width=1+random()**2*32;
        const px=x+t*(u-x)+normal()*width+bend;
        const py=y+t*(v-y)+normal()*width-bend;
        web.fillStyle=j%3?"#9b7dec52":"#ffeaf68a";
        web.fillRect(px,py,1.25,1.25);
        if (j%50===0) glow(web,px,py,16,"#8258d525");
      }
    }
  }
  const field=Array.from({length:950},()=>[random(),random(),random()]);
  return {galaxy:galaxy.canvas,web:web.canvas,field};
}

function drawSystem(ctx,r,seconds) {
  ctx.lineWidth=1;
  planets.forEach(([,period,color,size],i)=>{
    const orbit=r*(.16+i*.118);
    const angle=i*2.35-seconds*48/period;
    const x=orbit*Math.cos(angle),y=orbit*.64*Math.sin(angle);
    ctx.beginPath();
    ctx.ellipse(0,0,orbit,orbit*.64,0,0,tau);
    ctx.strokeStyle=i===2?"#8ec4ffa8":"#b7bfff44";
    ctx.stroke();
    const radius=size*r/295;
    glow(ctx,x,y,radius*2,color+"77");
    disk(ctx,x,y,radius,color);
    if(i===5){
      ctx.strokeStyle="#f3d39ba8";
      ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(x,y,radius*2,radius*.36,-.42,0,tau);ctx.stroke();
    }
    if(i===2)label(ctx,x,y-14,"Earth","#c4e7ff",11);
  });
  glow(ctx,0,0,r*.26,"#ff871a95");
  glow(ctx,0,0,r*.12,"#ffca67");
  disk(ctx,0,0,r*.052,"#fff5c7");
}

export function drawExpanse(ctx,w,h,atlas,earth,position,seconds) {
  const r=Math.min(w*.433,(h-110)*.62);
  ctx.translate(w/2,h/2);
  for (const [x,y,z] of atlas.field) {
    const depth=1+position*.06*z;
    const side=.55+z**6*1.15;
    ctx.fillStyle="#d5daff";
    ctx.globalAlpha=.38+.24*Math.sin(seconds*.6+x*86);
    ctx.fillRect((x-.5)*w*depth,(y-.5)*h*depth,side,side);
  }
  const spiral=(x,y,radius,tilt,spin,flat)=>{
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(tilt);
    ctx.scale(1,flat);
    ctx.rotate(spin);
    ctx.drawImage(atlas.galaxy,-radius,-radius,radius*2,radius*2);
    ctx.restore();
  };
  // Both adjacent scenes share a continuous zoom as the observer pulls back.
  for(let level=Math.ceil(position);level>=Math.floor(position);level--){
    const diff=level-position;
    ctx.save();
    ctx.globalAlpha=1-Math.abs(diff);
    const zoom=Math.exp(diff*1.9);
    ctx.scale(zoom,zoom);
    switch(level) {
      case 0: {
        const size=Math.min(r*.85,(h-138)*.49);
        glow(ctx,0,0,size*1.36,"#2371ffb5");
        glow(ctx,0,0,size*1.1,"#47adffcb");
        if(earth)ctx.drawImage(earth(seconds),-size,-size,size*2,size*2);
        else disk(ctx,0,0,size,"#547fd6");
        break;
      }
      case 1: drawSystem(ctx,r,seconds);break;
      case 2: {
        const spin=seconds*.026;
        spiral(0,0,r*1.18,-.32,spin,.65);
        const x=r*.5*Math.cos(spin),y=r*.325*Math.sin(spin);
        const px=.949*x+.315*y,py=.949*y-.315*x;
        glow(ctx,px,py,18,"#ffd383");
        disk(ctx,px,py,3,"#fffce9");
        label(ctx,px,py-14,"Sun");
        break;
      }
      case 3:
        spiral(-r*.53,r*.24,r*.47,-.38,seconds*.023,.68);
        spiral(r*.45,-r*.33,r*.57,-.64,-seconds*.018,.41);
        spiral(r*.55,r*.3,r*.17,.4,seconds*.03,.78);
        label(ctx,-r*.5,r*.65,"Milky Way");
        label(ctx,r*.44,-r*.72,"Andromeda");
        label(ctx,r*.55,r*.54,"Triangulum","#cdcbe6",11);
        break;
      case 4: {
        const side=Math.hypot(w,h)*1.15;
        ctx.globalAlpha*=.76;
        ctx.rotate(seconds*.007);
        ctx.drawImage(atlas.web,-side/2,-side/2,side,side);
        break;
      }
    }
    ctx.restore();
  }
  ctx.globalAlpha=1;
}
