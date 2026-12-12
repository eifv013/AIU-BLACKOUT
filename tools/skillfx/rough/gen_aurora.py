"""폴라 녹턴 4차(2026-12-12, 사용자: 얼음 병신같은 퀄리티 집어치워라) — 얼음 빼고 오로라 띠로.
참고: 핀터레스트 'aurora skill effect' — 'Aurora Breath' 기술표(반투명한 오로라 띠가 몸 둘레를 휘감는 Dancing Veil, 소용돌이 원반 Ethereal Curtain,
사방으로 오로라 결이 터지는 Celestial Bloom), 청록 비단 같은 오로라 결 그림, 별빛 머리를 단 오로라 줄기.
공통 생김새: 띠 한쪽 가장자리가 밝고 반대쪽으로 흐려지며, 띠를 가로지르는 가는 빛살(커튼 결)이 촘촘함, 색은 청록→초록→보라로 물듦, 끝은 날카롭게 흐려짐.
모두 더하기로 그림(검은 바탕). aurarc0~1: 휘감는 오로라 띠(반원보다 긴 호), aurvx: 소용돌이 원반, aurbl: 사방으로 터지는 오로라 결, aurst: 별빛 머리 오로라 줄기(오른쪽이 앞)."""
import sys, numpy as np, cv2
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, fbm
OUT = sys.argv[1]
TEAL = np.array([.15, .95, .8], np.float32); GREEN = np.array([.45, 1.0, .5], np.float32); VIO = np.array([.62, .38, 1.0], np.float32)
def grad3(t):
    t = np.clip(t, 0, 1)[..., None]
    return np.where(t < .5, TEAL + (GREEN - TEAL) * (t / .5), GREEN + (VIO - GREEN) * ((t - .5) / .5))
