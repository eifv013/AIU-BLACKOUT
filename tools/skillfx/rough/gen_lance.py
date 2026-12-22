"""이온 랜스 그림(2026-12-22). 참고(핀터레스트 'lightning spear vfx', 'electric lance thrust skill effect'):
 A 창 찌르기 — 흰빛 심의 긴 줄기 + 줄기를 휘감는 부드러운 소용돌이 띠, B 青风 빛줄기 — 쏘는 자리의 납작한 빛 원반 + 뒤로 찢겨 흐르는 불꽃 결 가장자리,
 C Arrow Rain — 땅에 박힌 빛 창 + 바닥을 기는 번개. 우리 게임 기준(검은 몸통 + 색 빛, 거친 붓 결, 끝 날카롭게)에 맞춰 금빛 이온으로 직접 그림.
ilance_g / ilance_k: 창(오른쪽이 창끝) 빛 / 검은 몸통.  ibeam_g / ibeam_k: 이어 붙이는 이온 줄기 한 칸.  iwrap: 줄기를 휘감는 소용돌이 띠.  iburst0~1: 삐죽한 방전 섬광."""
import sys, numpy as np, cairocffi as cairo, cv2
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, taper_stroke, poly, fbm, jag
from PIL import Image
OUT = sys.argv[1]
INK = np.array([.05, .03, .01], np.float32); RIM = np.array([1.0, .66, .2], np.float32)
HOT = np.array([1.7, 1.55, 1.2], np.float32); GOLD = np.array([1.0, .6, .12], np.float32); AMB = np.array([.95, .3, .04], np.float32)

def save_rgba(path, rgb, a, size):
    col = rgb / np.maximum(a[..., None], 1e-3)
    Image.fromarray(np.dstack([np.clip(col, 0, 1) * 255, np.clip(a, 0, 1) * 255]).astype(np.uint8), 'RGBA').resize(size, Image.LANCZOS).save(path)
