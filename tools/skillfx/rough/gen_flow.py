"""이온 랜스 흐름 결(2026-12-23): 가로로 이어 붙는(타일) 금빛 줄기 결. 창 모양 안에서 뒤로 흘려 '흐르는 에너지'를 만든다."""
import sys, numpy as np, cv2
from PIL import Image
OUT = sys.argv[1]; rng = np.random.default_rng(7)
W, H = 512, 128
a = np.zeros((H, W), np.float32)
for k in range(150):
    y = rng.normal(H / 2, H * .2); x = rng.uniform(0, W); L = rng.uniform(40, 230); wd = rng.uniform(.8, 3.2); br = rng.uniform(.3, 1)
    for dx in (-W, 0, W):   # 타일
        xs = np.linspace(x + dx, x + dx + L, int(L / 3) + 2); wob = np.cumsum(rng.normal(0, .35, len(xs)))
        for i in range(len(xs) - 1):
            t = i / (len(xs) - 1); w = max(.6, wd * np.sin(np.pi * t) ** .7)
            cv2.line(a, (int(xs[i]), int(y + wob[i])), (int(xs[i + 1]), int(y + wob[i + 1])), float(br), max(1, int(round(w))), cv2.LINE_AA)
a = np.clip(cv2.GaussianBlur(a, (0, 0), .8) * 1.0 + cv2.GaussianBlur(a, (0, 0), 5) * .55, 0, 1)
env = np.exp(-((np.arange(H) - H / 2) / (H * .3)) ** 2)[:, None].astype(np.float32); a *= env
hot = np.clip((a - .55) * 2.2, 0, 1)[..., None]
rgb = np.array([1.0, .62, .16], np.float32) * (1 - hot) + np.array([1.0, .96, .82], np.float32) * hot
Image.fromarray(np.dstack([rgb * 255, a * 255]).astype(np.uint8), 'RGBA').save(OUT + '/iflow.png')
