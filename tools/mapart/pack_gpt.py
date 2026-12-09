# 생성한 시트(3x3 소품, 임무 그림, 바닥)를 잘라 지역별 한 장으로 묶는다. 화풍은 손대지 않는다.
import os, json, sys, numpy as np, cv2
from PIL import Image
W = '/home/claude/work'; G = W + '/gpt'; OUT = W + '/site'

# 지역별 9칸: (이름, 화면에서의 크기). 앞 6개 장식(84 이상은 큰 물체), 뒤 3개 부수는 물건
S = {
 0: [('barrier',60),('barricade',62),('floodlight',98),('sandbag',52),('elecbox',62),('patrolcar',112),('barrel',44),('crate',42),('biocontainer',44)],
 1: [('bollard',56),('anchor',70),('buoy',86),('net',60),('signalpost',80),('cargo',72),('crate',46),('basket',44),('barrel',46)],
 2: [('streetlamp',102),('car',110),('phonebooth',92),('hydrant',44),('busstop',104),('vending',70),('bin',44),('trashbag',44),('stand',56)],
 3: [('turnstile',72),('pillar',86),('switch',76),('lightstand',80),('bogie',72),('signpillar',88),('toolbox',42),('cabinet',46),('bag',46)],
 4: [('capsule',98),('turret',62),('blastdoor',90),('generator',76),('dronepad',70),('warnpost',82),('barrel',46),('crate',44),('tank',48)],
 5: [('bed',70),('ivstand',66),('wheelchair',56),('cart',60),('defib',50),('tent',104),('box',46),('tank',48),('bin',46)],
 6: [('tree',122),('rock',86),('stump',70),('roots',76),('tent',100),('mushroom',54),('log',50),('backpack',42),('crate',44)],
 7: [('mannequin',66),('cart',54),('showcase',76),('escalator',104),('planter',56),('kiosk',74),('box',46),('safe',46),('vending',60)],
 8: [('pipe',76),('sluice',92),('pump',72),('grate',86),('tyre',56),('warnlight',70),('barrel',48),('toolbox',42),('jerrycan',42)],
 9: [('spectank',98),('rack',86),('bench',76),('robotarm',80),('centrifuge',54),('glovebox',72),('box',46),('container',46),('crate',44)],
 10:[('statue',98),('column',80),('candelabra',80),('chandelier',70),('pew',72),('organ',100),('urn',44),('chest',46),('barrel',44)],
 11:[('crucible',98),('welder',64),('compressor',76),('mold',66),('hook',72),('firedrum',56),('barrel',46),('tank',48),('jerrycan',42)],
 12:[('bagcart',74),('stairtruck',106),('lights',60),('scanner',90),('seats',70),('engine',92),('bag',46),('crate',50),('fuelcart',60)],
 13:[('tombstone',78),('angel',98),('gate',92),('sarcophagus',78),('tree',112),('lamppost',86),('urn',44),('coffin',54),('lantern',46)],
 14:[('acunit',86),('duct',76),('dish',92),('watertank',106),('helilights',80),('neon',78),('tank',48),('toolbox',44),('reel',50)],
 15:[('rock',86),('ice',88),('pine',112),('snowmobile',74),('mast',94),('tent',96),('crate',46),('jerrycan',44),('barrel',46)],
 16:[('hatch',92),('suitrack',92),('console',80),('tankrack',80),('drone',60),('porthole',78),('tank',48),('crate',46),('container',48)],
 17:[('rock',112),('rock2',80),('rock3',50),('floating',70),('crystal',92),('lamp',84),('shard',46),('shard2',46),('shard3',46)],
 18:[('transformer',100),('pylon',98),('switchboard',84),('reel',66),('barrier',70),('generator',76),('barrel',46),('tank',48),('toolbox',44)],
 19:[('rock',106),('rock2',80),('debris',76),('meltwall',78),('steel',88),('apc',114),('shard',46),('crate',44),('ammo',44)],
}