def rim_of(a, r=4): return np.clip(a * (1 - cv2.GaussianBlur(a, (0, 0), r)) * 1.7, 0, 1)
def grain(cv, rng, lo=.55):   # 가로로 길게 늘인 붓 결
    h, w = cv.acc.shape[:2]; g = fbm((h, w // 8), 6, rng); g = cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
    g = np.clip((g - .25) * 2.2, 0, 1); cv.acc *= (lo + (1 - lo) * g)[..., None]

def head_pts(x0, x1, cy, hw, rng, barb=1):
    """창날: 뒤는 들쭉날쭉 찢기고 앞은 날카롭게 빠지는 잎 모양"""
    up = []; n = 9
    for i in range(n + 1):
        t = i / n; x = x0 + (x1 - x0) * t; w = hw * (np.sin(np.pi * min(1, t * 1.9) * .5) if t < .28 else (1 - (t - .28) / .72) ** 1.25)
        if 0 < i < n: w *= rng.uniform(.8, 1.15)
        up.append((x, w))
    P = [(x, cy - w) for x, w in up] + [(x, cy + w * rng.uniform(.75, 1.0)) for x, w in up[::-1]]
    return P

def lance(rng):
    W, H = 640, 160; cy = H / 2; cv = Canvas(W, H); tip = 618; hx = 430
    # 꼬리 결: 창대 둘레로 뒤로 흐르는 가는 빛 결(길이 제각각, 끝이 가늘게 빠짐)
    s, c = cv.layer()
    for k in range(46):
        x1 = rng.uniform(120, hx + 60); L = rng.uniform(50, 220); y = cy + rng.normal(0, 7 + (hx - x1) * .012); wd = rng.uniform(1.2, 4.5)
        pts = np.array([[x1 - L * t, y + rng.normal(0, .6) + (y - cy) * t * .5] for t in np.linspace(0, 1, 8)]); taper_stroke(c, pts, wd, .3, (1, 1, 1, rng.uniform(.35, .9)))
    cv.add(s, GOLD, .9, 1.0); cv.add(s, AMB, .7, 7)
    # 창날에서 뒤로 찢겨 나가는 불꽃 결(미늘처럼 벌어짐)
    s, c = cv.layer()
    for k in range(16):
        sx = rng.uniform(hx - 10, hx + 90); sg = 1 if k % 2 else -1; y0 = cy + sg * rng.uniform(4, 15); L = rng.uniform(60, 170)
        pts = np.array([[sx - L * t, y0 + sg * (t ** 1.6) * rng.uniform(10, 34)] for t in np.linspace(0, 1, 9)]); taper_stroke(c, pts, rng.uniform(3, 7), .4, (1, 1, 1, .9))
    cv.add(s, HOT, .55, 1.0); cv.add(s, GOLD, .9, 3); cv.add(s, AMB, .6, 10)
    # 창대 심 + 창날
    s, c = cv.layer(); taper_stroke(c, np.linspace([40, cy], [hx + 20, cy], 14)[::-1], 6.5, .8, (1, 1, 1, 1))
    P = head_pts(hx - 20, tip, cy, 17, rng); poly(c, P); c.close_path(); c.set_source_rgba(1, 1, 1, 1); c.fill()
    cv.add(s, HOT, 1.15, 1.0); cv.add(s, GOLD, 1.0, 5); cv.add(s, AMB, .55, 16)
    s, c = cv.layer(); P = head_pts(hx + 10, tip - 4, cy, 7, rng); poly(c, P); c.close_path(); c.set_source_rgba(1, 1, 1, 1); c.fill(); cv.add(s, HOT, 1.4, .8)
    grain(cv, rng, .5)
    # 감긴 잔전기: 창대를 타고 기는 가는 번개
    s, c = cv.layer(); c.set_source_rgba(1, 1, 1, 1)
    for k in range(0):
        x0 = rng.uniform(80, 380); L = rng.uniform(90, 200); pts = jag((x0, cy + rng.normal(0, 9)), (x0 + L, cy + rng.normal(0, 9)), .16, 5, rng); c.set_line_width(rng.uniform(1.0, 1.8)); poly(c, pts); c.stroke()
    cv.add(s, HOT, 1.0, .5); cv.add(s, GOLD, .8, 3)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2; cv.acc *= np.clip((X - 6) / 70, 0, 1)[..., None]
    cv.save_add(OUT + '/ilance_g.png')
    # 검은 몸통: 창날보다 조금 큰 찢긴 그림자 + 뒤로 흩어지는 조각
    ds, dc = cv.layer(); P = head_pts(hx - 60, tip - 14, cy, 26, rng); poly(dc, P); dc.close_path(); dc.set_source_rgba(1, 1, 1, 1); dc.fill()
    for k in range(40):
        x = rng.uniform(140, hx + 20); L = rng.uniform(14, 46); w = rng.uniform(2, 6); y = cy + rng.normal(0, 13); a = rng.normal(0, .18)
        pts = [(x - L, y - np.sin(a) * L), (x, y - w), (x + L * .6, y), (x, y + w * .6)]; poly(dc, pts); dc.close_path(); dc.fill()
    rgb, a = cv.arr(ds); a = a * np.clip((X - 100) / 120, 0, 1)
    save_rgba(OUT + '/ilance_k.png', INK[None, None] * a[..., None] + rim_of(a)[..., None] * RIM * a[..., None] * .8, a, (W, H))

def beam(rng):
    W, H = 512, 128; cy = H / 2; cv = Canvas(W, H); Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    s, c = cv.layer()
    for k in range(60):   # 뒤로 찢기는 결: 가운데는 굵고 바깥은 가늘게
        x1 = rng.uniform(-20, W + 80); L = rng.uniform(60, 240); off = rng.normal(0, 13); wd = max(1, 6.5 - abs(off) * .28) * rng.uniform(.6, 1.2)
        pts = np.array([[x1 - L * t, cy + off + np.sign(off) * (t ** 1.5) * rng.uniform(0, 9)] for t in np.linspace(0, 1, 9)]); taper_stroke(c, pts, wd, .3, (1, 1, 1, rng.uniform(.4, .95)))
    cv.add(s, GOLD, .9, 1.0); cv.add(s, AMB, .65, 9)
    s, c = cv.layer(); x = -10
    while x < W:   # 흰빛 심: 끊어지며 이어지는 뜨거운 덩이
        L = rng.uniform(50, 130); g = rng.uniform(2, 12); wd = rng.uniform(7, 11); yy = cy + rng.normal(0, 1.5)
        taper_stroke(c, np.linspace([x + L * .5, yy], [x, yy], 6), wd, 1.5, (1, 1, 1, 1)); taper_stroke(c, np.linspace([x + L * .5, yy], [x + L, yy], 6), wd, 1.5, (1, 1, 1, 1)); x += L + g
    cv.add(s, HOT, 1.1, 1.0); cv.add(s, GOLD, .9, 6)
    grain(cv, rng, .55)
    s, c = cv.layer(); c.set_source_rgba(1, 1, 1, 1)
    for k in range(0):
        x0 = rng.uniform(0, 380); L = rng.uniform(80, 180); pts = jag((x0, cy + rng.normal(0, 14)), (x0 + L, cy + rng.normal(0, 14)), .2, 5, rng); c.set_line_width(rng.uniform(1.0, 1.9)); poly(c, pts); c.stroke()
    cv.add(s, HOT, 1.0, .5); cv.add(s, GOLD, .8, 3)
    fade = np.clip(X / 30, 0, 1) * np.clip((W - X) / 30, 0, 1); cv.acc *= fade[..., None]; cv.save_add(OUT + '/ibeam_g.png')
    ds, dc = cv.layer(); dc.set_source_rgba(1, 1, 1, 1)
    for k in range(64):
        x = rng.uniform(-10, W + 10); L = rng.uniform(12, 40); w = rng.uniform(2, 7); sg = rng.choice([-1, 1]); y = cy + sg * rng.uniform(9, 26); a = sg * rng.uniform(.05, .4)
        pts = [(x - L, y + np.sin(a) * L), (x, y - w), (x + L * .7, y - np.sin(a) * L * .3), (x, y + w * .6)]; poly(dc, pts); dc.close_path(); dc.fill()
    rgb, a = cv.arr(ds); a = a * fade
    save_rgba(OUT + '/ibeam_k.png', INK[None, None] * a[..., None] + rim_of(a)[..., None] * RIM * a[..., None] * .8, a, (W, H))

def wrap(rng):
    S = 256; cv = Canvas(S, S); cx = cy = S / 2; s, c = cv.layer()
    for k in range(26):   # 휘감는 띠: 반 바퀴 남짓 도는 부드러운 결 여러 가닥(양끝이 가늘게)
        r = rng.uniform(84, 108); a0 = rng.uniform(-.5, .5) - np.pi * .5; sw = rng.uniform(2.2, 3.6); n = 22
        pts = np.array([[cx + np.cos(a0 + sw * t) * r * (1 - t * .1), cy + np.sin(a0 + sw * t) * r * (1 - t * .1)] for t in np.linspace(0, 1, n)])
        for i in range(n - 1):
            t = i / (n - 2); c.set_line_width(rng.uniform(1.5, 5) * np.sin(np.pi * t) ** .8 + .3); c.set_source_rgba(1, 1, 1, .7 * np.sin(np.pi * t)); c.move_to(*pts[i]); c.line_to(*pts[i + 1]); c.stroke()
    cv.add(s, HOT, .5, 1.2); cv.add(s, GOLD, .9, 4); cv.add(s, AMB, .5, 12)
    h, w = cv.acc.shape[:2]; g = fbm((h, w), 10, rng); cv.acc *= (.45 + .55 * np.clip((g - .25) * 2.4, 0, 1))[..., None]; cv.save_add(OUT + '/iwrap.png')

def burst(rng, name):
    S = 256; cv = Canvas(S, S); cx = cy = S / 2; s, c = cv.layer()
    for k in range(18):   # 삐죽한 방전: 길이 제각각의 날카로운 가시 + 꺾이는 잔전기
        a = rng.uniform(0, np.pi * 2); L = rng.uniform(40, 118) * (1.25 if k < 5 else 1); wd = rng.uniform(4, 10)
        pts = np.array([[cx + np.cos(a) * L * t, cy + np.sin(a) * L * t] for t in np.linspace(.05, 1, 8)]); taper_stroke(c, pts, wd, .3, (1, 1, 1, 1))
    cv.add(s, HOT, 1.0, 1.0); cv.add(s, GOLD, .9, 5)
    s, c = cv.layer(); c.set_source_rgba(1, 1, 1, 1)
    for k in range(3):
        a = rng.uniform(0, np.pi * 2); L = rng.uniform(70, 120); pts = jag((cx, cy), (cx + np.cos(a) * L, cy + np.sin(a) * L), .22, 5, rng); c.set_line_width(1.6); poly(c, pts); c.stroke()
    cv.add(s, HOT, .9, .5); cv.add(s, GOLD, .8, 3)
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2; r = np.hypot(X - cx, Y - cy); cv.add_arr(np.exp(-(r / 22) ** 2)[..., None] * HOT * 1.2); cv.add_arr(np.exp(-(r / 60) ** 2)[..., None] * AMB * .5)
    h, w = cv.acc.shape[:2]; g = fbm((h, w), 8, rng); cv.acc *= (.6 + .4 * np.clip((g - .2) * 2.2, 0, 1))[..., None]; cv.acc *= np.clip((124 - r) / 20, 0, 1)[..., None]; cv.save_add(OUT + '/' + name + '.png')

rng = np.random.default_rng(31); lance(rng); beam(rng); wrap(rng); burst(rng, 'iburst0'); burst(rng, 'iburst1'); print('ok')
