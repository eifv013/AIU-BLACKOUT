"""페일 소나타 그림(2026-12-12, 참고 그림 기준으로 다시).
참고 A — 아트스테이션 'Stylized Energy Beam | UE4 VFX'(Paul Kherbache): 빛 줄기가 매끈한 관이 아니라 '끊어진 뜨거운 빛 덩이 + 그 사이를 감싼 각진 검은 조각'으로 이어짐,
  쏘는 자리에서 검은 조각이 부채꼴로 찢겨 튀고 보랏빛이 번짐, 바닥에 보랏빛이 비침.
참고 B — 'Cosmic Purple Energy Beam Blast': 가는 흰빛 심 줄기, 끝에서 실 같은 빛 가닥이 휘몰아치며 터지는 덩어리.
우리 게임 기준(검은 몸통 + 색 빛, 거친 결, 끝 날카롭게)에 맞춰 창백한 보랏빛으로.
psbeam_g / psbeam: 빛 줄기 한 칸(가로) — 끊어진 빛 덩이 심(더하기) / 둘레의 각진 검은 조각(덮어 그림).
psbul_g / psbul: 진혼탄(오른쪽이 앞, 짧은 빛 줄기 + 뒤로 흩어지는 검은 조각). psflk0~3: 튀는 검은 조각 한 장(보랏빛 가장자리).
psfil: 실 같은 빛 가닥이 휘몰아치며 터지는 덩어리(더하기, 오른쪽으로 퍼짐)."""
import sys, numpy as np, cairocffi as cairo, cv2
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, taper_stroke, poly, fbm
from PIL import Image
OUT = sys.argv[1]
INK = np.array([.03, .02, .06], np.float32); RIM = np.array([.68, .55, 1.0], np.float32); HOT = np.array([1.5, 1.4, 1.75], np.float32); VIO = np.array([.55, .35, 1.0], np.float32)

def save_rgba(path, rgb, a, size):
    col = rgb / np.maximum(a[..., None], 1e-3)
    Image.fromarray(np.dstack([np.clip(col, 0, 1) * 255, np.clip(a, 0, 1) * 255]).astype(np.uint8), 'RGBA').resize(size, Image.LANCZOS).save(path)

def flake(c, x, y, L, w, ang, rng):
    """각진 검은 조각: 길쭉하고 한쪽이 휘며 끝이 뾰족(찢긴 종이처럼)"""
    k = rng.integers(5, 8); pts = []
    for i in range(k):
        t = i / (k - 1); s = (t - .5) * 2 * L; hw = w * (1 - abs(t - .5) * 2) ** .7 * rng.uniform(.5, 1.3)
        pts.append((s, -hw + rng.normal(0, w * .2)))
    for i in range(k - 1, -1, -1):
        t = i / (k - 1); s = (t - .5) * 2 * L; hw = w * (1 - abs(t - .5) * 2) ** .7 * rng.uniform(.3, 1.0)
        pts.append((s, hw * .6 + rng.normal(0, w * .2)))
    ca, sa = np.cos(ang), np.sin(ang)
    P = [(x + px * ca - py * sa, y + px * sa + py * ca) for px, py in pts]
    poly(c, P); c.close_path(); c.set_source_rgba(1, 1, 1, 1); c.fill()

def rim_of(a, r=4):
    return np.clip(a * (1 - cv2.GaussianBlur(a, (0, 0), r)) * 1.6, 0, 1)

def beam(rng):
    W, H = 512, 128; cy = H / 2; cv = Canvas(W, H)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    s, c = cv.layer(); x = -10
    while x < W:   # 빛 덩이 심: 길이 제각각인 뜨거운 빛 덩이가 끊어지며 이어짐
        L = rng.uniform(30, 90); g = rng.uniform(4, 22); wd = rng.uniform(7, 14); yy = cy + rng.normal(0, 2.5)
        taper_stroke(c, np.linspace([x + L * .5, yy], [x, yy], 6), wd, 1, (1, 1, 1, 1)); taper_stroke(c, np.linspace([x + L * .5, yy], [x + L, yy], 6), wd, 1, (1, 1, 1, 1))
        x += L + g
    cv.add(s, HOT, 1.0, 1.2); cv.add(s, VIO, .9, 6)
    s, c = cv.layer(); c.set_line_width(2); c.set_source_rgba(1, 1, 1, .8); c.move_to(0, cy); c.line_to(W, cy); c.stroke(); cv.add(s, HOT, .6, .6)
    cv.add_arr(np.exp(-((Y - cy) / 20) ** 2)[..., None] * VIO * .35)
    fade = np.clip(X / 24, 0, 1) * np.clip((W - X) / 24, 0, 1); cv.acc *= fade[..., None]
    cv.save_add(OUT + '/psbeam_g.png')
    ds, dc = cv.layer()
    for k in range(70):   # 검은 조각: 줄기를 감싸며 위아래로 들쭉날쭉(일부는 심을 가림)
        x0 = rng.uniform(-10, W + 10); off = rng.normal(0, 10); L = rng.uniform(8, 26); w = rng.uniform(3, 8); ang = rng.normal(0, .35)
        flake(dc, x0, cy + off, L, w, ang, rng)
    rgb, a = cv.arr(ds); a = a * fade
    out = INK[None, None] * a[..., None] + rim_of(a)[..., None] * RIM * a[..., None] * .9
    save_rgba(OUT + '/psbeam.png', out, a, (W, H))

