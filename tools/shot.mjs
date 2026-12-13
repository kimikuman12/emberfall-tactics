// Canvas-recording shim: executes game/index.html's own draw code and records ops as JSON.
import fs from "node:fs";
const html = fs.readFileSync(new URL("../game/index.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
const screen = process.argv[2] || "battle";
const out = process.argv[3] || "/tmp/ops.json";
let ops = [], path = [], mat = [1,0,0,1,0,0], stack = [];
const pt = (x,y) => [mat[0]*x + mat[2]*y + mat[4], mat[1]*x + mat[3]*y + mat[5]];
const style = s => (s && s.__grad) ? {grad:s.stops, x0:s.x0, y0:s.y0, x1:s.x1, y1:s.y1} : s;
const ctx = {
  fillStyle:"#000", strokeStyle:"#000", lineWidth:1, font:"16px sans-serif",
  textAlign:"left", textBaseline:"middle", globalAlpha:1,
  createLinearGradient(x0,y0,x1,y1){ const a=pt(x0,y0), b=pt(x1,y1);
    return {__grad:true, stops:[], x0:a[0], y0:a[1], x1:b[0], y1:b[1],
      addColorStop(o,c){ this.stops.push([o,c]); }}; },
  save(){ stack.push({mat:[...mat], a:this.globalAlpha}); },
  restore(){ const s=stack.pop(); if(s){ mat=s.mat; this.globalAlpha=s.a; } },
  translate(x,y){ const p=pt(x,y); mat[4]=p[0]; mat[5]=p[1]; },
  scale(x,y){ mat=[mat[0]*x, mat[1]*x, mat[2]*y, mat[3]*y, mat[4], mat[5]]; },
  rotate(){},
  beginPath(){ path=[]; },
  moveTo(x,y){ path.push({t:"M", p:pt(x,y)}); },
  lineTo(x,y){ path.push({t:"L", p:pt(x,y)}); },
  closePath(){ path.push({t:"Z"}); },
  quadraticCurveTo(cx,cy,x,y){ const s=path.length?path[path.length-1].p:[0,0], c=pt(cx,cy), e=pt(x,y);
    for(let i=1;i<=16;i++){ const t=i/16, u=1-t;
      path.push({t:"L", p:[u*u*s[0]+2*u*t*c[0]+t*t*e[0], u*u*s[1]+2*u*t*c[1]+t*t*e[1]]}); } },
  arc(x,y,r,a0,a1){ for(let i=0;i<=40;i++){ const a=a0+(a1-a0)*i/40;
      path.push({t:i?"L":"M", p:pt(x+Math.cos(a)*r, y+Math.sin(a)*r)}); } },
  ellipse(x,y,rx,ry,rot,a0,a1){ for(let i=0;i<=48;i++){ const a=a0+(a1-a0)*i/48;
      const lx=Math.cos(a)*rx, ly=Math.sin(a)*ry;
      path.push({t:i?"L":"M", p:pt(x+lx*Math.cos(rot)-ly*Math.sin(rot), y+lx*Math.sin(rot)+ly*Math.cos(rot))}); } },
  fill(){ ops.push({op:"fill", path, style:style(this.fillStyle), alpha:this.globalAlpha}); },
  stroke(){ ops.push({op:"stroke", path, style:style(this.strokeStyle),
    lw:this.lineWidth*Math.abs(mat[0]), alpha:this.globalAlpha}); },
  fillRect(x,y,w,h){ ops.push({op:"fill", style:style(this.fillStyle), alpha:this.globalAlpha,
    path:[{t:"M",p:pt(x,y)},{t:"L",p:pt(x+w,y)},{t:"L",p:pt(x+w,y+h)},{t:"L",p:pt(x,y+h)},{t:"Z"}]}); },
  strokeRect(x,y,w,h){ ops.push({op:"stroke", style:style(this.strokeStyle), lw:this.lineWidth, alpha:this.globalAlpha,
    path:[{t:"M",p:pt(x,y)},{t:"L",p:pt(x+w,y)},{t:"L",p:pt(x+w,y+h)},{t:"L",p:pt(x,y+h)},{t:"Z"}]}); },
  fillText(s,x,y){ const m=this.font.match(/(\d+(?:\.\d+)?)px/);
    ops.push({op:"text", s:String(s), p:pt(x,y), size:(m?+m[1]:16)*Math.abs(mat[0]),
      bold:/bold/.test(this.font), align:this.textAlign, style:style(this.fillStyle), alpha:this.globalAlpha}); },
};
globalThis.__SCREEN = screen;
globalThis.document = { getElementById: () => ({ getContext: () => ctx, addEventListener(){} }),
  addEventListener(){} };
eval(script);
fs.writeFileSync(out, JSON.stringify(ops));
console.log(screen, "ops", ops.length, "counts", JSON.stringify(globalThis.__COUNTS));
