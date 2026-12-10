#!/usr/bin/env python3
"""1구역(격리 구역) 차량 3종(순찰차, 승용차, 방역 밴)을 소품 묶음에 넣는다. 여러 번 돌려도 결과가 같다. (2026-12-10 사용자 지시)
반쪽만 있던 예전 순찰차를 지우고, 온전한 차량 3종을 만들어 차량 자리마다 무작위로 놓는다(종류 V).
원본: tools/mapart/vehicles_s00.webp (투명 배경, 차량 3대 한 줄). 바닥 색에 맞춰 가라앉히는 처리는 pack_gpt.py와 같다.
사용: python3 tools/mapart/add_vehicles.py   (그다음 apply_map_scenes.py)"""
import os, json, numpy as np, cv2
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))
SHEET = root + '/docs/test/map/p00.webp'; GROUND = root + '/docs/test/map/g/s00.webp'; DATA = here + '/mapx_data.json'
IDS = ['patrolcar', 'sedan', 'qvan']; SIZE = [116, 112, 118]
# 차량 자리(타일 안 0~1). 예전 순찰차 자리 2곳
SPOTS = [[0.17, 0.26], [0.8, 0.8]]

def sprite(crop, size):
    al = crop[:, :, 3]; solid = al > .6; ys, xs = np.where(solid)
    bh, bw = ys.max() - ys.min() + 1, xs.max() - xs.min() + 1; k = size * 2 / max(bh, bw)
    h, w = crop.shape[:2]; nw, nh = max(1, round(w * k)), max(1, round(h * k))
    pm = crop.copy(); pm[:, :, :3] *= pm[:, :, 3:4]
    r = cv2.resize(pm, (nw, nh), interpolation=cv2.INTER_AREA)
    a = np.clip(r[:, :, 3:4], 1e-4, 1); r[:, :, :3] = np.clip(r[:, :, :3] / a, 0, 1); r[:, :, 3] = np.clip(r[:, :, 3], 0, 1)
    im = Image.fromarray((r * 255 + .5).astype(np.uint8), 'RGBA')
    return im, dict(w=nw, h=nh, ax=round((xs.min() + xs.max()) / 2 * k, 1), ay=round((ys.max() - bh * .07) * k, 1), bw=round(bw * k, 1), bh=round(bh * k, 1))

def settle(crop, gcol):
    c = crop.copy(); rgb = c[:, :, :3]
    gray = (rgb * [.2126, .7152, .0722]).sum(2, keepdims=True); rgb = gray + (rgb - gray) * .82
    tint = gcol / max(gcol.mean(), 1e-3); rgb = rgb * (.86 + .14 * tint) * .80
    al = c[:, :, 3]; ys = np.where((al > .6).any(1))[0]; y0, y1 = ys.min(), ys.max(); h = y1 - y0 + 1; yy = np.arange(al.shape[0])[:, None]
    k = np.clip((y1 - yy) / (h * .09), 0, 1); al = al * (k * k * (3 - 2 * k))
    rgb = rgb * (1 - .30 * np.clip(1 - (y1 - yy) / (h * .35), 0, 1))[:, :, None]
    c[:, :, :3] = np.clip(rgb, 0, 1); c[:, :, 3] = al; return c

d = json.load(open(DATA, encoding='utf8')); P = d['props']['0']
if all(any(q['id'] == i and q.get('kind') == 'V' for q in P) for i in IDS) and Image.open(SHEET).height > 208:
    print('same'); raise SystemExit  # 이미 들어가 있으면 다시 굽지 않는다(다시 구우면 그림이 조금씩 닳는다)
src = np.asarray(Image.open(here + '/vehicles_s00.webp').convert('RGBA')).astype(np.float32) / 255
num, lab, st, cen = cv2.connectedComponentsWithStats((src[:, :, 3] > .05).astype(np.uint8), connectivity=8)
big = sorted(sorted(range(1, num), key=lambda i: -st[i, 4])[:3], key=lambda i: st[i, 0]); assert len(big) == 3
gcol = np.asarray(Image.open(GROUND).convert('RGB').resize((8, 8))).reshape(-1, 3).mean(0) / 255
items = []
for i, nm, size in zip(big, IDS, SIZE):
    x, y, w, h = st[i, :4]; crop = src[y:y + h, x:x + w].copy(); crop[:, :, 3] *= (lab[y:y + h, x:x + w] == i)
    im, m = sprite(settle(crop, gcol), size); m.update(kind='V', id=nm); items.append((im, m))
# 묶음: 원래 줄(높이 208)은 그대로 두고 예전 순찰차 칸만 비운 뒤, 아래 줄에 차량 3대를 놓는다
sheet = Image.open(SHEET).convert('RGBA'); base_h = 208
keep = [q for q in P if q['id'] not in IDS]
old = [q for q in P if q['id'] == 'patrolcar' and q['y'] < base_h]
top = sheet.crop((0, 0, sheet.width, base_h))
for q in old: top.paste((0, 0, 0, 0), (q['x'], q['y'], q['x'] + q['w'], q['y'] + q['h']))
if not old and sheet.height > base_h: pass  # 이미 비운 상태
roww = sum(im.width + 2 for im, _ in items); rowh = max(im.height for im, _ in items)
out = Image.new('RGBA', (max(sheet.width, roww), base_h + 2 + rowh), (0, 0, 0, 0)); out.paste(top, (0, 0)); x = 0
for im, m in items: out.paste(im, (x, base_h + 2)); m.update(x=x, y=base_h + 2); x += im.width + 2
out.save(SHEET, quality=90, method=4)
d['props']['0'] = keep + [m for _, m in items]
S = [a for a in d['scene']['0'] if not any(abs(a[1] - s[0]) < 1e-6 and abs(a[2] - s[1]) < 1e-6 for s in SPOTS)]
d['scene']['0'] = [['patrolcar', SPOTS[0][0], SPOTS[0][1]]] + S + [['sedan', SPOTS[1][0], SPOTS[1][1]]]
open(DATA, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
print('차량', [(m['id'], m['w'], m['h']) for _, m in items], '묶음', out.size, '자리', len(d['scene']['0']))
