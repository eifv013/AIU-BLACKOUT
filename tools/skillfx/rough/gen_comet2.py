"""실버 코멧 착탄 그림 — 직접 그림(2026-12-12). 사용자 참고 그림은 생김새만 봄.
refcry_w / refcry_g: 바닥에서 솟는 수정 불꽃 — 투명한 빛 띠 여러 장이 꼬이며 위로 휘감겨 오르고(가장자리만 밝고 속은 비침), 군데군데 무지갯빛,
  수정 꽃잎 조각과 반짝이 가루가 튀고, 밑동은 하얗게 타며 옅은 안개. _w 흰빛, _g 금빛.
refcfl: 반짝이는 바닥(빛 고인 자리 + 별빛 반짝임 + 동그란 빛망울).
refpil_l / refpil_d: 폭발 빛기둥 — 흰 빛기둥 + 기둥을 타고 오르는 가는 흰 방전 결, 밑동에서 부채꼴로 퍼짐(빛) / 기둥 둘레로 불꽃처럼 솟는 검은 결(덮어 그림)."""
import sys, numpy as np, cairocffi as cairo, cv2, colorsys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, taper_stroke, poly, jag, fbm
from PIL import Image
OUT = sys.argv[1]

def crystal(name, W, H, warm, seed, ft=0.0):
    """ft(0~1): 움직임 한 바퀴 중 위치 — 띠의 물결이 위로 흘러 오르고 꼬임이 돌며, 꽃잎·가루가 떠오름(장마다 그려 돌려 보여 줌)"""
    rng = np.random.default_rng(seed); cv = Canvas(W, H)
    cx, by = W / 2, H * .94
    core = np.array([1, .86, .62] if warm else [.85, .9, 1], np.float32)
    edge = np.array([1, .93, .8] if warm else [.95, .97, 1], np.float32)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    # 기둥 빛줄기(옅게) + 밑동 하얀 빛
    beam = np.exp(-((X - cx) / 16) ** 2) * np.clip((by - Y) / H, 0, 1) ** .6 * (Y < by)
    cv.add_arr(beam[..., None] * core * .35)
    # 빛 띠: 꼬이며 오르는 투명한 띠(가장자리 밝게)
    for k in range(7):
        top = H * rng.uniform(.04, .3); n = 70; t = np.linspace(0, 1, n)
        amp = W * rng.uniform(.12, .3); fr = rng.uniform(1.2, 2.2); ph = rng.uniform(0, 6.3); lean = rng.uniform(-.15, .15) * W
        xs = cx + np.sin(t * fr * 3.14 + ph - ft * 6.283) * amp * np.sin(t * 3.14) ** .7 + lean * t
        ys = by - (by - top) * t
        tw = rng.uniform(1.5, 3.5); wd = W * rng.uniform(.03, .08) * np.abs(np.cos(t * tw * 3.14 + ph - ft * 6.283)) * (1 - t) ** .5 + 1.5
        nx = np.gradient(ys); ny = -np.gradient(xs); L = np.hypot(nx, ny) + 1e-6; nx, ny = nx / L, ny / L
        A = np.stack([xs + nx * wd, ys + ny * wd], 1); B = np.stack([xs - nx * wd, ys - ny * wd], 1)
        s, c = cv.layer(); poly(c, np.vstack([A, B[::-1]])); c.close_path(); c.set_source_rgba(1, 1, 1, .32); c.fill(); cv.add(s, core, 1.0, 2.5)
        s, c = cv.layer(); taper_stroke(c, np.stack([xs, ys], 1), 3, .5, (1, 1, 1, .7)); cv.add(s, core, .8, 3)   # 띠 가운데 빛
        s, c = cv.layer()
        for P in (A, B): taper_stroke(c, P, 1.6, .3, (1, 1, 1, .8))
        cv.add(s, edge, .8, .7); cv.add(s, core, .6, 4)
        if k < 3:   # 무지갯빛: 띠 한 구간에 색 번짐
            i0 = rng.integers(10, 40); seg = slice(i0, i0 + 14)
            for j, hue in enumerate(np.linspace(0, .8, 6)):
                r_, g_, b_ = colorsys.hsv_to_rgb(hue, .8, 1); s, c = cv.layer(); off = (j - 2.5) * 2.2
                taper_stroke(c, A[seg] + np.stack([nx[seg], ny[seg]], 1) * off, 3, 1, (1, 1, 1, .5)); cv.add(s, (r_, g_, b_), .5, 2)
    # 수정 꽃잎 조각: 끝이 뾰족한 길쭉한 조각(가장자리 밝게), 위쪽으로 튐
    s, c = cv.layer(); s2, c2 = cv.layer()
    for k in range(26):
        x = cx + rng.normal(0, W * .22); y = by - ((rng.uniform(.15, .85) + ft * .25 - .15) % .7 + .15) * H; L = rng.uniform(6, 16); w = L * rng.uniform(.25, .4); an = rng.uniform(0, 6.3)
        c.save(); c.translate(x, y); c.rotate(an); c.move_to(-L, 0); c.curve_to(-L * .3, -w, L * .3, -w, L, 0); c.curve_to(L * .3, w, -L * .3, w, -L, 0); c.close_path(); c.restore()
        c.set_source_rgba(1, 1, 1, .5); c.fill_preserve(); c.set_line_width(.8); c.set_source_rgba(1, 1, 1, .9); c.stroke()
    cv.add(s, edge, .9, .5); cv.add(s, core, .5, 3)
    # 반짝이 가루 + 별빛 몇 개
    s, c = cv.layer()
    for k in range(260):
        x = cx + rng.normal(0, W * .2); y = by - ((rng.random() ** .8 + ft * .3) % 1) * H * .95; c.arc(x, y, rng.uniform(.4, 1.3), 0, 6.3); c.set_source_rgba(1, 1, 1, rng.uniform(.3, 1)); c.fill()
    cv.add(s, edge, 1.0)
    for k in range(5):
        x = cx + rng.normal(0, W * .15); y = by - rng.uniform(.1, .7) * H; sz = rng.uniform(6, 13); s, c = cv.layer()
        for ang in (0, 1.5708):
            for sg in (1, -1): taper_stroke(c, np.linspace([x, y], [x + np.cos(ang) * sz * sg, y + np.sin(ang) * sz * sg], 5), 2, .2, (1, 1, 1, 1))
        cv.add(s, edge, 1.3); cv.add(s, core, .6, 3)
    gm = np.exp(-((X - cx) / (W * .16)) ** 2 - ((Y - H * .5) / (H * .14)) ** 2); cv.add_arr(gm[..., None] * (core * .8 + .2) * .9)   # 띠 사이 가운데 빛
    # 밑동: 하얗게 타는 빛 + 옆으로 깔리는 안개
    g = np.exp(-((X - cx) / (W * .12)) ** 2 - ((Y - by + H * .08) / (H * .1)) ** 2)
    cv.add_arr(g[..., None] * np.array([1.6, 1.6, 1.6], np.float32) * (core * .5 + .5))
    fm = fbm((H * 2, W * 2), 30, rng, 4)
    mist = np.exp(-((X - cx) / (W * .45)) ** 2 - ((Y - by + 6) / (H * .07)) ** 2) * np.clip(fm - .35, 0, 1) * 1.1
    cv.add_arr(mist[..., None] * np.array([.5, .5, .6], np.float32) * (core * .4 + .6))
    cv.acc *= (np.clip((W / 2 - np.abs(X - cx)) / (W * .12), 0, 1) * np.clip(Y / (H * .1), 0, 1) * np.clip((H - Y) / 6, 0, 1))[..., None]
    cv.save_add(OUT + '/' + name + '.png')

