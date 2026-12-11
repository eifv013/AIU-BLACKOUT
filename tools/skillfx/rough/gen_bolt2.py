"""테슬라 낙뢰 — 직접 그림(2026-12-12). 참고 그림(사용자 낙뢰)은 생김새만: 하늘에서 꽂히는 굵고 꺾인 번개 두세 가닥이 꼬이고,
곁가지가 갈라지며, 꽂힌 자리는 하얗게 타고, 깨진 바닥 조각과 푸른 불티가 사방으로 튐. refbolt0~2(깜빡일 때 번갈아 씀)."""
import sys, numpy as np, cairocffi as cairo, cv2
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, jag, poly, taper_stroke, fbm
OUT = sys.argv[1]
W, H = 420, 532
CY = (.35, .85, 1.0); BL = (.25, .45, 1.0); WH = (1, 1, 1)
def bolt(seed):
    rng = np.random.default_rng(seed); cv = Canvas(W, H)
    gx, gy = W * .5 + rng.uniform(-8, 8), H * .9
    strands = []
    for k in range(3):
        top = (W * .5 + rng.uniform(-22, 22), -20)
        p = jag(top, (gx + rng.uniform(-10, 10), gy), .085 if k else .07, 7, rng); strands.append(p)
    branches = []
    for p in strands[:2]:
        for _ in range(rng.integers(3, 6)):
            i = rng.integers(len(p) // 5, len(p) - 10); a = p[i]; ang = rng.uniform(.5, 1.2) * rng.choice([-1, 1]); L = rng.uniform(40, 120)
            b = a + np.array([np.sin(ang), np.cos(ang)]) * L
            branches.append(jag(a, b, .2, 5, rng))
    for _ in range(4):   # 바닥에서 튀는 짧은 방전
        a = np.array([gx + rng.uniform(-30, 30), gy - rng.uniform(0, 30)]); ang = rng.uniform(-1.3, 1.3)
        branches.append(jag(a, a + np.array([np.sin(ang), -abs(np.cos(ang))]) * rng.uniform(30, 90), .25, 5, rng))
    def draw(pathset, w, col, a, blur, gain):
        s, c = cv.layer()
        for p in pathset: c.set_line_width(w); c.set_source_rgba(1, 1, 1, a); poly(c, p); c.stroke()
        cv.add(s, col, gain, blur)
    draw(strands, 34, BL, .6, 22, 1.3)          # 넓은 푸른 빛무리
    draw(strands[:1], 13, CY, 1, 4, 1.5); draw(strands[1:], 8, CY, .9, 3, 1.1)            # 하늘빛 몸통
    draw(strands[:1], 5.5, WH, 1, .8, 2.0); draw(strands[1:], 2.4, WH, 1, .6, 1.2)   # 흰 심
    draw(branches, 6, CY, .6, 3, .9); draw(branches, 1.6, WH, .9, .4, 1.1)
    # 꽂힌 자리: 하얗게 타는 빛 + 바닥 빛
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    g = np.exp(-((X - gx) / 34) ** 2 - ((Y - gy) / 26) ** 2)
    floor = np.exp(-((X - gx) / 150) ** 2 - ((Y - gy - 6) / 14) ** 2) * (Y > gy - 20)
    cv.add_arr(g[..., None] * np.array([1.3, 1.5, 1.7], np.float32) + floor[..., None] * np.array([.15, .35, .9], np.float32) * .9)
    # 깨진 바닥 조각: 각진 조각(하늘빛 가장자리, 속은 옅게)
    s, c = cv.layer(); s2, c2 = cv.layer()
    for _ in range(26):
        r = rng.uniform(80, 170) * rng.random() ** .5; an = rng.uniform(-np.pi, 0); cx, cy = gx + np.cos(an) * r * 1.2, gy + np.sin(an) * r * .9
        sz = rng.uniform(4, 11); n = rng.integers(4, 6); rot = rng.uniform(0, 6.3)
        pts = [(cx + np.cos(rot + t * 6.283 / n) * sz * rng.uniform(.6, 1.2), cy + np.sin(rot + t * 6.283 / n) * sz * rng.uniform(.6, 1.2)) for t in range(n)]
        poly(c, pts); c.close_path(); c.set_source_rgba(1, 1, 1, .25); c.fill_preserve(); c.set_line_width(1.4); c.set_source_rgba(1, 1, 1, .9); c.stroke()
        poly(c2, pts); c2.close_path(); c2.set_source_rgba(1, 1, 1, 1); c2.fill()
    cv.add(s, CY, .9); cv.add(s2, BL, .4, 6)
    # 불티: 바깥으로 날아가는 짧은 빛줄기(끝 날카롭게)
    s, c = cv.layer()
    for _ in range(90):
        an = rng.uniform(-np.pi, .15) if rng.random() < .85 else rng.uniform(0, np.pi); r = rng.uniform(30, 200) * rng.random() ** .6
        x0, y0 = gx + np.cos(an) * r * 1.3, gy - 20 + np.sin(an) * r * .9; L = rng.uniform(4, 13)
        pts = np.array([[x0, y0], [x0 + np.cos(an) * L, y0 + np.sin(an) * L]]); taper_stroke(c, np.linspace(pts[0], pts[1], 4), 2.2, .3, (1, 1, 1, rng.uniform(.5, 1)))
    cv.add(s, CY, 1.1); cv.add(s, BL, .6, 3)
    # 바닥 연기(옅게)
    fm = fbm((H * 2, W * 2), 40, rng, 4)
    smk = np.exp(-((X - gx) / 190) ** 2 - ((Y - gy) / 40) ** 2) * np.clip(fm - .35, 0, 1) * 1.4
    cv.add_arr(smk[..., None] * np.array([.12, .2, .35], np.float32))
    # 위로 길게 흐려지며 하늘로 사라짐
    fade = np.clip(Y / (H * .25), 0, 1) ** 1.2
    cv.acc *= fade[..., None]
    cv.save_add(OUT + '/refbolt%d.png' % seed)
for sd in range(3): bolt(sd)
print('ok')
