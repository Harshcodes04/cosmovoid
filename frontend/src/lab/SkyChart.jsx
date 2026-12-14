import { useRef, useState } from "react";
import { compass, objects, skyPoint, starProjector } from "./skyModel";
import { disk, glow, label, tau } from "./drawing";
import catalogue from "./stars.json";
import Viewport from "./Viewport";

const colors = ["#fff3cb","#d5c9be","#ffdc99","#fc9475","#f0c497","#ebd498","#86e8ed","#849fff"];

export default function SkyChart({ city, observer, date, sun, visible, target, setTarget }) {
  const [named,setNamed]=useState(true);
  const markers=useRef([]);
  const selected=visible.find(o=>o.body===target);
  const status=sun>=0?"Daylight":sun>-18?"Twilight":"Dark sky";
  function highlight(name) {
    setTarget(current=>current===name?null:name);
  }
  function pick(x,y) {
    const nearby=markers.current.map(p=>({...p,d:Math.hypot(x-p.x,y-p.y)}))
      .filter(p=>p.d<19).sort((a,b)=>a.d-b.d);
    highlight(nearby[0]?.body ?? null);
  }
  function draw(ctx,w,h) {
    const r=Math.min(w*.412,h*.382);
    ctx.translate(w/2,h/2);
    disk(ctx,0,0,r,sun>0?"#192c4e":sun>-18?"#221b40":"#0c0e20");
    glow(ctx,0,0,r,"#4854924a");
    ctx.lineWidth=.9;
    for(const fraction of [1,2/3,1/3]){
      ctx.strokeStyle=fraction===1?"#aca5ed85":"#8887ab55";
      ctx.beginPath();ctx.arc(0,0,r*fraction,0,tau);ctx.stroke();
    }
    for(let i=0;i<12;i++){
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.sin(i*tau/12)*r,Math.cos(i*tau/12)*r);ctx.stroke();
    }
    label(ctx,0,-r-9,"N");label(ctx,-r-14,4,"E");label(ctx,r+14,4,"W");label(ctx,0,r+18,"S");
    const project=starProjector(observer,date);
    const marked=[];
    const annotate=(x,y,text,color,size)=>{
      const ly = y < -r*.78 ? y+22 : y-14;
      const width=text.length*size*.3;
      x=Math.max(-w/2+width+5,Math.min(w/2-width-5,x));
      if(marked.some(o=>Math.abs(o.x-x)<width+o.width+4 && Math.abs(o.y-ly)<15))return;
      label(ctx,x,ly,text,color,size);
      marked.push({x,y:ly,width});
    };
    const starNames=[];
    for (const [ra,dec,mag,name] of catalogue) {
      const pos=project(ra,dec);
      if(!pos)continue;
      const x=pos[0]*r,y=pos[1]*r;
      ctx.globalAlpha=(sun>0 ? .25 : 1)*Math.min(1,1.34-mag*.17);
      disk(ctx,x,y,Math.max(.54,1.85-mag*.26),"#e1e6ff");
      if(name && mag < (w<520 ? .65 : 1.45)) starNames.push([x,y,name]);
    }
    ctx.globalAlpha=1;
    markers.current=[];
    const ordered=selected?[selected,...visible.filter(o=>o!==selected)]:visible;
    for (const {body,altitude,azimuth} of ordered){
      const [dx,dy]=skyPoint(altitude,azimuth);
      const x=dx*r,y=dy*r,color=colors[objects.indexOf(body)];
      markers.current.push({x:x+w/2,y:y+h/2,body});
      if(body===target) {
        ctx.strokeStyle=color;
        ctx.beginPath();ctx.arc(x,y,10,0,tau);ctx.stroke();
      }
      glow(ctx,x,y,14,color+"aa");disk(ctx,x,y,body==="Moon"?6:3.2,color);
      annotate(x,y,body,color,w<520?11:13);
    }
    if(named)for(const [x,y,name] of starNames)annotate(x,y,name,"#babcd6",10);
  }
  return (
      <div className="lab-stage">
        <Viewport label={"Overhead sky at "+city+". North up, east left. Centre is directly overhead."} draw={draw} pick={pick}/>
        <div className="lab-overlay"><span>{city}</span><span>{status}</span></div>
        <div className="lab-overlay bottom"><span aria-live="polite">{selected
          ? selected.body+" · "+Math.round(selected.azimuth)%360+"° "+compass(selected.azimuth)
          : "Looking up · East is left"}</span><button aria-pressed={named} onClick={()=>setNamed(!named)}>Star names</button></div>
      </div>
  );
}

export function BodyList({visible, target, setTarget}) {
  return (
        <div className="sky-bodies" role="group" aria-label="Highlight on sky map">
          {visible.map(o=><button key={o.body} aria-pressed={target===o.body} onClick={()=>setTarget(target===o.body ? null : o.body)}>
            <span><i className="lab-swatch" style={{background:colors[objects.indexOf(o.body)]}}/>{o.body}</span>
            <span>{Math.round(o.altitude)}° up · {compass(o.azimuth)}</span>
          </button>)}
          {!visible.length && <p>The Moon and all seven planets are below the horizon.</p>}
        </div>
  );
}