def ss(a, b, x):
    q = np.clip((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)
def curtain(u, rng, n=160):
    """띠를 가로지르는 가는 빛살: u(0~1, 띠 길이 방향)에 따라 촘촘한 밝기 결"""
    k = rng.random(n + 3).astype(np.float32); x = u * n
    i = np.clip(x.astype(int), 0, n); f = x - i
    v = k[i] * (1 - f) + k[i + 1] * f
    return .45 + .75 * v ** 2

def arc(name, seed, span=4.2):
    rng = np.random.default_rng(seed); S = 400; cv = Canvas(S, S)
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2; dx, dy = X - S / 2, Y - S / 2
    r = np.hypot(dx, dy); th = (np.arctan2(dy, dx) + np.pi) % (2 * np.pi)
    u = th / span                                           # 띠 길이 방향 0~1
    R0 = 120 + 30 * np.sin(u * 4 + seed) ; Wd = 46 * np.maximum(np.sin(np.clip(u, 0, 1) * np.pi), 0) ** .6 + 8
    v = (r - R0) / Wd                                       # 띠 두께 방향(0 바깥 밝은 가장자리 → 1 안쪽 흐림)
    inside = (u >= 0) & (u <= 1) & (v > -.4) & (v < 1.2)
    prof = ss(-.4, .15, v) * (1 - ss(.1, 1.2, v)) ** 1.6   # 가장자리도 부드럽게(선처럼 보이지 않게, 12-12)  # 바깥 가장자리 밝고 안쪽으로 흐려짐
    cur = curtain(u, rng)                                    # 커튼 결
    low = .6 + .6 * fbm((S * 2, S * 2), 40, rng, 3)
    ends = ss(0, .12, u) * ss(1, .8, u)                      # 끝은 날카롭게 흐려짐
    b = prof * cur * low * ends * inside
    col = grad3(u * .9 + .05 * v)
    cv.add_arr(b[..., None] * col * 1.2); cv.add_arr(b[..., None] * col * .8, 1, 6)
    edge = np.exp(-(v / .14) ** 2) * ends * inside * (.6 + .4 * cur)   # 바깥 가장자리 흰빛(옅고 넓게)
    cv.add_arr(edge[..., None] * np.array([.8, 1, .95], np.float32) * .25, 1, 2.5)
    cv.save_add(OUT + '/' + name + '.png')

def vortex(seed):
    rng = np.random.default_rng(seed); S = 400; cv = Canvas(S, S)
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2; dx, dy = X - S / 2, Y - S / 2
    r = np.hypot(dx, dy) / (S / 2); th = np.arctan2(dy, dx)
    for i in range(2):
        ph = th + i * 3.1416 - r * 4.6
        band = (0.5 + 0.5 * np.cos(ph)) ** 14
        u = ((ph % 6.283) / 6.283)
        cur = .7 + .3 * curtain(((th + 3.1416) / 6.283 + r * .3) % 1, rng, 120)
        b = band * cur * ss(.08, .3, r) * ss(1, .7, r)
        cv.add_arr(b[..., None] * grad3(r * .9 + .1 * i) * 1.1); cv.add_arr(b[..., None] * grad3(r) * .6, 1, 5)
    cv.add_arr((np.exp(-(r / .18) ** 2))[..., None] * np.array([.6, 1, .9], np.float32) * .9)
    cv.save_add(OUT + '/aurvx.png')

def bloom(seed):
    rng = np.random.default_rng(seed); S = 400; cv = Canvas(S, S)
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2; dx, dy = X - S / 2, Y - S / 2
    r = np.hypot(dx, dy) / (S / 2); th = np.arctan2(dy, dx)
    for k in range(34):   # 제각각 각도·굵기·길이로 휘며 뻗는 오로라 결(끝 날카롭게 흐림)
        a0 = rng.uniform(-np.pi, np.pi); w = rng.uniform(.025, .09); L = rng.uniform(.45, 1.0); bend = rng.uniform(-.6, .6)
        d = np.angle(np.exp(1j * (th - a0 - bend * r)))
        b = np.exp(-(d / w) ** 2) * ss(.04, .18, r) * ss(L, L * .4, r) * (.6 + .6 * fbm((S * 2, S * 2), 30, rng, 2)) * rng.uniform(.5, 1)
        cv.add_arr(b[..., None] * grad3(r / L * .9 + rng.uniform(0, .2)) * 1.1)
    cv.acc = cv.acc + cv2.GaussianBlur(cv.acc, (0, 0), 10) * .6
    cv.add_arr(np.exp(-(r / .14) ** 2)[..., None] * np.array([1.2, 1.5, 1.4], np.float32))
    cv.save_add(OUT + '/aurbl.png')

def streak(seed):
    rng = np.random.default_rng(seed); W, H = 360, 90; cv = Canvas(W, H)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    u = X / W; cy = H / 2 + 6 * np.sin(u * 7 + seed); wd = 4 + 26 * u ** 1.3
    v = (Y - cy) / wd
    b = np.exp(-v ** 2 * 1.4) * (.75 + .25 * curtain(u, rng, 70)) * ss(0, .5, u) * ss(.96, .86, u)
    cv.add_arr(b[..., None] * grad3(1 - u) * 1.2); cv.add_arr(b[..., None] * grad3(1 - u) * .7, 1, 4)
    hx = W * .84; star = np.exp(-(((X - hx) / 4) ** 2 + ((Y - H / 2) / 28) ** 2)) + np.exp(-(((X - hx) / 30) ** 2 + ((Y - H / 2) / 4) ** 2))
    cv.add_arr(star[..., None] * np.array([1.2, 1.4, 1.4], np.float32)); cv.add_arr(np.exp(-(((X - hx) / 18) ** 2 + ((Y - H / 2) / 18) ** 2))[..., None] * np.array([1, 1.3, 1.2], np.float32))
    cv.acc *= ss(W, W - 22, X)[..., None]
    cv.save_add(OUT + '/aurst.png')

arc('aurarc0', 3); arc('aurarc1', 8, 3.6); vortex(5); bloom(7); streak(9)
print('ok')
