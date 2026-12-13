#!/usr/bin/env python3
"""Rasterize recorded canvas ops (from tools/shot.mjs) with PIL."""
import json, sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
NAMED = {"white": (255,255,255,255), "black": (0,0,0,255)}

def color(c, alpha=1.0):
    if c in NAMED: r,g,b,a = NAMED[c]
    elif isinstance(c, str) and c.startswith("#"):
        h = c[1:]
        if len(h) == 8: r,g,b,a = (int(h[i:i+2],16) for i in (0,2,4,6))
        elif len(h) == 6: r,g,b = (int(h[i:i+2],16) for i in (0,2,4)); a = 255
        elif len(h) == 3: r,g,b = (int(ch*2,16) for ch in h); a = 255
        else: r,g,b,a = 255,0,255,255
    elif isinstance(c, str) and c.startswith("rgba"):
        p = [float(v) for v in c[5:-1].split(",")]; r,g,b = (int(v) for v in p[:3]); a = int(p[3]*255)
    elif isinstance(c, str) and c.startswith("rgb"):
        p = [float(v) for v in c[4:-1].split(",")]; r,g,b = (int(v) for v in p[:3]); a = 255
    else: r,g,b,a = 255,0,255,255
    return (r,g,b,int(a*alpha))

def gradient_fill(base, pts, style, alpha):
    stops = sorted(style["grad"])
    y0, y1 = style["y0"], style["y1"]
    if abs(y1-y0) < 1: y1 = y0+1
    grad = Image.new("RGBA", (W,H))
    gd = ImageDraw.Draw(grad)
    for y in range(H):
        t = max(0.0, min(1.0, (y-y0)/(y1-y0)))
        c = color(stops[-1][1], alpha)
        for (o1,c1),(o2,c2) in zip(stops, stops[1:]):
            if o1 <= t <= o2:
                f = 0 if o2 == o1 else (t-o1)/(o2-o1)
                a, b = color(c1,alpha), color(c2,alpha)
                c = tuple(int(a[i]+(b[i]-a[i])*f) for i in range(4)); break
        gd.line([(0,y),(W,y)], fill=c)
    mask = Image.new("L", (W,H), 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    base.paste(grad, (0,0), mask)

def subpaths(path):
    subs, cur = [], []
    for seg in path:
        if seg["t"] == "M":
            if len(cur) > 1: subs.append((cur, False))
            cur = [tuple(seg["p"])]
        elif seg["t"] == "L": cur.append(tuple(seg["p"]))
        elif seg["t"] == "Z":
            if cur: subs.append((cur, True)); cur = []
    if len(cur) > 1: subs.append((cur, False))
    return subs

def render(ops_path, out_path):
    ops = json.load(open(ops_path))
    img = Image.new("RGBA", (W,H), (20,10,6,255))
    for op in ops:
        alpha = op.get("alpha", 1.0)
        if op["op"] == "text":
            size = max(8, int(round(op["size"])))
            font = ImageFont.truetype(
                "/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf" % ("-Bold" if op["bold"] else ""), size)
            anchor = {"left":"lm","center":"mm","right":"rm"}.get(op["align"], "lm")
            ov = Image.new("RGBA", (W,H), (0,0,0,0))
            ImageDraw.Draw(ov).text(tuple(op["p"]), op["s"], font=font,
                                    fill=color(op["style"], alpha), anchor=anchor)
            img.alpha_composite(ov); continue
        for pts, closed in subpaths(op["path"]):
            if op["op"] == "fill":
                if len(pts) < 3: continue
                if isinstance(op["style"], dict): gradient_fill(img, pts, op["style"], alpha)
                else:
                    ov = Image.new("RGBA", (W,H), (0,0,0,0))
                    ImageDraw.Draw(ov).polygon(pts, fill=color(op["style"], alpha))
                    img.alpha_composite(ov)
            else:  # stroke
                ov = Image.new("RGBA", (W,H), (0,0,0,0)); d = ImageDraw.Draw(ov)
                seq = pts + ([pts[0]] if closed else [])
                lw = max(1, int(round(op.get("lw", 1))))
                d.line(seq, fill=color(op["style"], alpha), width=lw, joint="curve")
                for p in seq: d.ellipse([p[0]-lw/2, p[1]-lw/2, p[0]+lw/2, p[1]+lw/2],
                                        fill=color(op["style"], alpha))
                img.alpha_composite(ov)
    img.convert("RGB").save(out_path)
    print("wrote", out_path)

if __name__ == "__main__":
    render(sys.argv[1], sys.argv[2])
