"""폴라 녹턴 얼음 — 3차(2026-12-12, 사용자: 녹턴 다시). 참고(핀터레스트 'ice skill effect'): 빛나는 얼음 결정 무더기 — 면이 셋으로 나뉜 각진 결정이
바닥 한 점에서 부채꼴로 솟고, 속에서 차가운 빛이 비치며 가장자리·모서리가 하늘빛으로 빛남, 밑동은 하얗게 타고 서리 안개.
icecl0~2: 결정 무더기 몸통(덮어 그림, 반투명 남색~하늘빛, 붓 결), icecl0~2g: 같은 무더기의 빛(더하기: 모서리 빛 + 속빛 + 밑동 섬광).
iceshard0~3: 부서져 튀는 얼음 조각(빛나는 각진 조각, 덮어 그림). frostbl: 서리 폭발(하얀·하늘빛 안개가 바깥으로 터지며 날카로운 서리 결, 더하기)."""
import sys, numpy as np, cairocffi as cairo, cv2
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, taper_stroke, poly, fbm
from PIL import Image
OUT = sys.argv[1]

def crystal_shape(bx, by, L, w, ang, rng):
    """한 결정: 밑동 (bx,by), 길이 L, 반폭 w, 기울기 ang. 바깥 꼭짓점과 면 셋(왼·가운데·오른)."""
    ca, sa = np.cos(ang), np.sin(ang)
    def P(s, t): return (bx + s * ca + t * sa, by + s * sa - t * ca)   # s 옆, t 위
    sh = L * rng.uniform(.62, .78); cw = w * rng.uniform(.28, .42); tipo = w * rng.uniform(-.15, .15)
    bl, br, sl, sr, tip = P(-w, 0), P(w, 0), P(-w * .92, sh), P(w * .92, sh), P(tipo, L)
    ml, mr = P(-cw, 0), P(cw, 0); ul, ur = P(-cw, sh * 1.02), P(cw, sh * 1.02)
    faces = [[bl, ml, ul, tip, sl], [ml, mr, ur, tip, ul], [mr, br, sr, tip, ur]]
    return [bl, br, sr, tip, sl], faces, [(ml, ul), (ul, tip), (mr, ur), (ur, tip)]