def cells(path, n):
    """시트를 n x n 칸으로 나누고 칸마다 물체 덩어리(투명 아닌 부분)를 모아 잘라낸다."""
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    H, Wd = im.shape[:2]; al = im[:, :, 3]
    def cuts(prof, L):
        r = [0]
        for i in range(1, n):
            c = int(L * i / n); w = range(c - 70, c + 71); r.append(min(w, key=lambda j: (prof[j], abs(j - c))))
        return r + [L]
    cx, cy = cuts((al > .08).sum(0), Wd), cuts((al > .08).sum(1), H)
    masks = []
    for r in range(n):
        for c in range(n):
            m = np.zeros((H, Wd), bool); m[cy[r]:cy[r + 1], cx[c]:cx[c + 1]] = al[cy[r]:cy[r + 1], cx[c]:cx[c + 1]] > .03
            num, lab, st, cen = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
            keep = np.zeros_like(m)
            for i in range(1, num):
                if st[i, 4] >= 12: keep |= lab == i
            masks.append(keep)
    out = []
    for c in range(n * n):
        m = masks[c]
        if not m.any(): out.append(None); continue
        ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        crop = im[y0:y1, x0:x1].copy(); crop[:, :, 3] *= m[y0:y1, x0:x1]
        out.append(crop)
    return out

def sprite(crop, size, anchor='foot'):
    """size = 화면에서 물체의 긴 변 길이. 그림은 2배 크기로 저장."""
    al = crop[:, :, 3]; solid = al > .6
    ys, xs = np.where(solid if solid.any() else al > .05)
    bh, bw = ys.max() - ys.min() + 1, xs.max() - xs.min() + 1
    k = size * 2 / max(bh, bw)
    h, w = crop.shape[:2]; nw, nh = max(1, round(w * k)), max(1, round(h * k))
    pm = crop.copy(); pm[:, :, :3] *= pm[:, :, 3:4]           # 가장자리 번짐 방지(미리 곱하기)
    r = cv2.resize(pm, (nw, nh), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_LANCZOS4)
    a = np.clip(r[:, :, 3:4], 1e-4, 1); r[:, :, :3] = np.clip(r[:, :, :3] / a, 0, 1); r[:, :, 3] = np.clip(r[:, :, 3], 0, 1)
    im = Image.fromarray((r * 255 + .5).astype(np.uint8), 'RGBA')
    ax = (xs.min() + xs.max()) / 2 * k
    ay = (ys.max() - bh * .07) * k if anchor == 'foot' else (ys.min() + ys.max()) / 2 * k
    return im, dict(w=nw, h=nh, ax=round(ax, 1), ay=round(ay, 1), bw=round(bw * k, 1), bh=round(bh * k, 1))

def settle(crop, gcol):
    """장식이 바닥에 녹아들게: 조금 어둡게, 색을 조금 빼고, 바닥 색을 살짝 입히고, 발밑은 흐리게 사라지게."""
    c = crop.copy(); rgb = c[:, :, :3]
    gray = (rgb * [.2126, .7152, .0722]).sum(2, keepdims=True); rgb = gray + (rgb - gray) * .82
    tint = gcol / max(gcol.mean(), 1e-3); rgb = rgb * (.86 + .14 * tint) * .80
    al = c[:, :, 3]; ys = np.where((al > .6).any(1))[0]
    if len(ys):
        y0, y1 = ys.min(), ys.max(); h = y1 - y0 + 1; yy = np.arange(al.shape[0])[:, None]
        k = np.clip((y1 - yy) / (h * .09), 0, 1); al = al * (k * k * (3 - 2 * k))                 # 발밑 흐리게
        rgb = rgb * (1 - .30 * np.clip(1 - (y1 - yy) / (h * .35), 0, 1))[:, :, None]             # 아래쪽일수록 그늘
    c[:, :, :3] = np.clip(rgb, 0, 1); c[:, :, 3] = al; return c

