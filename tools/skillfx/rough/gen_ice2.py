"""거친 얼음 그림 — 녹턴 2026-12-12 (사용자: 매끈한 파란 삼각형 얼음은 내 스타일 아님).
참고: 핀터레스트 'ice skill effect' — 칠한 얼음 결정 무더기(짙은 남색 몸통, 깨진 면마다 다른 밝기, 금 사이로 차가운 빛, 밑동은 하얀 서리 연기로 풀림), 얼어붙은 물보라.
우리 게임 기준: 스칼렛 크레센트처럼 검은 몸통 + 색 빛, 면에 거친 붓 결, 끝은 날카롭게 빠짐.
iceN(0~3): 바닥에서 솟는 얼음 결정(밑동 아래), 곁가지 결정 붙음. frostsp0~1: 밑에서 튀어 오르는 얼어붙은 물보라. frostg: 바닥 얼음판(금 간 빙판, 위에서 본 납작한 타원)."""
import numpy as np, sys
from PIL import Image, ImageFilter
OUT = sys.argv[1]
def ss(a, b, t):
    d = b - a; d = np.where(np.abs(d) < 1e-6, 1e-6, d); q = np.clip((t - a) / d, 0, 1); return q * q * (3 - 2 * q)
def vnoise(shape, cell, rng):
    h, w = shape; gh, gw = int(h / cell) + 2, int(w / cell) + 2
    g = rng.random((gh, gw)).astype(np.float32)
    return np.array(Image.fromarray((g * 255).astype(np.uint8)).resize((int(gw * cell), int(gh * cell)), Image.BICUBIC), np.float32)[:h, :w] / 255
def fbm(shape, cell, rng, oct=4):
    s = 0; a = 1; t = 0
    for _ in range(oct): s = s + vnoise(shape, cell, rng) * a; t += a; a *= .5; cell = max(cell / 2, 1.5)
    return s / t

DARK = np.array([10, 20, 38], np.float32); MID = np.array([46, 92, 132], np.float32)
LIT = np.array([120, 200, 238], np.float32); GLOW = np.array([190, 245, 255], np.float32)

def shard(H, W, cx, by, h, wl, wr, ang, rng, lite=1.0):
    """한 결정: (cx,by) 밑동, 높이 h, 왼/오른 반폭 wl/wr, 기울기 ang. RGB와 알파 반환."""
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    ca, sa = np.cos(ang), np.sin(ang)
    dx, dy = X - cx, by - Y
    s = dx * ca - dy * sa          # 옆(+오른쪽)
    t = dx * sa + dy * ca          # 위로 높이
    v = t / h
    nzv = fbm((H, W), 18, rng, 3)
    jag = 1 + .35 * (vnoise((H, W), 9, rng) - .5) + .2 * (nzv - .5)   # 들쭉날쭉한 옆선
    prof = np.clip(1 - v, 0, 1) ** .9 * jag
    half = np.where(s < 0, wl, wr) * prof
    inside = (v > -.02) & (v < 1) & (np.abs(s) < half)
    edge_d = (half - np.abs(s)) / np.maximum(half, 1e-3)               # 0=가장자리, 1=가운데
    # 깨진 면: 보로노이 칸마다 다른 밝기
    n = 16; px = cx + rng.uniform(-1, 1, n) * max(wl, wr) * .8; pt = rng.uniform(0, h * .95, n)
    PX = px * ca + 0; # 세포 중심을 결정 좌표로
    cs = rng.uniform(-1, 1, n) * np.array([wl if q < 0 else wr for q in rng.uniform(-1, 1, n)])
    d1 = np.full((H, W), 1e9, np.float32); d2 = d1.copy(); idx = np.zeros((H, W), int)
    for i in range(n):
        d = np.hypot(s - cs[i] * (1 - pt[i] / h), (t - pt[i]) * .6)
        m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); idx = np.where(m, i, idx); d1 = np.where(m, d, d1)
    fb = rng.uniform(.1, 1, n)[idx]; gdir = rng.uniform(0, 6.28, n)[idx]
    grad = (np.cos(gdir) * (s - cs[idx]) + np.sin(gdir) * (t - pt[idx])) / (max(wl, wr) * 1.4)   # 면 안에서도 기울어진 밝기(평면 느낌)
    side = np.where(s < 0, 1.0, .4)                                   # 왼쪽 면이 빛 받음
    inner = ss(.9, 0, v) * ss(0, .7, edge_d) * .5                    # 밑동 안쪽에서 비치는 빛
    b = np.clip(fb * .45 + side * .35 + grad * .3 + inner, 0, 1)
    streak = fbm((H, W), 5, rng, 3)                                    # 붓 결(거친 질감)
    b = b * (.7 + .5 * streak)
    crack = ss(2.2, 0, d2 - d1) * (edge_d > .1) * ss(.45, .7, fbm((H, W), 14, rng, 2))   # 면 사이 금(끊기고 가늘게)
    rim = ss(.18, 0, edge_d) * (.5 + .5 * (s < 0))                    # 가장자리 차가운 빛
    ridge = ss(.07, 0, np.abs(s) / np.maximum(half, 1e-3)) * .8        # 가운데 모서리
    col = DARK[None, None] * (1 - b[..., None]) + MID[None, None] * b[..., None]
    col = col + (LIT - col) * np.clip(b - .7, 0, 1)[..., None] * 1.6
    gl = np.clip(crack * .35 + rim * .8 + ridge * .55, 0, 1) * lite
    col = col + (GLOW - col) * gl[..., None]
    # 끝은 날카롭게 빠지고, 밑동은 서리처럼 풀림(구멍 숭숭)
    dis = fbm((H, W), 7, rng, 3)
    a = inside * (ss(1, .86, v) * .5 + .5) * np.clip((ss(0, .22, v) - (1 - ss(0, .22, v)) * (dis - .3)), 0, 1)
    a = a * (.86 + .14 * streak)
    a = np.where(v > .9, a * ss(1, .9, v) * (np.abs(s) < half * .7), a)
    return col, np.clip(a, 0, 1)

