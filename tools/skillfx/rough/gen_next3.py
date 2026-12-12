"""다음 융합 3종 그림(2026-12-12). 참고 그림을 보고 직접 그림.
데빌 룰렛(nf14, 레이더 + 포춘 휠): 핀터레스트 'card magic effect' — 붉게 빛나는 카드가 떠다님(진홍 바탕, 금빛 장식 테두리가 빛남, 가장자리 붉은 빛).
  drcard: 진홍 카드(금빛 테두리, 가운데 금빛 뿔 문양), drwheel: 바닥 룰렛 판(위에서 본 둥근 판, 검붉은·검은 칸 + 금빛 칸막이, 가장자리 붉은 빛), drburst: 카드가 터지는 진홍 불꽃 꽃잎 폭발(더하기).
데드 시그널(nf15, 재밍 + 그리드락): 빙 '글리치' — 가로로 찢겨 밀린 띠, 청록·자홍 색 번짐, 네모 화소 덩어리, 주사선.
  dsband: 가로로 찢긴 글리치 띠 한 장(더하기), dsblock: 화소 덩어리(더하기), dswave: 둥글게 퍼지는 글리치 파동(띠 조각이 고리로, 더하기).
버닝 건틀릿(nf16, 럼블 + 오버히트): 아트스테이션 'fire punch vfx' — 주먹 앞으로 날카로운 불꽃 혀가 원뿔로 뻗고 불티가 앞으로 튐.
  bgcone: 앞으로 뻗는 불꽃 혀 원뿔(오른쪽이 앞, 더하기), bgcrack: 땅이 갈라진 금(녹은 주황 빛, 덮어 그림), bgember: 불티 덩이."""