def atlas(items, name, pad=2, maxw=1024):
    x = y = rowh = 0; pos = []; Wd = 0
    for im, meta in items:
        if x + im.width + pad > maxw: x = 0; y += rowh + pad; rowh = 0
        pos.append((x, y)); x += im.width + pad; rowh = max(rowh, im.height); Wd = max(Wd, x)
    A = Image.new('RGBA', (Wd, y + rowh), (0, 0, 0, 0)); metas = []
    for (im, meta), (px, py) in zip(items, pos): A.paste(im, (px, py)); m = dict(meta); m.update(x=px, y=py); metas.append(m)
    A.save(f'{OUT}/{name}.webp', quality=90, method=4); return metas

def rehue(crop, lo, hi, to, smin=.45, vmin=.35):
    """빛나는 부분의 색만 바꾼다(lo~hi 도 → to 도)."""
    rgb = (crop[:, :, :3] * 255).astype(np.uint8); hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    h = hsv[:, :, 0] * 360 / 255; s = hsv[:, :, 1] / 255; v = hsv[:, :, 2] / 255
    w = ((h >= lo) & (h <= hi)).astype(np.float32) * np.clip((s - smin) / .15, 0, 1) * np.clip((v - vmin) / .15, 0, 1)
    w = cv2.GaussianBlur(w, (0, 0), 1.2)
    h2 = hsv.copy(); h2[:, :, 0] = to * 255 / 360
    out = cv2.cvtColor(h2.astype(np.uint8), cv2.COLOR_HSV2RGB_FULL).astype(np.float32) / 255
    c = crop.copy(); c[:, :, :3] = crop[:, :, :3] * (1 - w[:, :, None]) + out * w[:, :, None]; return c

def crop_solid(c):
    al = c[:, :, 3]; ys, xs = np.where(al > .25)
    return float((al[ys.min():ys.max() + 1, xs.min():xs.max() + 1] > .8).mean())

def extras(si):
    """xNN 시트(4x4): 위 8칸 = 바닥에 깔리는 납작한 흔적, 아래 8칸 = 작은 잔해. 바닥 색에 맞춰 가라앉힌다."""
    f = f'{G}/x{si:02d}.webp'
    if not os.path.exists(f): return None
    gcol = np.asarray(Image.open(f'{G}/g{si:02d}.webp').convert('RGB').resize((8, 8))).reshape(-1, 3).mean(0) / 255
    tint = gcol / max(gcol.mean(), 1e-3); cs = cells(f, 4); items = []
    for k, c in enumerate(cs):
        if c is None: continue
        flat = k < 8; rgb = c[:, :, :3]; gray = (rgb * [.2126, .7152, .0722]).sum(2, keepdims=True)
        rgb = (gray + (rgb - gray) * (.6 if flat else .8)) * (.8 + .2 * tint) * (.62 if flat else .78)
        c = c.copy(); c[:, :, :3] = np.clip(rgb, 0, 1)
        if flat: c[:, :, 3] = c[:, :, 3] * .9
        al = c[:, :, 3] > .25; ys, xs = np.where(al); px = max(ys.max() - ys.min(), xs.max() - xs.min()) + 1
        hard = bool(flat and (crop_solid(c) > .62))        # 맨홀, 배수구처럼 또렷한 바닥 시설은 작게, 드물게
        im, m = sprite(c, px * ((.27 if hard else .40) if flat else .21), 'mid' if flat else 'foot'); m.update(kind='f' if flat else 's', hard=int(hard)); items.append((im, m))
    return atlas(items, f'x{si:02d}', maxw=760)

# ---------- 바닥 ----------
TARGET = {15: .20}
CALM = dict(detail=.55, sat=.6, lum=.13, cap=.42)
CROP = {1: (0.10, 0, 0, 0)}   # 폐쇄 항만: 위쪽 바다 띠는 잘라낸다 (위, 아래, 왼, 오)
def seamless(t, f=.14):
    """가장자리가 이어지게: 반 칸 민 그림을 가장자리 쪽에서만 섞는다."""
    h, w = t.shape[:2]; sh = np.roll(np.roll(t, h // 2, 0), w // 2, 1)
    y = np.minimum(np.arange(h), h - 1 - np.arange(h)) / (h * f); x = np.minimum(np.arange(w), w - 1 - np.arange(w)) / (w * f)
    m = np.clip(np.minimum(y[:, None], x[None, :]), 0, 1); m = m * m * (3 - 2 * m)
    # 섞이는 경계가 곧은 줄로 보이지 않게 얼룩 모양으로 흔든다
    rng = np.random.default_rng(7); n = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), h * .03); n = (n - n.min()) / (n.max() - n.min() + 1e-6)
    m = np.clip((m - .5) * 2.2 + .5 + (n - .5) * .9 * (1 - np.abs(m * 2 - 1)), 0, 1)[:, :, None]
    return t * m + sh * (1 - m)

