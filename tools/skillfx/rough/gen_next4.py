"""다음 융합 3종 그림(2026-12-12).
폴트 라인(퀘이크 + 그라운드 쇼크): 참고 아트스테이션 'Titan Quest II 지진' — 땅에서 흙빛 쐐기 조각이 사방으로 비스듬히 솟구치고 가운데가 패임, 먼지.
  qspike0-3: 흙빛 쐐기(아래 넓고 위로 날카롭게, 한쪽 면이 빛 받음, 거친 결), qzap0-2: 짧은 금빛 잔전기(그라운드 쇼크의 금빛 전류, 더하기).
스틸 헤일(슈래프널 + 헥사 레인): 강철 파편이 비처럼 쏟아짐. sshard0-3: 검은 강철 조각(날카로운 끝, 한쪽 날에 흰 빛 반사)."""
import sys, numpy as np, cairocffi as cairo, cv2
sys.path.insert(0, __import__('os').path.dirname(__file__))
from paint import Canvas, taper_stroke, jag, fbm
from PIL import Image
OUT = sys.argv[1]
def rgba(path, rgb, a, size):
    col = rgb / np.maximum(a[..., None], 1e-3)
    Image.fromarray(np.dstack([np.clip(col, 0, 1) * 255, np.clip(a, 0, 1) * 255]).astype(np.uint8), 'RGBA').resize(size, Image.LANCZOS).save(path)
def shard(name, W, H, seed, base, lit, tipw=.06, lean=0):
    rng = np.random.default_rng(seed); cv = Canvas(W, H)
    # 왼쪽 면(어두움), 오른쪽 면(빛 받음): 들쭉날쭉한 가장자리
    tip = (W * (.5 + lean), H * .03); bl = (W * rng.uniform(.08, .2), H * .97); br = (W * rng.uniform(.8, .92), H * .97); mid = (W * (.5 + lean * .4 + rng.uniform(-.05, .05)), H * .97)
    for side, pts, col in ((0, [tip, bl, mid], base), (1, [tip, mid, br], lit)):
        s, c = cv.layer(); L = jag(np.array(tip), np.array(bl if side == 0 else br), .06, 4, rng)
        P = list(L) + [mid]; c.move_to(*P[0]); [c.line_to(*p) for p in P[1:]]; c.close_path(); c.set_source_rgba(1, 1, 1, 1); c.fill()
        rgb, a = cv.arr(s)
        Y = np.mgrid[0:H * 2, 0:W * 2][0].astype(np.float32) / (H * 2)
        tex = fbm(a.shape, 5, rng, 3)
        shade = (.55 + .45 * (1 - Y))[..., None] * (.7 + .5 * tex[..., None]) * np.array(col, np.float32)
        if side == 0: acc_rgb, acc_a = shade * a[..., None], a
        else: acc_rgb = acc_rgb * (1 - a[..., None]) + shade * a[..., None]; acc_a = np.clip(acc_a + a, 0, 1)
    rgba(OUT + '/' + name + '.png', acc_rgb, acc_a, (W, H))
for i in range(4):
    shard('qspike%d' % i, 60, 150, 10 + i, (.17, .15, .14), (.48, .44, .40), lean=(i - 1.5) * .06)
for i in range(4):
    shard('sshard%d' % i, 40, 110, 30 + i, (.16, .17, .2), (.82, .85, .92), lean=(i - 1.5) * .05)
def zap(i):
    rng = np.random.default_rng(50 + i); S = 140; cv = Canvas(S, S); s, c = cv.layer()
    P = jag(np.array([10., S / 2 + rng.uniform(-20, 20)]), np.array([S - 10., S / 2 + rng.uniform(-20, 20)]), .25, 5, rng)
    taper_stroke(c, P, 2.2, .6, (1, 1, 1, 1))
    for k in rng.integers(4, len(P) - 4, 3):
        Q = jag(P[k], P[k] + rng.uniform(-30, 30, 2), .3, 3, rng); taper_stroke(c, Q, 1.4, .2, (1, 1, 1, .9))
    cv.add(s, (1, .95, .7), 1.1, .4); cv.add(s, (1, .78, .2), .9, 2.5); cv.add(s, (1, .6, .1), .5, 7)
    Y, X = np.mgrid[0:S * 2, 0:S * 2].astype(np.float32) / 2
    cv.acc *= (np.clip(X / 25, 0, 1) * np.clip((S - X) / 25, 0, 1))[..., None]
    cv.save_add(OUT + '/qzap%d.png' % i)
for i in range(3): zap(i)
print('ok')