def over(c0, a0, c1, a1):
    ao = a1 + a0 * (1 - a1); co = (c1 * a1[..., None] + c0 * (a0 * (1 - a1))[..., None]) / np.maximum(ao, 1e-4)[..., None]
    return co, ao

def ice(n, seed):
    rng = np.random.default_rng(seed); H, W = 1024, 640
    c = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32)
    by = H - 40; cx = W / 2
    # 뒤쪽 곁가지(어둡게) → 주 결정 → 앞 곁가지
    subs = [(rng.uniform(-110, -60), rng.uniform(.4, .58), -rng.uniform(.22, .4)), (rng.uniform(60, 110), rng.uniform(.36, .52), rng.uniform(.2, .38))]
    if n % 2: subs.append((rng.uniform(-40, 40), rng.uniform(.25, .35), rng.uniform(-.2, .2)))
    for (ox, hs, an) in subs[:2]:
        cc, aa = shard(H, W, cx + ox, by, H * .9 * hs, rng.uniform(55, 80), rng.uniform(50, 75), an, rng, .7)
        c, a = over(c, a, cc * .8, aa)
    cc, aa = shard(H, W, cx, by, H * .93, rng.uniform(95, 130), rng.uniform(80, 115), rng.uniform(-.08, .08), rng, 1)
    c, a = over(c, a, cc, aa)
    for (ox, hs, an) in subs[2:]:
        cc, aa = shard(H, W, cx + ox, by, H * .9 * hs, 45, 40, an, rng, 1)
        c, a = over(c, a, cc, aa)
    # 밑동 하얀 서리 연기
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    fm = fbm((H, W), 22, rng, 4)
    mist = np.exp(-((X - cx) / 210) ** 2 - ((Y - by + 10) / 55) ** 2) * ss(.3, .8, fm)
    mist = np.array(Image.fromarray((np.clip(mist, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)), np.float32) / 255
    mc = np.array([205, 235, 248], np.float32)
    c, a = over(c, a, np.broadcast_to(mc, c.shape), np.clip(mist * .75, 0, 1)); a = a * ss(H, H - 30, Y)
    im = Image.fromarray(np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8), 'RGBA')
    im.resize((160, 256), Image.LANCZOS).save(OUT + '/ice%d.png' % n)