def ground(si, out_px=1040):
    """지역 바닥 한 장(1254px)을 이어 붙는 타일로 다듬는다. 화면에서는 한 칸이 520."""
    t = np.asarray(Image.open(f'{G}/g{si:02d}.webp').convert('RGB')).astype(np.float32) / 255
    e = (np.abs(t[0] - t[-1]).mean() + np.abs(t[:, 0] - t[:, -1]).mean()) / 2
    n = (np.abs(t[1:] - t[:-1]).mean() + np.abs(t[:, 1:] - t[:, :-1]).mean()) / 2
    t = cv2.resize(t, (out_px, out_px), interpolation=cv2.INTER_AREA)
    if e / n > 1.5: t = seamless(t, f=.10)            # 가장자리가 어긋나는 장만 가장자리를 섞는다
    # 캐릭터와 몬스터가 묻히지 않게 바닥을 가라앉힌다: 잔무늬 대비를 줄이고, 색을 빼고, 어둡게
    low = cv2.GaussianBlur(np.pad(t, ((96, 96), (96, 96), (0, 0)), mode='wrap'), (0, 0), 28)[96:-96, 96:-96]; t = low + (t - low) * CALM['detail']
    gray = (t * [.2126, .7152, .0722]).sum(2, keepdims=True); t = gray + (t - gray) * CALM['sat']
    L = (t * [.2126, .7152, .0722]).sum(2); tg = TARGET.get(si, CALM['lum']); t = t * (tg / max(L.mean(), 1e-3))
    cap = CALM['cap'] * (1.6 if si in TARGET else 1); m = t.max(2, keepdims=True); t = np.where(m > cap * .6, t * ((cap * .6 + (m - cap * .6) / (1 + (m - cap * .6) / (cap * .4))) / np.maximum(m, 1e-4)), t)   # 밝은 빛 반사는 부드럽게 눌러 상한을 둔다
    t = np.clip(t, 0, 1)
    os.makedirs(OUT + '/g', exist_ok=True)
    Image.fromarray((t * 255 + .5).astype(np.uint8)).save(f'{OUT}/g/s{si:02d}.webp', quality=88, method=4)
    return round(float((t * [.2126, .7152, .0722]).sum(2).mean()), 3)