def cluster(n, seed, W=360, H=400):
    rng = np.random.default_rng(seed); bx, by = W / 2, H * .9
    specs = []
    m = 7 + n % 3
    for i in range(m):
        u = (i / (m - 1) - .5) * 2; ang = u * .85 + rng.normal(0, .08)
        L = H * (.78 - abs(u) * .4) * rng.uniform(.8, 1.05); w = L * rng.uniform(.13, .19)
        ox = u * W * .07 + rng.normal(0, 4); specs.append((abs(u), ox, L, w, ang))
    specs.sort(key=lambda z: -z[0])      # 바깥(작은) 것 먼저, 가운데 큰 것 나중(앞)
    body = cairo.ImageSurface(cairo.FORMAT_ARGB32, W * 2, H * 2); bc = cairo.Context(body); bc.scale(2, 2)
    gcv = Canvas(W, H)
    es, ec = gcv.layer()
    for (au, ox, L, w, ang) in specs:
        outline, faces, inner = crystal_shape(bx + ox, by, L, w, ang, rng)
        top_y = min(p[1] for p in outline)
        for fi, f in enumerate(faces):
            # 면마다 밝기: 왼쪽 면 밝고, 가운데 중간, 오른쪽 어둡게 + 위로 갈수록 밝아짐
            lv = [.95, .55, .15][fi] * rng.uniform(.85, 1.1)
            g = cairo.LinearGradient(0, by, 0, top_y)
            dk = np.array([.02, .07, .2]); md = np.array([.08, .38, .72]); lt = np.array([.6, .9, 1])
            c0 = dk + (md - dk) * lv * .7; c1 = md + (lt - md) * lv
            g.add_color_stop_rgba(0, *c0, .9); g.add_color_stop_rgba(.6, *(c0 * .55 + c1 * .45), .82); g.add_color_stop_rgba(1, *c1, .92)
            poly(bc, f); bc.close_path(); bc.set_source(g); bc.fill()
        # 모서리 빛(더하기 쪽): 바깥선 + 면 사이 금 + 왼쪽 가장자리 강하게
        ec.set_line_width(1.3); ec.set_source_rgba(1, 1, 1, .4 - au * .15); poly(ec, outline); ec.close_path(); ec.stroke()
        for a, b in inner: ec.set_line_width(.9); ec.set_source_rgba(1, 1, 1, .35); ec.move_to(*a); ec.line_to(*b); ec.stroke()
        ec.set_line_width(2.4); ec.set_source_rgba(1, 1, 1, .8); ec.move_to(*outline[0]); ec.line_to(*outline[4]); ec.line_to(*outline[3]); ec.stroke()
    # 몸통 붓 결: 알파와 밝기를 거친 결로 흔듦
    a = np.frombuffer(body.get_data(), np.uint8).reshape(H * 2, W * 2, 4).astype(np.float32) / 255
    rgb = a[..., [2, 1, 0]]; al = a[..., 3]
    st = fbm((H * 2, W * 2), 5, rng, 3); st2 = cv2.resize(rng.random((40, 8)).astype(np.float32), (W * 2, H * 2), interpolation=cv2.INTER_CUBIC)
    k = (.78 + .35 * st + .15 * st2)[..., None]
    rgb = rgb * k
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2
    fm = fbm((H * 2, W * 2), 20, rng, 4)
    mist = np.exp(-((X - bx) / (W * .26)) ** 2 - ((Y - by) / (H * .06)) ** 2) * np.clip((fm - .2) * 1.6, 0, 1)
    mist = cv2.GaussianBlur(mist, (0, 0), 10)
    mc = np.array([.82, .93, 1], np.float32)
    al2 = mist * .85 + al * (1 - mist * .85)
    rgb = (mc * mist[..., None] * .85 + rgb * (1 - mist[..., None] * .85))
    al2 = al2 * np.clip((H - Y) / 10, 0, 1)
    col = rgb / np.maximum(al2[..., None], 1e-3) * (al2 > 0)[..., None]
    Image.fromarray(np.dstack([np.clip(col, 0, 1) * 255, np.clip(al2, 0, 1) * 255]).astype(np.uint8), 'RGBA').resize((W // 2, H // 2), Image.LANCZOS).save(OUT + '/icecl%d.png' % n)
    # 빛 그림
    gcv.add(es, (.55, .92, 1), .9, .5); gcv.add(es, (.25, .65, 1), .8, 3); gcv.add(es, (.15, .45, 1), .55, 10)
    core = np.exp(-((X - bx) / (W * .1)) ** 2 - ((Y - by + H * .12) / (H * .22)) ** 2)
    gcv.add_arr(core[..., None] * np.array([.35, .7, 1], np.float32) * .8)
    flash = np.exp(-((X - bx) / (W * .09)) ** 2 - ((Y - by) / (H * .045)) ** 2)
    gcv.add_arr(flash[..., None] * np.array([1.5, 1.7, 1.8], np.float32))
    gcv.acc *= np.clip((H - Y) / 10, 0, 1)[..., None]
    gcv.W, gcv.H = W, H
    y = gcv.tone(); im = Image.fromarray((y * 255).astype(np.uint8)).resize((W // 2, H // 2), Image.LANCZOS); aa = np.asarray(im)
    Image.fromarray(np.dstack([aa, np.full(aa.shape[:2], 255, np.uint8)]), 'RGBA').save(OUT + '/icecl%dg.png' % n)

def shards():
    rng = np.random.default_rng(77)
    for n in range(4):
        S = 64; s = cairo.ImageSurface(cairo.FORMAT_ARGB32, S * 2, S * 2); c = cairo.Context(s); c.scale(2, 2)
        k = rng.integers(4, 6); pts = []
        for i in range(k):
            a = i / k * 6.283 + rng.uniform(-.3, .3); r = S * .45 * rng.uniform(.45, 1) * (1.6 if i == 0 else 1)
            pts.append((S / 2 + np.cos(a) * r * .55, S / 2 + np.sin(a) * r))
        g = cairo.LinearGradient(0, 0, S, S); g.add_color_stop_rgba(0, .85, .97, 1, .95); g.add_color_stop_rgba(.5, .35, .7, .95, .85); g.add_color_stop_rgba(1, .1, .28, .5, .9)
        poly(c, pts); c.close_path(); c.set_source(g); c.fill_preserve(); c.set_line_width(1.2); c.set_source_rgba(.9, 1, 1, .9); c.stroke()
        c.move_to(*pts[0]); c.line_to(S / 2, S / 2); c.line_to(*pts[2]); c.set_line_width(.8); c.set_source_rgba(1, 1, 1, .6); c.stroke()
        s.flush(); a = np.frombuffer(s.get_data(), np.uint8).reshape(S * 2, S * 2, 4).astype(np.float32) / 255
        al = a[..., 3]; col = a[..., [2, 1, 0]] / np.maximum(al[..., None], 1e-3)
        Image.fromarray(np.dstack([np.clip(col, 0, 1) * 255, al * 255]).astype(np.uint8), 'RGBA').resize((S, S), Image.LANCZOS).save(OUT + '/iceshard%d.png' % n)

def frostbl():
    rng = np.random.default_rng(31); W = H = 400; cv = Canvas(W, H)
    Y, X = np.mgrid[0:H * 2, 0:W * 2].astype(np.float32) / 2; cx, cy = W / 2, H / 2
    r = np.hypot(X - cx, Y - cy); th = np.arctan2(Y - cy, X - cx)
    fm = fbm((H * 2, W * 2), 18, rng, 5)
    ring = np.exp(-((r - 120 - 30 * (fm - .5)) / 55) ** 2) * np.clip((fm - .2) * 2, 0, 1)
    cv.add_arr(ring[..., None] * np.array([.55, .8, .95], np.float32) * .9)
    cv.add_arr(np.exp(-(r / 70) ** 2)[..., None] * np.array([.8, .95, 1.1], np.float32))
    s, c = cv.layer()
    for k in range(60):
        a = rng.uniform(0, 6.283); r0 = rng.uniform(20, 70); L = rng.uniform(60, 170)
        p = np.linspace([cx + np.cos(a) * r0, cy + np.sin(a) * r0], [cx + np.cos(a) * (r0 + L), cy + np.sin(a) * (r0 + L)], 6)
        taper_stroke(c, p, rng.uniform(2, 5), .2, (1, 1, 1, rng.uniform(.5, 1)))
    cv.add(s, (.75, .95, 1), 1.0, .5); cv.add(s, (.3, .7, 1), .7, 4)
    cv.acc *= np.clip((195 - r) / 40, 0, 1)[..., None]
    cv.save_add(OUT + '/frostbl.png')

for n in range(3): cluster(n, 300 + n * 11)
shards(); frostbl()
print('ok')
