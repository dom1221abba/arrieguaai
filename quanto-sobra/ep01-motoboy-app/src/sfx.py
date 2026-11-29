"""Efeitos sonoros sintetizados (sem bancos externos) — 48 kHz mono float32."""
import numpy as np
SR = 48000
rng = np.random.default_rng(7)

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e

def lp(x, k=0.1):  # filtro passa-baixa 1 polo
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc); y[i] = acc
    return y

def lp_fast(x, win):
    c = np.cumsum(np.insert(x, 0, 0)); out = (c[win:] - c[:-win]) / win
    return np.concatenate([out, np.zeros(win - 1)])

def pop():
    n = int(.12 * SR); t = np.arange(n) / SR
    f = 900 * np.exp(-t * 25) + 300
    return .5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .04)

def click():
    n = int(.05 * SR); t = np.arange(n) / SR
    return .45 * (np.sin(2 * np.pi * 2400 * t) + .5 * rng.standard_normal(n)) * env(n, .0005, .008)

def cash():
    n = int(.9 * SR); t = np.arange(n) / SR
    bell = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(2093, .5), (2637, .35), (3136, .25), (4186, .15)])
    out = .35 * bell * env(n, .002, .25)
    drawer = .5 * lp_fast(rng.standard_normal(n), 6) * env(n, .003, .05)
    shift = int(.06 * SR); out[:-shift] += .6 * drawer[shift:] if False else 0
    out[: len(drawer) - 0] += drawer * (t < .1)
    clank = .3 * np.sin(2 * np.pi * 180 * t) * env(n, .001, .06)
    return out + clank

def impact():
    n = int(1.6 * SR); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (48 + 60 * np.exp(-t * 8)) * t) * env(n, .003, .5)
    noise = lp_fast(rng.standard_normal(n), 40) * env(n, .001, .12) * 3
    return .9 * (boom + noise)

def whoosh(dur=.55):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); out = np.zeros(n)
    w = np.sin(np.pi * t / dur) ** 2
    for k, win in enumerate([60, 30, 15, 8]):
        seg = (t > k * dur / 4) & (t <= (k + 1) * dur / 4 + .08)
        out += lp_fast(x, win) * seg
    return .5 * out * w * 4

def ding():
    n = int(.7 * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * 1318 * t) * env(n, .002, .18)
    b = np.sin(2 * np.pi * 1760 * t) * env(n, .002, .25)
    b = np.concatenate([np.zeros(int(.11 * SR)), b])[:n]
    return .3 * (a + b)

def engine(dur=1.8):
    n = int(dur * SR); t = np.arange(n) / SR
    rpm = 32 + 60 * np.clip(t / (dur * .45), 0, 1) - 30 * np.clip((t - dur * .6) / (dur * .4), 0, 1)
    ph = 2 * np.pi * np.cumsum(rpm) / SR
    saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    x = saw + .4 * np.sign(np.sin(ph * 2)) + .2 * rng.standard_normal(n)
    x = lp_fast(x, 12)
    e = np.minimum(1, t / .08) * np.minimum(1, (dur - t) / .4)
    return .35 * x * e

def siren(dur=3.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 750 + 250 * np.sign(np.sin(2 * np.pi * 1.4 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    e = np.minimum(1, t / .4) * np.minimum(1, (dur - t) / .8)
    return .12 * x * e

def rain(dur):
    n = int(dur * SR)
    x = lp_fast(rng.standard_normal(n), 3) - lp_fast(rng.standard_normal(n), 60)
    t = np.arange(n) / SR
    e = np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 1.5)
    return .05 * x * e

def scrape():  # derrapagem / batida metálica
    n = int(1.2 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n) * (1 + np.sin(2 * np.pi * 37 * t))
    x = x - lp_fast(x, 20)
    metal = sum(np.sin(2 * np.pi * f * t) for f in (523, 1131, 1870)) * env(n, .001, .15)
    return .25 * x * env(n, .02, .35) + .25 * metal

BANK = {"pop": pop, "click": click, "cash": cash, "impact": impact, "whoosh": whoosh, "ding": ding,
        "engine": engine, "siren": siren, "scrape": scrape}

def hammer():  # marteladas na obra
    n = int(1.2 * SR); out = np.zeros(n); t = np.arange(int(.18 * SR)) / SR
    hit = (np.sin(2 * np.pi * 160 * t) * .7 + np.sin(2 * np.pi * 1900 * t) * .3) * np.exp(-t * 30)
    for k in range(3):
        i = int(k * .38 * SR); out[i:i + len(hit)] += hit * (1 - .15 * k)
    return out

def grinder(dur=1.6):  # makita / esmerilhadeira
    n = int(dur * SR); t = np.arange(n) / SR
    f = 2600 + 300 * np.sin(2 * np.pi * 3 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .4 + (rng.standard_normal(n) - lp_fast(rng.standard_normal(n), 4)) * .6
    e = np.minimum(1, t / .15) * np.minimum(1, (dur - t) / .3)
    return .3 * x * e

def thunder():
    n = int(3.0 * SR); t = np.arange(n) / SR
    x = lp_fast(rng.standard_normal(n), 120) * 8
    e = np.minimum(1, t / .05) * np.exp(-t / .9) * (1 + .5 * np.sin(2 * np.pi * 3 * t))
    return x * e

BANK.update({"hammer": hammer, "grinder": grinder, "thunder": thunder})