import sys, numpy as np, cairocffi as cairo, cv2
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, taper_stroke, poly, jag, fbm
from PIL import Image
OUT = sys.argv[1]
def ss(a, b, x):
    q = np.clip((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)
def save_rgba(path, rgb, a, size):
    col = rgb / np.maximum(a[..., None], 1e-3)
    Image.fromarray(np.dstack([np.clip(col, 0, 1) * 255, np.clip(a, 0, 1) * 255]).astype(np.uint8), 'RGBA').resize(size, Image.LANCZOS).save(path)

# ---------- 데빌 룰렛 ----------
def card():
    W, H = 120, 180; cv = Canvas(W, H); s, c = cv.layer()
    r = 9
    def rr(x, y, w, h, r):
        c.new_path(); c.arc(x + w - r, y + r, r, -1.57, 0); c.arc(x + w - r, y + h - r, r, 0, 1.57); c.arc(x + r, y + h - r, r, 1.57, 3.14); c.arc(x + r, y + r, r, 3.14, 4.71); c.close_path()
    g = cairo.LinearGradient(0, 0, W, H); g.add_color_stop_rgba(0, .55, .03, .08, 1); g.add_color_stop_rgba(.5, .3, .01, .05, 1); g.add_color_stop_rgba(1, .5, .02, .06, 1)
    rr(4, 4, W - 8, H - 8, r); c.set_source(g); c.fill()
    rr(10, 10, W - 20, H - 20, 6); c.set_line_width(2.2); c.set_source_rgba(1, .78, .35, 1); c.stroke()
    rr(15, 15, W - 30, H - 30, 4); c.set_line_width(1); c.set_source_rgba(1, .7, .3, .7); c.stroke()
    cx, cy = W / 2, H / 2
    c.arc(cx, cy, 24, 0, 6.283); c.set_line_width(2); c.set_source_rgba(1, .8, .4, 1); c.stroke()
    c.arc(cx, cy, 17, 0, 6.283); c.set_line_width(1); c.stroke()
    for sg in (-1, 1):   # 뿔
        c.move_to(cx + sg * 8, cy - 14); c.curve_to(cx + sg * 16, cy - 30, cx + sg * 22, cy - 34, cx + sg * 14, cy - 44); c.curve_to(cx + sg * 14, cy - 34, cx + sg * 10, cy - 26, cx + sg * 3, cy - 18); c.close_path(); c.set_source_rgba(1, .78, .35, 1); c.fill()
    for k in range(12):
        a = k / 12 * 6.283; c.move_to(cx + np.cos(a) * 17, cy + np.sin(a) * 17); c.line_to(cx + np.cos(a) * 24, cy + np.sin(a) * 24); c.set_line_width(1.2); c.stroke()
    c.arc(cx, cy + 2, 6, 0, 6.283); c.set_source_rgba(1, .85, .5, 1); c.fill()
    for (x, y) in ((22, 26), (W - 22, 26), (22, H - 26), (W - 22, H - 26)):
        c.move_to(x, y - 6); c.line_to(x + 4, y); c.line_to(x, y + 6); c.line_to(x - 4, y); c.close_path(); c.fill()
    rgb, a = cv.arr(s)
    tex = fbm(a.shape, 6, np.random.default_rng(3), 3)
    rgb = rgb * (.8 + .4 * tex[..., None])
    glow = cv2.GaussianBlur(a, (0, 0), 7)                     # 가장자리 붉은 빛
    ga = np.clip(glow * 1.2 - a, 0, 1) * .8
    out = rgb + np.array([1, .15, .1], np.float32) * ga[..., None]
    A = np.clip(a + ga, 0, 1)
    save_rgba(OUT + '/drcard.png', out, A, (W, H))

def wheel():
    S = 400; cv = Canvas(S, S); s, c = cv.layer(); cx = cy = S / 2; R = 180; n = 18
    for k in range(n):
        a0, a1 = k / n * 6.283, (k + 1) / n * 6.283
        c.move_to(cx, cy); c.arc(cx, cy, R, a0, a1); c.close_path()
        c.set_source_rgba(*((.42, .02, .05) if k % 2 else (.06, .02, .03)), .92); c.fill()
    c.arc(cx, cy, R, 0, 6.283); c.set_line_width(7); c.set_source_rgba(.75, .5, .2, 1); c.stroke()
    c.arc(cx, cy, R * .62, 0, 6.283); c.set_source_rgba(.08, .02, .03, 1); c.fill()
    for k in range(n):
        a = k / n * 6.283; c.move_to(cx + np.cos(a) * R * .62, cy + np.sin(a) * R * .62); c.line_to(cx + np.cos(a) * R, cy + np.sin(a) * R); c.set_line_width(2.5); c.set_source_rgba(1, .75, .35, 1); c.stroke()
    for rr_, w in ((R * .62, 3), (R * .3, 2)):
        c.arc(cx, cy, rr_, 0, 6.283); c.set_line_width(w); c.set_source_rgba(1, .75, .35, 1); c.stroke()
    for k in range(4):
        a = k * 1.5708; c.move_to(cx, cy); c.line_to(cx + np.cos(a) * R * .55, cy + np.sin(a) * R * .55); c.set_line_width(3); c.stroke()
    rgb, a = cv.arr(s)
    tex = fbm(a.shape, 10, np.random.default_rng(5), 4); rgb = rgb * (.7 + .5 * tex[..., None])
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2; rad = np.hypot(X - cx, Y - cy)
    ga = np.exp(-((rad - R) / 10) ** 2) * .9
    out = rgb + np.array([1, .2, .1], np.float32) * ga[..., None]
    save_rgba(OUT + '/drwheel.png', out, np.clip(a + ga, 0, 1), (S, S))

def burst():
    rng = np.random.default_rng(9); S = 300; cv = Canvas(S, S); cx = cy = S / 2
    s, c = cv.layer()
    for k in range(22):   # 진홍 불꽃 꽃잎이 사방으로 찢겨 튐(끝 날카롭게)
        an = rng.uniform(0, 6.283); L = rng.uniform(60, 140); t = np.linspace(0, 1, 14); cu = rng.uniform(-.5, .5)
        th = an + cu * t; xs = cx + np.cos(th) * (14 + L * t); ys = cy + np.sin(th) * (14 + L * t)
        taper_stroke(c, np.stack([xs, ys], 1), rng.uniform(8, 18), .3, (1, 1, 1, rng.uniform(.5, 1)))
    cv.add(s, (.9, .04, .05), 1.1, 2.5); cv.add(s, (1, .25, .12), .55, .6)
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2; r = np.hypot(X - cx, Y - cy)
    cv.add_arr(np.exp(-(r / 18) ** 2)[..., None] * np.array([1.3, .6, .35], np.float32))
    s, c = cv.layer()
    for k in range(40):
        an = rng.uniform(0, 6.283); r0 = rng.uniform(40, 130); c.arc(cx + np.cos(an) * r0, cy + np.sin(an) * r0, rng.uniform(1, 2.5), 0, 6.283); c.set_source_rgba(1, 1, 1, 1); c.fill()
    cv.add(s, (1, .45, .2), 1.0)
    cv.acc *= np.clip((S / 2 - r) / 25, 0, 1)[..., None]
    cv.save_add(OUT + '/drburst.png')

# ---------- 데드 시그널 ----------
CYAN = np.array([.2, 1, .95], np.float32); MAG = np.array([1, .2, .8], np.float32)
def band(seed):
    rng = np.random.default_rng(seed); W, H = 320, 80; cv = Canvas(W, H)
    img = np.zeros((H * 2, W * 2, 3), np.float32)
    y = 0
    while y < H * 2:   # 가로로 찢긴 띠 조각: 높이·길이·밝기 제각각, 옆으로 밀림
        h = int(rng.integers(2, 14)); x0 = int(rng.integers(-40, W)); L = int(rng.integers(60, W * 2)); v = rng.uniform(.2, 1)
        col = CYAN if rng.random() < .55 else (MAG if rng.random() < .5 else np.array([.9, 1, 1], np.float32))
        img[y:y + h, max(0, x0):max(0, x0) + L] += col * v
        y += h + int(rng.integers(0, 6))
    sh = np.zeros_like(img); sh[:, 6:, 0] = img[:, :-6, 0]; sh[:, :-6, 2] = img[:, 6:, 2]; sh[..., 1] = img[..., 1]   # 색 번짐(빨강·파랑이 좌우로 어긋남)
    scan = (np.arange(H * 2) % 4 < 2).astype(np.float32)[:, None, None] * .35 + .65
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    fade = ss(0, 40, X) * ss(W, W - 40, X) * ss(0, 10, Y) * ss(H, H - 10, Y)
    cv.add_arr(sh * scan * fade[..., None] * 1.1); cv.add_arr(sh * fade[..., None] * .5, 1, 3)
    cv.save_add(OUT + '/dsband%d.png' % seed)

def block(seed):
    rng = np.random.default_rng(seed); S = 120; cv = Canvas(S, S); img = np.zeros((S * 2, S * 2, 3), np.float32)
    for k in range(60):   # 네모 화소 덩어리(가운데에 몰림)
        x = int(np.clip(rng.normal(S, S * .35), 0, S * 2 - 1)); y = int(np.clip(rng.normal(S, S * .35), 0, S * 2 - 1)); w = int(rng.choice([6, 10, 16, 24])); h = int(rng.choice([4, 6, 10]))
        col = CYAN if rng.random() < .6 else MAG
        img[y:y + h, x:x + w] += col * rng.uniform(.4, 1.1)
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2; r = np.hypot(X - S / 2, Y - S / 2)
    cv.add_arr(img * ss(S / 2, S / 2 - 15, r)[..., None]); cv.add_arr(img * .5, 1, 3)
    cv.save_add(OUT + '/dsblock%d.png' % seed)

def wave():
    rng = np.random.default_rng(11); S = 400; cv = Canvas(S, S); cx = cy = S / 2
    s1, c1 = cv.layer(); s2, c2 = cv.layer()
    for k in range(70):   # 고리 위 찢긴 띠 조각(바깥 가장자리 밝음)
        a0 = rng.uniform(0, 6.283); da = rng.uniform(.08, .35); r = rng.uniform(150, 190); w = rng.uniform(2, 9)
        c = c1 if rng.random() < .6 else c2; c.new_path(); c.arc(cx, cy, r, a0, a0 + da); c.set_line_width(w); c.set_source_rgba(1, 1, 1, rng.uniform(.4, 1)); c.stroke()
    cv.add(s1, CYAN, 1.1, .5); cv.add(s2, MAG, 1.0, .5); cv.add(s1, CYAN, .5, 5)
    cv.save_add(OUT + '/dswave.png')

# ---------- 버닝 건틀릿 ----------
def cone(seed):
    rng = np.random.default_rng(seed); W, H = 360, 200; cv = Canvas(W, H); ox, oy = 20, H / 2
    s, c = cv.layer(); s2, c2 = cv.layer()
    for k in range(18):   # 앞으로 뻗는 날카로운 불꽃 혀(원뿔로 퍼지며 끝은 날카롭게)
        an = rng.normal(0, .22); L = rng.uniform(.45, 1) * (W - 30) * (1 - abs(an)); t = np.linspace(0, 1, 18); wob = rng.uniform(-.25, .25)
        th = an + wob * np.sin(t * 3.1); xs = ox + np.cos(th) * L * t; ys = oy + np.sin(th) * L * t + np.sin(t * rng.uniform(4, 9)) * rng.uniform(2, 7) * t
        w0 = rng.uniform(16, 34) * (1 - abs(an))
        cc = c if k % 3 else c2
        pts = np.stack([xs, ys], 1); mid = 4
        taper_stroke(cc, pts[mid::-1], w0 * .6, w0, (1, 1, 1, rng.uniform(.5, 1))); taper_stroke(cc, pts[mid:], w0, .3, (1, 1, 1, rng.uniform(.5, 1)))
    cv.add(s, (1, .22, 0), .7, 3); cv.add(s, (1, .45, .05), .4, .8); cv.add(s2, (1, .65, .15), .45, 1); cv.add(s2, (.9, .2, 0), .45, 5)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    cv.add_arr(np.exp(-(((X - ox - 20) / 40) ** 2 + ((Y - oy) / 26) ** 2))[..., None] * np.array([1.0, .6, .25], np.float32))
    s, c = cv.layer()
    for k in range(60):   # 앞으로 튀는 불티
        an = rng.normal(0, .35); r0 = rng.uniform(60, W - 20); x0, y0 = ox + np.cos(an) * r0, oy + np.sin(an) * r0; L = rng.uniform(4, 12)
        taper_stroke(c, np.linspace([x0, y0], [x0 + np.cos(an) * L, y0 + np.sin(an) * L], 4), 2, .2, (1, 1, 1, 1))
    cv.add(s, (1, .7, .3), 1.2)
    cv.acc *= (ss(W, W - 30, X) * ss(0, 8, X))[..., None]
    cv.save_add(OUT + '/bgcone%d.png' % seed)

def crack():
    rng = np.random.default_rng(4); W, H = 400, 80; cv = Canvas(W, H); cy = H / 2
    ds, dc = cv.layer(); gs, gc = cv.layer()
    main = jag((0, cy), (W, cy), .05, 6, rng)
    for P, w in [(main, 6)] + [(jag(main[i], main[i] + np.array([rng.uniform(20, 60), rng.uniform(-25, 25)]), .2, 4, rng), 2.5) for i in rng.integers(5, len(main) - 5, 12)]:
        taper_stroke(dc, P, w + 4, 1, (.05, .02, .01, .95)); taper_stroke(gc, P, w * .6, .5, (1, 1, 1, 1))
    rgb, a = cv.arr(ds); grgb, ga = cv.arr(gs); ga = ga * (.6 + .4 * fbm(ga.shape, 8, rng, 3))
    glow = cv2.GaussianBlur(ga, (0, 0), 4)
    out = rgb + (ga[..., None] * np.array([1, .75, .3], np.float32) + glow[..., None] * np.array([1, .35, .05], np.float32) * 1.2)
    A = np.clip(a + glow * .8, 0, 1)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2; f = ss(0, 30, X) * ss(W, W - 30, X); A = A * f; out = out * f[..., None]
    save_rgba(OUT + '/bgcrack.png', out, A, (W, H))

card(); burst()
for sd in range(3): band(sd)
for sd in range(2): block(sd)
for sd in range(2): cone(sd)
print('ok')