def frostsp(n, seed):
    """얼어붙은 물보라: 밑에서 위·옆으로 튀어 굳은 날카로운 얼음 물줄기 + 서리 가루"""
    rng = np.random.default_rng(seed); H, W = 512, 1024
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32); cx, by = W / 2, H - 20
    c = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32)
    fm = fbm((H, W), 10, rng, 4)
    for k in range(16):
        an = rng.normal(0, .75); L = rng.uniform(.45, 1) * H * (1 - abs(an) * .3); wd = rng.uniform(16, 34)
        ca, sa = np.cos(an), np.sin(an); dx, dy = X - cx - rng.uniform(-60, 60), by - Y
        s = dx * ca - dy * sa; t = dx * sa + dy * ca; v = t / L
        half = wd * np.clip(1 - v, 0, 1) ** 1.2 * (1 + .4 * (fm - .5))
        m = (v > 0) & (v < 1) & (np.abs(s) < half)
        aa = m * ss(1, .7, v) * ss(0, .1, v) * (.55 + .45 * fm)
        b = ss(.0, 1, 1 - np.abs(s) / np.maximum(half, 1e-3))
        cc = MID[None, None] + (GLOW - MID)[None, None] * np.clip(b * .9 + (fm - .4), 0, 1)[..., None]
        c, a = over(c, a, cc, aa.astype(np.float32))
    mist = np.exp(-((X - cx) / 330) ** 2 - ((Y - by) / 90) ** 2) * ss(.3, .7, fbm((H, W), 26, rng, 4))
    c, a = over(c, a, np.broadcast_to(np.array([215, 240, 250], np.float32), c.shape), np.clip(mist * .85, 0, 1)); a = a * ss(H, H - 25, Y)
    dots = (rng.random((H, W)) > .9985) * np.exp(-((X - cx) / 360) ** 2 - ((Y - by * .6) / 220) ** 2)
    dots = np.array(Image.fromarray((dots * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)), np.float32) / 255
    c, a = over(c, a, np.broadcast_to(GLOW, c.shape), dots * .9)
    Image.fromarray(np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8), 'RGBA').resize((384, 192), Image.LANCZOS).save(OUT + '/frostsp%d.png' % n)

def frostg(seed):
    """바닥 얼음판: 위에서 본 납작한 타원, 금 간 빙판 + 서리 가장자리"""
    rng = np.random.default_rng(seed); H, W = 512, 1024
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32); u = (X - W / 2) / (W / 2); w = (Y - H / 2) / (H / 2)
    r = np.hypot(u, w); fm = fbm((H, W), 14, rng, 5)
    edge = .78 + .2 * (fm - .5) * 2
    body = ss(edge, edge - .12, r)
    # 금: 가운데서 퍼지는 보로노이 금
    n = 70; pu = rng.uniform(-1, 1, n); pw = rng.uniform(-1, 1, n)
    d1 = np.full((H, W), 9.0, np.float32); d2 = d1.copy()
    for i in range(n):
        d = np.hypot(u - pu[i], (w - pw[i]) * .5); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); d1 = np.where(m, d, d1)
    crack = ss(.008, 0, d2 - d1) * (.4 + .6 * fm)
    rays = ss(.92, .99, np.cos(np.arctan2(w, u) * 9 + fm * 4)) * ss(.85, .1, r)
    b = .3 + .5 * fm + .25 * ss(.6, 0, r)
    col = DARK[None, None] * (1 - b[..., None]) + MID[None, None] * b[..., None]
    col = col + (GLOW - col) * np.clip(crack * .35 * ss(.5, .75, fm) + rays * .35, 0, 1)[..., None]
    frost = ss(.55, .8, fbm((H, W), 4, rng, 3)) * ss(.4, .95, r) * body
    col = col + (np.array([225, 245, 255], np.float32) - col) * (frost * .8)[..., None]
    a = body * (.72 + .28 * fm)
    Image.fromarray(np.dstack([np.clip(col, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8), 'RGBA').resize((512, 256), Image.LANCZOS).save(OUT + '/frostg.png')

for n in range(4): ice(n, 4100 + n * 7)
frostsp(0, 51); frostsp(1, 77)
frostg(91)
print('ok')