def cfloor(seed):
    rng = np.random.default_rng(seed); W, H = 512, 90; cv = Canvas(W, H)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2; cx, cy = W / 2, H * .5
    pool = np.exp(-((X - cx) / 120) ** 2 - ((Y - cy) / 16) ** 2); cv.add_arr(pool[..., None] * np.array([1.1, 1.05, 1], np.float32))
    s, c = cv.layer()
    for k in range(40):   # 동그란 빛망울(납작)
        x = cx + rng.normal(0, 120); y = cy + rng.normal(0, 14); r = rng.uniform(4, 12)
        c.save(); c.translate(x, y); c.scale(1, .3); c.arc(0, 0, r, 0, 6.3); c.restore(); c.set_line_width(.8); c.set_source_rgba(1, 1, 1, rng.uniform(.2, .5)); c.stroke()
    cv.add(s, (.9, .9, 1), .8)
    for k in range(24):   # 별빛 반짝임(가로로 긴 빛살)
        x = cx + rng.normal(0, 130); y = cy + rng.normal(0, 13); sz = rng.uniform(3, 9); warm = rng.random() < .4; s, c = cv.layer()
        for ang, sc in ((0, 1.6), (1.5708, .7)):
            for sg in (1, -1): taper_stroke(c, np.linspace([x, y], [x + np.cos(ang) * sz * sc * sg, y + np.sin(ang) * sz * sc * sg], 4), 1.5, .2, (1, 1, 1, 1))
        cv.add(s, (1, .8, .55) if warm else (1, 1, 1), 1.2); cv.add(s, (1, .8, .55) if warm else (.8, .85, 1), .6, 2)
    cv.acc *= np.clip(1 - np.hypot((X - cx) / (W * .5), (Y - cy) / (H * .5)), 0, 1)[..., None] ** .6
    cv.save_add(OUT + '/refcfl.png')

