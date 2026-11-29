"""Renderizador: python3 edit.py words.json voz.wav saida.mp4 {16x9|9x16} [--preview SEG]"""
import sys, math, json, random, subprocess, pathlib
import numpy as np
from PIL import Image
import importlib, os
import overlays as O, sfx as SFX
TL = importlib.import_module(os.environ.get("EP_TIMELINE", "timeline"))

HERE = pathlib.Path(__file__).resolve().parent
ILL = getattr(TL, "ILL", HERE.parent / "ilustracoes")
FPS = 24; XF = 0.18; BORDER = 0.035; END_DUR = 4.5

def ease_back(u):
    c1 = 1.70158; c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2

# ---------------------------------------------------------------- plano de cortes
def build(words, total_voice):
    plan = TL.resolve(words)
    focal = json.load(open(ILL / "focal.json"))
    seg_ends = [p["t"] for p in plan[1:]] + [total_voice]
    segs = []
    for i, (p, e) in enumerate(zip(plan, seg_ends)):
        st = p["t"] if i else 0.0
        if segs and segs[-1][2]["scene"] == p["scene"]: segs[-1][1] = e
        else: segs.append([st, e, p])
    starts = [w[1] for w in TL.load(words)]
    def snap(t):
        c = min(starts, key=lambda x: abs(x - t)); return c if abs(c - t) < 1.6 else t
    for L in np.arange(9.0, 12.01, .25):
        n = sum(max(1, math.ceil((e - s) / L)) for s, e, _ in segs)
        if n <= 75: break
    shots, k = [], 0; rnd = random.Random(11)
    for s, e, p in segs:
        n = max(1, math.ceil((e - s) / L)); d = (e - s) / n
        cuts = [s] + [snap(s + j * d) for j in range(1, n)] + [e]
        pts = focal[f"cena{p['scene']:02d}"]
        for j in range(n):
            wide = (k % 2 == 0)
            if wide:
                z0 = rnd.uniform(1.04, 1.10); z1 = z0 + rnd.uniform(.03, .06); fp = pts[0]
                fp = (.5 * fp[0] + .5 * .5, .5 * fp[1] + .5 * .5); fp1 = pts[0]
            else:
                fp = pts[(j + 1 + k // 2) % len(pts)]; z0 = rnd.uniform(1.26, 1.34); z1 = min(1.38, z0 + .04); fp1 = fp
            if cuts[j + 1] - cuts[j] > 8.5:  # plano longo: câmera viaja até outro ponto focal
                fp1 = pts[(pts.index(pts[0]) + 1 + j) % len(pts)] if wide else pts[0]
                z1 = min(1.38, z0 + .12) if wide else max(1.12, z0 - .12)
            shots.append({"t0": cuts[j], "t1": cuts[j + 1], "scene": p["scene"], "z0": z0, "z1": z1, "f0": fp, "f1": fp1})
            k += 1
    return plan, shots, L

# ---------------------------------------------------------------- overlays no tempo
def overlay_events(plan, VERT, W, H):
    S = (W / 1280) if not VERT else .78
    ev = []  # (t_in, t_out, image, (x,y) , kind)
    def add(t, dur, img, pos, kind="pop"):
        ev.append({"a": t, "b": t + dur, "img": img, "pos": pos, "kind": kind})
    rec = None; crisis = None; summ = None; badge_slot = {}
    for p in plan:
        for o in p["ov"]:
            k = o["k"]; t = o["t"]
            if k == "title":
                im = O.title_card(S * (1.0 if not VERT else 1.05), getattr(TL, "TITLE", "MOTOBOY DE APP")); add(t, o["dur"], im, ((W - im.width) // 2, int(H * (.33 if not VERT else .30)) - im.height // 2))
            elif k == "badge":
                col = O.RED if o.get("color") == "red" else O.YEL; tc = O.WHITE if o.get("color") == "red" else O.INK
                im = O.badge(o["txt"], S if not VERT else .95, col, tc, maxw=(900 if not VERT else 600))
                # empilha se houver outro selo ativo
                y0 = int(22 * S) if not VERT else 150
                for e in ev:
                    if e["kind"] == "badge" and e["a"] <= t < e["b"]: y0 = e["pos"][1] + e["img"].height + 6
                add(t, o["dur"], im, ((W - im.width) // 2, y0), "badge")
            elif k == "arrow":
                im = O.value_arrow(o["val"], o["lab"], S * (1 if not VERT else 1.05))
                pos = (int(40 * S), H - im.height - int(40 * S)) if not VERT else ((W - im.width) // 2, int(H * .60))
                add(t, o["dur"], im, pos, "arrow")
            elif k == "quote":
                im = O.quote(o["txt"], o["who"], S, maxw=(860 if not VERT else 640))
                pos = ((W - im.width) // 2, H - im.height - int(30 * S)) if not VERT else ((W - im.width) // 2, int(H * .56))
                add(t, o["dur"], im, pos, "quote")
            elif k == "postit":
                im = O.postit(o["txt"], S * (1 if not VERT else 1.1))
                pos = (W - im.width - int(30 * S), H - im.height - int(30 * S)) if not VERT else (int(40), int(H * .58))
                add(t, o["dur"], im, pos, "postit")
            elif k == "peak":
                ev.append({"a": t, "b": t + 1.2, "kind": "peak"})
            elif k == "receipt_on": rec = {"a": t, "lines": []}
            elif k == "line": rec["lines"].append((t, o["i"]))
            elif k == "receipt_off": rec["b"] = t; ev.append({"kind": "receipt", **rec})
            elif k == "crisis_on": crisis = {"a": t, "lines": [(t, 0)]}
            elif k == "cline": crisis["lines"].append((t, o["i"]))
            elif k == "crisis_off": crisis["b"] = t; ev.append({"kind": "crisis", **crisis})
            elif k == "sum_on": summ = {"a": t, "lines": [(t + d, i) for i, d in enumerate(o.get("offs", [1.0, 4.7, 8.1, 12.2]))]}
            elif k == "sum_off": summ["b"] = t; ev.append({"kind": "summary", **summ})
    # pré-render dos estados dos recibos
    RS = (getattr(TL, "RS16", .85) * S) if not VERT else getattr(TL, "RS9", .78)
    for e in ev:
        if e["kind"] == "receipt":
            e["states"] = []
            for n, (tt, i) in enumerate(e["lines"]):
                shown = TL.RECEIPT[: min(i + 1, len(TL.RECEIPT))]
                final = i >= len(TL.RECEIPT)
                lab = "SOBRA REAL" if final else "SALDO"
                tot = f"{TL.RECEIPT_TOTALS[i]:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
                e["states"].append((tt, O.receipt(shown, lab, tot, RS, width=getattr(TL, "RECEIPT_W", 430), title=getattr(TL, "RECEIPT_TITLE", "A CONTA DO DIEGO"), hl=(-1 if final else len(shown) - 1))))
            e["pos"] = (W - e["states"][0][1].width - int(30 * S), int(120 * S)) if not VERT else None
        elif e["kind"] == "crisis":
            e["states"] = []
            for tt, i in e["lines"]:
                shown = TL.CRISIS[: min(i + 1, len(TL.CRISIS))]
                tot = f"{TL.CRISIS_TOTALS[i]:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
                e["states"].append((tt, O.receipt(shown, "SOBRA DO MÊS" if i >= len(TL.CRISIS) else "SALDO", tot, RS, width=getattr(TL, "RECEIPT_W", 430), title="O MÊS DA CRISE", hl=(-1 if i >= len(TL.CRISIS) else len(shown) - 1))))
        elif e["kind"] == "summary":
            e["states"] = []
            for tt, i in e["lines"]:
                shown = TL.SUMMARY[: i + 1]
                e["states"].append((tt, O.receipt(shown, "SOBRA REAL" if i == len(TL.SUMMARY) - 1 else "", getattr(TL, "SUMMARY_TOTAL", "3.347,95") if i == len(TL.SUMMARY) - 1 else "", RS, width=getattr(TL, "RECEIPT_W", 430), title="RESUMO DO MÊS", hl=len(shown) - 1)))
        if e["kind"] in ("receipt", "crisis", "summary"):
            mw = max(im.width for _, im in e["states"]); mh = max(im.height for _, im in e["states"])
            e["pos"] = (W - mw - int(30 * S), int(110 * S)) if not VERT else ((W - mw) // 2, 560)
    return ev

def anim_paste(frame, im, pos, age, left, bob=False):
    u = min(1.0, age / .35)
    sc = .5 + .5 * ease_back(u) if u < 1 else 1.0
    alpha = min(1.0, age / .12, max(0.0, left / .2))
    if left < .2: sc *= .9 + .1 * (left / .2)
    x, y = pos
    if bob: x += int(8 * math.sin(age * 2 * math.pi * 1.4))
    if sc != 1.0:
        w, h = max(1, int(im.width * sc)), max(1, int(im.height * sc))
        im2 = im.resize((w, h), Image.BILINEAR); x += (im.width - w) // 2; y += (im.height - h) // 2
    else: im2 = im
    if alpha < 1.0:
        im2 = im2.copy(); a = im2.getchannel("A").point(lambda v: int(v * alpha)); im2.putalpha(a)
    frame.paste(im2, (int(x), int(y)), im2)

# ---------------------------------------------------------------- áudio
def mix_audio(plan, voice_path, out_wav, total):
    import wave
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", voice_path, "-ac", "1", "-ar", str(SFX.SR), "-f", "f32le", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)
    n = int(total * SFX.SR); mix = np.zeros(n); mix[: min(n, len(v))] += v[:n]
    G = {"hammer": .2, "grinder": .12, "thunder": .3, "pop": .16, "click": .14, "cash": .22, "impact": .38, "whoosh": .13, "ding": .15, "engine": .16, "siren": .5, "scrape": .2}
    def put(x, t, g):
        i = int(t * SFX.SR)
        if i >= n: return
        x = x / (np.abs(x).max() + 1e-9) * g; j = min(n, i + len(x)); mix[i:j] += x[: j - i]
    for p in plan:
        tags = {}
        for o in p["ov"]:
            base = o["k"] if o["k"] not in ("line", "cline") else o["k"]
            c = sum(1 for kk in tags if kk.startswith(base)); key = base if c == 0 else f"{base}{c+1}"
            tags[key] = o["t"]
        for s in p["sfx"]:
            name, off = s[0], s[1]
            t = tags.get(off[1:], p["t"]) if isinstance(off, str) else p["t"] + off
            if name == "rain": put(SFX.rain(s[2]), t, .07); continue
            put(SFX.BANK[name](), t, G[name])
    put(SFX.whoosh(), total - END_DUR - .1, .12)
    mix = np.clip(mix, -1, 1)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SFX.SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())

# ---------------------------------------------------------------- vídeo
def render(words, voice, out, fmt, preview=None):
    VERT = fmt == "9x16"; W, H = (720, 1280) if VERT else (1280, 720)
    dur_voice = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voice], capture_output=True, text=True).stdout)
    # último som da fala (corta sobra final)
    lastw = TL.load(words)[-1][2]; voice_end = min(dur_voice, lastw + .45)
    total = voice_end + END_DUR
    plan, shots, L = build(words, voice_end)
    print(f"[{fmt}] cortes={len(shots)} max_plano={L:.2f}s total={total:.2f}s", flush=True)
    ev = overlay_events(plan, VERT, W, H)
    imgs = {}
    for i in range(1, getattr(TL, "N_SCENES", 15) + 1):
        im = Image.open(ILL / f"cena{i:02d}.png").convert("RGB"); b = int(im.width * BORDER)
        imgs[i] = im.crop((b, b, im.width - b, im.height - b))
    SRC = imgs[1].width
    endimg = O.end_screen(W, H, TL.SOURCES, VERT, getattr(TL, "FOOTER", "QUANTO SOBRA?  ·  EP01 MOTOBOY DE APP")).convert("RGB")
    peaks = [e["a"] for e in ev if e["kind"] == "peak"]
    aud = str(pathlib.Path(out).with_suffix(".wav"))
    if not preview: mix_audio(plan, voice, aud, total)
    t_start, t_end = (preview if preview else (0, total))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if not preview: cmd += ["-i", aud, "-c:a", "aac", "-b:a", "192k", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000"]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart", "-shortest" if not preview else "-y", out]
    if preview: cmd = cmd[:-2] + [out]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    asp = W / H

    def cam(sh, t, shake=(0, 0)):
        u = (t - sh["t0"]) / max(1e-3, sh["t1"] - sh["t0"]); u = min(max(u, 0), 1); e = u * u * (3 - 2 * u)
        z = sh["z0"] + (sh["z1"] - sh["z0"]) * e
        fx = sh["f0"][0] + (sh["f1"][0] - sh["f0"][0]) * e; fy = sh["f0"][1] + (sh["f1"][1] - sh["f0"][1]) * e
        if asp >= 1: cw = SRC / z; ch = cw / asp
        else: ch = SRC / z; cw = ch * asp
        x0 = min(max(fx * SRC - cw / 2 + shake[0], 0), SRC - cw); y0 = min(max(fy * SRC - ch / 2 + shake[1], 0), SRC - ch)
        return imgs[sh["scene"]].resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))

    nf0, nf1 = int(t_start * FPS), int(t_end * FPS); si = 0
    for fi in range(nf0, nf1):
        t = fi / FPS
        if t >= total - END_DUR:
            a = min(1, (t - (total - END_DUR)) / .3)
            fr = endimg if a >= 1 else Image.blend(cam(shots[-1], t), endimg, a)
            ff.stdin.write(fr.tobytes()); continue
        while si + 1 < len(shots) and shots[si + 1]["t0"] <= t: si += 1
        while si > 0 and shots[si]["t0"] > t: si -= 1
        sh = shots[si]
        shake = (0, 0); pulse = 0
        for pk in peaks:
            if 0 <= t - pk < .8:
                d = (t - pk); amp = 18 * math.exp(-d * 5)
                shake = (amp * math.sin(t * 97), amp * math.cos(t * 83))
            if 0 <= t - pk < 1.3:
                d = t - pk; pulse = max(pulse, .32 * abs(math.sin(d * math.pi * 2.3)) * math.exp(-d * 1.6))
        fr = cam(sh, t, shake)
        if si > 0 and t - sh["t0"] < XF:  # crossfade com o plano anterior
            fr = Image.blend(cam(shots[si - 1], t, shake), fr, (t - sh["t0"]) / XF)
        if pulse > 0:
            arr = np.asarray(fr).astype(np.float32); arr = arr * (1 - pulse) + np.array([220, 20, 20], np.float32) * pulse
            fr = Image.fromarray(arr.clip(0, 255).astype(np.uint8))
        for e in ev:
            if e["kind"] in ("receipt", "crisis", "summary"):
                if e["a"] <= t < e["b"]:
                    st = None
                    for tt, im in e["states"]:
                        if tt <= t: st = (tt, im)
                    if st is None: st = (e["a"], e["states"][0][1]) if e["kind"] != "summary" else None
                    if st:
                        age = t - e["a"]; left = e["b"] - t
                        im = st[1]; lu = t - st[0]
                        if lu < .25 and st[0] > e["a"] + .1:  # "tique" de nova linha
                            anim_paste(fr, im, e["pos"], 1, left)
                        else:
                            anim_paste(fr, im, e["pos"], age, left)
                continue
            if e["kind"] == "peak" or not (e["a"] <= t < e["b"]): continue
            pos = e["pos"]
            if VERT and e["kind"] == "arrow" and any(r["kind"] in ("receipt", "crisis", "summary") and r["a"] <= t < r["b"] for r in ev):
                pos = (pos[0], 300)
            anim_paste(fr, e["img"], pos, t - e["a"], e["b"] - t, bob=(e["kind"] == "arrow"))
        ff.stdin.write(fr.tobytes())
        if fi % (FPS * 30) == 0: print(f"[{fmt}] {t:6.1f}s", flush=True)
    ff.stdin.close(); ff.wait()
    print(f"[{fmt}] OK -> {out}", flush=True)
    return shots

if __name__ == "__main__":
    w, v, o, fmt = sys.argv[1:5]
    pv = tuple(map(float, sys.argv[6].split(":"))) if len(sys.argv) > 6 and sys.argv[5] == "--preview" else None
    render(w, v, o, fmt, pv)
