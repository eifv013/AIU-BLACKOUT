"""카르마·세라프 발판 — 직접 그림(2026-12-12). 참고 그림(사용자 소용돌이 발판)은 생김새만: 검고 거친 붓 자국이 소용돌이로 휘감기고,
그 사이로 빛나는 붉은 결이 나선으로 감기며, 가장자리엔 찢긴 붓 끝이 바깥으로 튀고, 불티가 소용돌이 따라 흩날림. 위에서 본 둥근 그림(게임에서 눌러 돌림).
reffl_k: 검정 + 붉은 빛(카르마), reffl_s: 남색 바탕 + 보라·자홍 빛, 가운데 별빛(세라프, 혼불 색)."""
import sys, numpy as np, cairocffi as cairo, cv2
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, taper_stroke, fbm
from PIL import Image
OUT = sys.argv[1]
S = 512
def spiral_pts(r0, r1, a0, turn, n, wob, rng):
    t = np.linspace(0, 1, n); r = r0 + (r1 - r0) * t; a = a0 + turn * t
    r = r * (1 + wob * np.sin(t * rng.uniform(8, 14) + rng.uniform(0, 6)))
    return np.stack([S / 2 + np.cos(a) * r, S / 2 + np.sin(a) * r], 1)
def floor(name, dark, glow, glow2, base, seed, stars=False):
    rng = np.random.default_rng(seed); cv = Canvas(S, S)
    ds, dc = cv.layer()
    # 바탕: 가운데 짙고 가장자리로 흐려지는 그림자
    g = cairo.RadialGradient(S / 2, S / 2, 10, S / 2, S / 2, S * .46); g.add_color_stop_rgba(0, *dark, .85); g.add_color_stop_rgba(.75, *dark, .55); g.add_color_stop_rgba(1, *dark, 0)
    dc.set_source(g); dc.arc(S / 2, S / 2, S * .48, 0, 6.283); dc.fill()
    # 검은 붓 자국 소용돌이(굵고 거칠게), 바깥 끝은 날카롭게 빠짐
    for k in range(34):
        r0 = rng.uniform(20, 190); p = spiral_pts(r0, r0 + rng.uniform(15, 50), rng.uniform(0, 6.283), rng.uniform(1.2, 2.6), 40, .05, rng)
        taper_stroke(dc, p, rng.uniform(16, 40), 1.5, (*[c * rng.uniform(.6, 1.4) for c in dark], rng.uniform(.45, .9)))
    for k in range(40):   # 가장자리 찢긴 붓 끝(바깥으로 휘며 튐)
        a = rng.uniform(0, 6.283); r = rng.uniform(170, 220); p = spiral_pts(r, r + rng.uniform(20, 45), a, rng.uniform(.25, .6), 12, 0, rng)
        taper_stroke(dc, p, rng.uniform(3, 9), .3, (*dark, rng.uniform(.5, .9)))
    drgb, da = cv.arr(ds)
    noise = fbm((S * 2, S * 2), 22, rng, 4)                 # 거친 붓 질감(구멍)
    da = da * np.clip((noise - .04) * 3, 0, 1)
    # 빛나는 결: 붉은 나선 결 여러 겹(굵기 들쭉날쭉, 군데군데 끊김)
    for layer, (col, n, w, a, bl, gain) in enumerate([(glow, 9, 16, .6, 7, 1.0), (glow, 14, 6, .95, 1.5, 1.3), (glow2, 8, 2.2, 1, .5, 1.3)]):
        s, c = cv.layer()
        for k in range(n):
            r0 = rng.uniform(30, 190); p = spiral_pts(r0, r0 + rng.uniform(20, 60), rng.uniform(0, 6.283), rng.uniform(.8, 2.0), 36, .04, rng)
            taper_stroke(c, p, w * rng.uniform(.6, 1.4), .3, (1, 1, 1, a * rng.uniform(.5, 1)))
        rgb, al = cv.arr(s); m = np.clip((fbm((S * 2, S * 2), 30, rng, 3) - .25) * 2.5, 0, 1)
        cv.add_arr(al[..., None] * m[..., None] * np.array(col, np.float32), gain, bl)
    # 빛 조각(붉게 타는 덩어리)
    s, c = cv.layer()
    for k in range(10):
        a = rng.uniform(0, 6.283); r = rng.uniform(40, 180); x, y = S / 2 + np.cos(a) * r, S / 2 + np.sin(a) * r
        c.save(); c.translate(x, y); c.rotate(a + 1.57); c.scale(rng.uniform(6, 18), rng.uniform(2, 5)); c.arc(0, 0, 1, 0, 6.283); c.restore(); c.set_source_rgba(1, 1, 1, rng.uniform(.4, .9)); c.fill()
    cv.add(s, glow, .8, 2)
    # 불티: 소용돌이 따라 흩날리는 짧은 빛줄기
    s, c = cv.layer()
    for k in range(55):
        a = rng.uniform(0, 6.283); r = rng.uniform(30, 235); L = rng.uniform(4, 14); t = a + 1.57 + rng.uniform(-.3, .3)
        x, y = S / 2 + np.cos(a) * r, S / 2 + np.sin(a) * r
        taper_stroke(c, np.linspace([x, y], [x + np.cos(t) * L, y + np.sin(t) * L], 4), 1.8, .2, (1, 1, 1, rng.uniform(.5, 1)))
    cv.add(s, glow2, 1.0); cv.add(s, glow, .5, 2)
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2; r = np.hypot(X - S / 2, Y - S / 2)
    cv.add_arr(np.exp(-(r / 150) ** 2)[..., None] * np.array(base, np.float32) * .25)     # 가운데 은은한 빛
    if stars:
        for (dx, dy, sz) in [(0, 0, 1), (-26, 10, .55), (28, 8, .5)]:
            s, c = cv.layer(); cx, cy = S / 2 + dx, S / 2 + dy
            for ang in (0, 1.5708):
                for sg in (1, -1):
                    p = np.array([[cx, cy], [cx + np.cos(ang) * 18 * sz * sg, cy + np.sin(ang) * 18 * sz * sg]])
                    taper_stroke(c, np.linspace(p[0], p[1], 6), 3 * sz, .2, (1, 1, 1, 1))
            cv.add(s, (1, 1, 1), 1.6); cv.add(s, glow2, .8, 4)
    edge = np.clip((S * .49 - r) / (S * .06), 0, 1)
    lit = cv.tone() * edge[..., None]; la = lit.max(axis=2)
    da = da * edge
    a = np.clip(da + la * (1 - da), 0, 1)
    rgb = (drgb / np.maximum(cv.arr(ds)[1][..., None], 1e-3)) * (da * (1 - la))[..., None] + lit
    rgb = rgb / np.maximum(a[..., None], 1e-3)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 1) * 255, a * 255]).astype(np.uint8), 'RGBA').resize((S, S), Image.LANCZOS)
    im.save(OUT + '/' + name + '.png')
floor('reffl_k', (.06, .02, .03), (1, .12, .1), (1, .55, .35), (.6, .05, .04), 11)
floor('reffl_s', (.03, .04, .12), (.25, .45, 1), (.65, .85, 1), (.12, .25, .7), 23, stars=True)   # 세라프 혼불 색(남색 바탕 + 푸른 결 + 하늘빛 불티) — 혼불 불꽃과 맞춤(12-12)
print('ok')
