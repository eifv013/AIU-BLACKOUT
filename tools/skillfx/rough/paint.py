"""직접 그리는 이펙트 그림 공용 도구(2026-12-12). 참고 그림은 생김새만 보고, 그림은 전부 여기서 새로 그림(오려 쓰지 않음).
더하기 그림(빛)은 검은 바탕 RGB, 덮어 그리는 그림(검은 결 등)은 RGBA로 저장."""
import numpy as np, cairocffi as cairo, cv2
from PIL import Image

class Canvas:
    def __init__(s, W, H, ss=2):
        s.W, s.H, s.ss = W, H, ss
        s.acc = np.zeros((H * ss, W * ss, 3), np.float32)   # 더하기 빛
    def layer(s):
        surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, s.W * s.ss, s.H * s.ss)
        c = cairo.Context(surf); c.scale(s.ss, s.ss); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
        return surf, c
    @staticmethod
    def arr(surf):
        surf.flush(); h, w = surf.get_height(), surf.get_width()
        a = np.frombuffer(surf.get_data(), np.uint8).reshape(h, surf.get_stride() // 4, 4)[:, :w].astype(np.float32) / 255
        return a[..., [2, 1, 0]], a[..., 3]          # 미리 곱해진 RGB, 알파
    def add(s, surf, col=(1, 1, 1), gain=1.0, blur=0):
        rgb, al = s.arr(surf)
        img = al[..., None] * np.array(col, np.float32)[None, None] if col is not None else rgb
        if blur: img = cv2.GaussianBlur(img, (0, 0), blur * s.ss)
        s.acc += img * gain
    def add_arr(s, img, gain=1.0, blur=0):
        if blur: img = cv2.GaussianBlur(img, (0, 0), blur * s.ss)
        s.acc += img * gain
    def tone(s):  # 밝은 곳이 하얗게 타도록(빛 느낌) 부드럽게 눌러 줌
        x = s.acc; m = x.max(axis=2, keepdims=True)
        burn = np.clip(m - 1, 0, 2)                    # 넘친 빛은 흰색으로 번짐
        y = 1 - np.exp(-x * 1.15)
        y = y + (1 - y) * np.clip(burn * .5, 0, 1)
        return np.clip(y, 0, 1)
    def save_add(s, path, size=None):
        y = s.tone(); im = Image.fromarray((y * 255).astype(np.uint8)).resize((s.W, s.H), Image.LANCZOS)
        if size: im = im.resize(size, Image.LANCZOS)
        a = np.asarray(im); Image.fromarray(np.dstack([a, np.full(a.shape[:2], 255, np.uint8)]), 'RGBA').save(path)

def jag(p0, p1, rough, depth, rng):
    """번개처럼 꺾이는 선: 가운데 점을 옆으로 밀어 쪼개기"""
    pts = [np.array(p0, float), np.array(p1, float)]
    for d in range(depth):
        out = [pts[0]]
        for a, b in zip(pts[:-1], pts[1:]):
            m = (a + b) / 2; v = b - a; n = np.array([-v[1], v[0]]); L = np.hypot(*v) + 1e-6
            m = m + n / L * rng.normal(0, rough * L)
            out += [m, b]
        pts = out
    return np.array(pts)

def poly(c, pts):
    c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)

def taper_stroke(c, pts, w0, w1, rgba):
    """굵기가 점점 줄어드는 선(끝이 날카롭게 빠짐) — 짧은 조각을 굵기 바꿔 가며 그림"""
    n = len(pts)
    for i in range(n - 1):
        t = i / max(n - 2, 1); c.set_line_width(w0 + (w1 - w0) * t)
        c.set_source_rgba(*rgba[:3], rgba[3] * (1 - t * .3)); c.move_to(*pts[i]); c.line_to(*pts[i + 1]); c.stroke()

def vnoise(shape, cell, rng):
    h, w = shape; gh, gw = int(h / cell) + 2, int(w / cell) + 2
    g = rng.random((gh, gw)).astype(np.float32)
    return cv2.resize(g, (int(gw * cell), int(gh * cell)), interpolation=cv2.INTER_CUBIC)[:h, :w]

def fbm(shape, cell, rng, oct=4):
    s = 0; a = 1; t = 0
    for _ in range(oct): s = s + vnoise(shape, cell, rng) * a; t += a; a *= .5; cell = max(cell / 2, 1.5)
    return s / t