def road(si, out_px=1040):
    """지역 길 바닥 한 장(b)을 이어 붙는 타일로 다듬는다. 바닥(g)보다 조금 밝고 고르게 해서 길로 읽히게 한다."""
    t = np.asarray(Image.open(f'{G}/b{si:02d}.webp').convert('RGB')).astype(np.float32) / 255
    t = cv2.resize(t, (out_px, out_px), interpolation=cv2.INTER_CUBIC)
    e = (np.abs(t[0] - t[-1]).mean() + np.abs(t[:, 0] - t[:, -1]).mean()) / 2
    n = (np.abs(t[1:] - t[:-1]).mean() + np.abs(t[:, 1:] - t[:, :-1]).mean()) / 2
    if e / n > 1.5: t = seamless(t, f=.10)
    low = cv2.GaussianBlur(np.pad(t, ((96, 96), (96, 96), (0, 0)), mode='wrap'), (0, 0), 28)[96:-96, 96:-96]
    sm = cv2.resize(t, (out_px // 8, out_px // 8), interpolation=cv2.INTER_AREA); big = cv2.resize(cv2.GaussianBlur(np.pad(sm, ((40, 40), (40, 40), (0, 0)), mode='wrap'), (0, 0), 15)[40:-40, 40:-40], (out_px, out_px), interpolation=cv2.INTER_CUBIC)
    t = big.mean((0, 1)) + (low - big) * .55 + (t - low) * .85      # 큰 얼룩은 줄이고 잔무늬는 살린다
    g = np.asarray(Image.open(f'{OUT}/g/s{si:02d}.webp').convert('RGB')).astype(np.float32) / 255
    gm = g.mean((0, 1)); gl = float((gm * [.2126, .7152, .0722]).sum())
    gray = (t * [.2126, .7152, .0722]).sum(2, keepdims=True); t = gray + (t - gray) * .7
    t = t * (1 + (gm / max(gl, 1e-3) - 1) * .45)          # 바닥과 같은 색 기운을 입혀 한 장소로 보이게
    L = float((t * [.2126, .7152, .0722]).sum(2).mean()); t = np.clip(t * (gl * 1.5 / max(L, 1e-3)), 0, .7)
    os.makedirs(OUT + '/b', exist_ok=True)
    Image.fromarray((t * 255 + .5).astype(np.uint8)).save(f'{OUT}/b/s{si:02d}.webp', quality=86, method=4)
    return round(gl, 3), round(float((t * [.2126, .7152, .0722]).sum(2).mean()), 3)

if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'road':
    for si in ([int(x) for x in sys.argv[2:]] or range(20)):
        if os.path.exists(f'{G}/b{si:02d}.webp'): print(si, road(si), flush=True)
    sys.exit()

if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'extra':
    d = json.load(open(f'{OUT}/atlas.json')); d['extra'] = {}
    for si in range(20):
        e = extras(si)
        if e: d['extra'][si] = e
    json.dump(d, open(f'{OUT}/atlas.json', 'w'), ensure_ascii=False); print('extra', sorted(d['extra'])); sys.exit()
if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'ground':
    print({si: ground(si) for si in range(20)}); sys.exit()
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    data = {'props': {}, 'mission': []}
    for si, lst in S.items():
        cs = cells(f'{G}/p{si:02d}.webp', 3); items = []
        gcol = np.asarray(Image.open(f'{G}/g{si:02d}.webp').convert('RGB').resize((8, 8))).reshape(-1, 3).mean(0) / 255
        for k, (nm, size) in enumerate(lst):
            if cs[k] is None: print('빈 칸', si, k); continue
            c = cs[k]
            if k < 6: c = settle(c, gcol)
            im, m = sprite(c, size * (.72 if k >= 6 else 1)); m.update(kind='b' if k >= 6 else ('L' if size >= 84 else 'd'), id=nm); items.append((im, m))
        data['props'][si] = atlas(items, f'p{si:02d}')
    m1 = cells(f'{G}/mission.webp', 3); m2 = cells(f'{G}/mission2.webp', 2); items = []
    def add(crop, size, id, anchor='foot'):
        im, m = sprite(crop, size, anchor); m.update(id=id); items.append((im, m))
    add(m1[0], 74, 'projector_purple'); add(m1[1], 74, 'projector_cyan'); add(m1[2], 64, 'siren_x')
    add(m1[3], 42, 'specimen_purple'); add(m1[4], 42, 'specimen_green'); add(m1[5], 42, 'specimen_crimson')
    add(m1[7], 38, 'beacon_cyan')
    add(m2[2], 104, 'relay_cyan'); add(rehue(m2[2], 140, 200, 34), 104, 'relay_amber')
    add(m2[3], 124, 'pad_amber', 'mid'); add(rehue(m2[3], 14, 52, 178, smin=.5, vmin=.62), 124, 'pad_cyan', 'mid')
    add(m2[0], 116, 'rift_open', 'mid'); add(m2[1], 108, 'rift_sealed', 'mid')
    data['mission'] = atlas(items, 'mission')
    lum = {si: ground(si) for si in range(20)}
    json.dump(data, open(f'{OUT}/atlas.json', 'w'), ensure_ascii=False)
    print('소품', sum(len(v) for v in data['props'].values()), '임무', len(data['mission']), '바닥 밝기', lum)