def pillar(seed, f=0, nf=1):
    """f번째 장: 세로 결이 위로 흘러 오르고 방전 결이 장마다 바뀜(검은 결은 첫 장만)"""
    rng = np.random.default_rng(seed); W, H = 368, 450; cv = Canvas(W, H)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2; cx, by = W / 2, H * .9
    fm = fbm((H * 2, W * 2), 6, rng, 3)
    vstreak = cv2.resize(rng.random((8, 90)).astype(np.float32), (W * 2, H * 2), interpolation=cv2.INTER_CUBIC)   # 세로 결
    vstreak = np.roll(vstreak, -int(H * 2 * f / max(nf, 1)), axis=0)   # 위로 흘러 오름
    rng2 = np.random.default_rng(seed * 100 + f)   # 방전 결은 장마다 다르게
    wid = 20 + 8 * (Y / H)
    core = np.exp(-((X - cx) / wid) ** 4) * (.75 + .5 * vstreak) * np.clip(Y / (H * .3), 0, 1) ** 1.3
    core = core * np.clip((by + 14 - Y) / 30, 0, 1); cv.add_arr(core[..., None] * np.array([1.3, 1.3, 1.35], np.float32))
    cv.add_arr(np.exp(-((X - cx) / (wid * 2.6)) ** 2)[..., None] * np.array([.14, .15, .2], np.float32) * np.clip(Y / (H * .3), 0, 1)[..., None])
    # 기둥 타고 오르는 가는 방전 결 + 밑동 부채꼴
    s, c = cv.layer()
    for k in range(16):
        x0 = cx + rng2.uniform(-36, 36); y0 = by - rng2.uniform(0, .7) * H; L = rng2.uniform(60, 200); ang = rng2.normal(0, .25) + (x0 - cx) / 160
        p = jag((x0, y0), (x0 + np.sin(ang) * L, y0 - np.cos(ang) * L), .06, 5, rng); taper_stroke(c, p, 1.4, .2, (1, 1, 1, .8))
    for k in range(34):
        an = rng2.uniform(-np.pi * .97, -np.pi * .03); L = rng2.uniform(60, 190) * (.5 + .5 * abs(np.cos(an)))
        p = jag((cx + np.cos(an) * 20, by - 6), (cx + np.cos(an) * L * 1.1, by - 6 + np.sin(an) * L * .45), .06, 5, rng); taper_stroke(c, p, 2.2, .2, (1, 1, 1, .9))
    cv.add(s, (1, 1, 1), 1.1); cv.add(s, (.7, .75, .9), .6, 3)
    g = np.exp(-((X - cx) / 90) ** 2 - ((Y - by) / 14) ** 2); cv.add_arr(g[..., None] * np.array([1.3, 1.3, 1.4], np.float32))
    cv.acc *= (np.clip(Y / (H * .25), 0, 1) ** 1.2 * np.clip((W / 2 - np.abs(X - cx)) / 50, 0, 1) * np.clip((H - Y) / 8, 0, 1))[..., None]
    cv.save_add(OUT + '/refpil_l%d.png' % f)
    if f: return
    # 검은 결: 기둥 둘레에서 불꽃처럼 위로 솟는 거친 검은 붓 결(끝 날카롭게), 밑동에서 바깥으로 휨
    ds, dc = cv.layer()
    for k in range(90):   # 기둥 둘레에 들러붙어 위·바깥으로 휘며 솟는 검은 불꽃 결(길이·높이 제각각, 끝 날카롭게)
        side = rng.choice([-1, 1]); y0 = by - rng.random() ** 1.6 * .75 * H; x0 = cx + side * rng.uniform(30, 55); L = rng.uniform(.12, .5) * H
        n = 20; t = np.linspace(0, 1, n); curl = rng.uniform(15, 55) * (1 - (by - y0) / H * .6)
        xs = x0 + side * (t ** 1.4 * curl + np.sin(t * rng.uniform(3, 7) + rng.uniform(0, 6)) * rng.uniform(3, 9)); ys = y0 - L * t
        taper_stroke(dc, np.stack([xs, ys], 1), rng.uniform(9, 24), .3, (.02, .02, .04, rng.uniform(.6, .95)))
    for k in range(34):   # 밑동에서 바깥으로 퍼지며 솟는 검은 결
        side = rng.choice([-1, 1]); n = 18; t = np.linspace(0, 1, n); L = rng.uniform(70, 160); up = rng.uniform(40, 160)
        xs = cx + side * (36 + t * L); ys = by - 4 - t ** 1.6 * up
        taper_stroke(dc, np.stack([xs, ys], 1), rng.uniform(6, 14), .3, (.03, .03, .05, rng.uniform(.5, .9)))
    fm2 = fbm((H * 2, W * 2), 18, rng, 3); rgb, a = cv.arr(ds); a = a * np.clip((fm2 - .05) * 3, 0, 1) * np.clip(Y / (H * .3), 0, 1)
    col = rgb / np.maximum(cv.arr(ds)[1][..., None], 1e-3)
    Image.fromarray(np.dstack([np.clip(col, 0, 1) * 255, a * 255]).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS).save(OUT + '/refpil_d.png')

FR = 12   # 움직이는 장 수(게임에서 초당 20장으로 돌림, 한 바퀴가 끊김 없이 이어지게)
for f in range(FR): crystal('refcry_w%d' % f, 330, 515, False, 5, f / FR); crystal('refcry_g%d' % f, 300, 494, True, 9, f / FR)
cfloor(3)
# 빛기둥은 뺌(12-12, 사용자: 안 어울림)
print('ok')