def bullet(rng):
    W, H = 320, 90; cy = H / 2; cv = Canvas(W, H)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    s, c = cv.layer(); x = W * .2
    while x < W - 20:
        L = rng.uniform(20, 50) * (1 + (x / W)); wd = 6 + 8 * (x / W)
        taper_stroke(c, np.linspace([x + L * .5, cy], [x, cy], 5), wd, 1, (1, 1, 1, 1)); taper_stroke(c, np.linspace([x + L * .5, cy], [x + L, cy], 5), wd, 1, (1, 1, 1, 1)); x += L + rng.uniform(3, 12)
    cv.add(s, HOT, 1.0, 1.2); cv.add(s, VIO, .9, 6)
    head = np.exp(-((X - (W - 34)) / 30) ** 2 - ((Y - cy) / 10) ** 2); cv.add_arr(head[..., None] * HOT * 1.2)
    cv.acc *= (np.clip((X - W * .1) / (W * .3), 0, 1) * np.clip((W - X) / 10, 0, 1))[..., None]
    cv.save_add(OUT + '/psbul_g.png')
    ds, dc = cv.layer()
    for k in range(40):   # 뒤로 갈수록 흩어지며 커지는 검은 조각
        t = rng.random() ** .7; x0 = W * (.85 - t * .85); off = rng.normal(0, 4 + 16 * t); L = rng.uniform(6, 18) * (1 + t); w = rng.uniform(2, 6) * (1 + t * .6)
        flake(dc, x0, cy + off, L, w, rng.normal(0, .3 + t * .5), rng)
    rgb, a = cv.arr(ds); a = a * np.clip((W - 10 - X) / 30, 0, 1)
    out = INK[None, None] * a[..., None] + rim_of(a)[..., None] * RIM * a[..., None] * .9
    save_rgba(OUT + '/psbul.png', out, a, (W, H))

def flakes(rng):
    for n in range(4):
        S = 96; cv = Canvas(S, S); ds, dc = cv.layer()
        flake(dc, S / 2, S / 2, S * .38, S * rng.uniform(.1, .17), rng.uniform(-.4, .4), rng)
        rgb, a = cv.arr(ds); r = rim_of(a, 3)
        out = INK[None, None] * a[..., None] + r[..., None] * RIM * a[..., None] * 1.3
        save_rgba(OUT + '/psflk%d.png' % n, out, a, (S, S))

def filament(rng):
    W, H = 300, 300; cv = Canvas(W, H); cx, cy = W * .35, H / 2
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    s, c = cv.layer()
    for k in range(70):   # 실 같은 빛 가닥: 앞쪽으로 퍼지며 휘감김
        an = rng.normal(0, .9); L = rng.uniform(40, 150); t = np.linspace(0, 1, 30)
        curl = rng.uniform(-1, 1); r = L * t; th = an + curl * t ** 1.5 + np.cumsum(rng.normal(0, .12, 30))
        xs = cx + np.cos(th) * r; ys = cy + np.sin(th) * r * .9
        taper_stroke(c, np.stack([xs, ys], 1), rng.uniform(1, 2.6), .2, (1, 1, 1, rng.uniform(.3, .8)))
    rgb, al = cv.arr(s); al = al * np.clip((fbm(al.shape, 10, rng, 3) - .25) * 2.2, 0, 1)   # 가닥이 군데군데 끊기며 연기처럼
    cv.add_arr(al[..., None] * RIM, 1.0, 1.0); cv.add_arr(al[..., None] * VIO, .8, 4)
    fm = fbm((H * 2, W * 2), 16, rng, 4)
    cloud = np.exp(-(((X - cx - 40) / 90) ** 2 + ((Y - cy) / 80) ** 2)) * np.clip((fm - .3) * 2, 0, 1)
    cv.add_arr(cloud[..., None] * VIO * .7)
    cv.add_arr(np.exp(-(((X - cx) / 26) ** 2 + ((Y - cy) / 22) ** 2))[..., None] * HOT * 1.3)
    cv.acc *= np.clip((min(W, H) / 2 - np.hypot(X - W / 2, Y - H / 2)) / 30, 0, 1)[..., None]
    cv.save_add(OUT + '/psfil.png')

rng = np.random.default_rng(21)
beam(rng); bullet(rng); flakes(rng); filament(rng)
print('ok')
