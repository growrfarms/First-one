"""python texturas.py <carpeta asset de aframe-enviropacks> -> ../texturas.js
Doce materiales PBR repetibles y cielo HDR. Fotografías CC0 de Poly Haven y ambientCG; el resto se hornea aquí con su mismo grano."""
import numpy as np, sys, io, base64, os
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as DT, map_coordinates
Image.MAX_IMAGE_PIXELS = None
N = 1024; F = np.float32; AS = sys.argv[1]; r = np.random.default_rng(3); g = lambda a, s: G(a, s, mode='wrap')
def foto(p, ch=3): a = np.asarray(Image.open(os.path.join(AS, p)).convert('RGB').resize((N, N), Image.LANCZOS), F) / 255; return a if ch == 3 else a.mean(2)
def fr(b=1.8, k0=1, sem=0):
    q = np.random.default_rng(sem); f = np.hypot(*np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N)); f[0, 0] = 1; a = np.where(f < k0, 0, f ** -b); x = np.fft.ifft2(np.fft.fft2(q.normal(size=(N, N))) * a).real; x -= x.min(); return (x / x.max()).astype(F)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mx = lambda a, b, t: a + (b - a) * (t[..., None] if np.ndim(t) == 2 and np.ndim(a + b) == 3 else t)
C = lambda h: np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], F) / 255
U, V = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N)
def nor(h, k): return -(np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k * .5, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k * .5
def grieta(sem, n=26, w=1.6):
    q = np.random.default_rng(sem); m = np.ones((N, N), F)
    for _ in range(n):
        x, y, a = q.random() * N, q.random() * N, q.random() * 6.28
        for _ in range(int(q.integers(60, 420))): m[int(y) % N, int(x) % N] = 0; a += q.normal() * .28; x += np.cos(a); y += np.sin(a)
    return np.clip(DT(np.tile(m, (1, 1))) / w, 0, 1).astype(F)
def voro(n, sem):
    p = np.random.default_rng(sem).random((n, 2)); d, i = cKDTree(p, boxsize=1).query(np.stack([U, V], -1), k=2, workers=-1); return d[..., 0].astype(F), d[..., 1].astype(F), i[..., 0]
OUT = []; roca = foto('rock_05_2k_jpg/rock_05_diff_2k.jpg'); rh = foto('rock_05_2k_jpg/rock_05_disp_2k.jpg', 1); rg = roca.mean(2); grano = (rg - g(rg, 14)); tierra = foto('forrest_ground_03_2k_jpg/forrest_ground_03_diff_2k.jpg'); tg = tierra.mean(2)
def pon(n, col, h, ru, k=6., ao=None): h = h.astype(F); a, b = nor(g(h, .6), k * 9); OUT.append((n, np.clip(col, 0, 1), a, b, np.broadcast_to(np.clip(ru, .04, 1), (N, N)), np.clip((h - h.min()) / max(1e-6, h.max() - h.min()), 0, 1)))
gris = lambda c, s: c.mean(2, keepdims=True) * (1 - s) + c * s
f1, f2, f3, f4 = fr(1.7, 1, 1), fr(1.3, 6, 2), fr(1.9, 1, 3), fr(1.0, 30, 4)
# 0 barro: tierra fotográfica con huellas y charco fino
h = tg * .5 + f1 * .8 + f2 * .3; pon('barro', gris(tierra, .75) * C(0x8a7664) * (.55 + .6 * f1)[..., None], h, .92 - .35 * ss(.5, .3, f1), 5)
# 1 asfalto
d1, d2, _ = voro(5200, 5); pi = np.clip(1 - d1 * 82, 0, 1); cr = grieta(8, 30); a = (.13 + .13 * pi * (r.random((N, N)) * .3 + .7) + .10 * f4 + .06 * f1); a = a * (.35 + .65 * cr); pon('asfalto', a[..., None] * np.array([1.02, 1., .97]), pi * .22 + cr * .35 + f1 * .5, .82 + .12 * f2 - .25 * ss(.42, .3, f1), 3.2)
# 2 adoquín
ny = 12; y = V * ny; fi = np.floor(y); x = U * 8 + (fi % 2) * .5; ci = np.floor(x) % 8; X = (x - np.floor(x) - .5) / 8; Y = (y - fi - .5) / ny; wob = (g(r.random((N, N)), 7) - .5) * .06; q = np.maximum(np.abs(X) - .034 + wob * .1, np.abs(Y) - .017 + wob * .1); e = np.sqrt(np.maximum(q, 0) ** 2) ; b = ss(.017, .002, np.hypot(np.maximum(np.abs(X) - .044 + wob * .15, 0), np.maximum(np.abs(Y) - .025 + wob * .15, 0)) + .004); t = r.random((ny, 8))[fi.astype(int) % ny, ci.astype(int)]
col = mx(gris(tierra, .5) * .28, gris(roca, .22) * (.5 + .45 * t)[..., None], b); pon('adoquin', col, b * .75 + grano * .5 * b + tg * .12 + t * .08, .9 - .4 * b * ss(.35, .65, f2 + t * .2), 6)
# 3 concreto
cr = grieta(21, 16, 2.); m = ss(.45, .75, f1); col = gris(roca, .16) * 1.05 * (.75 + .3 * f3)[..., None] * (.4 + .6 * cr)[..., None]; col = mx(col, col * C(0xb09478) * .9, m * .6); h = f2 * .25 + grano * .6 + cr * .3; hue = np.zeros((N, N), F)
for (x0, y0) in r.random((40, 2)): d = np.hypot(np.minimum(abs(U - x0), 1 - abs(U - x0)), np.minimum(abs(V - y0), 1 - abs(V - y0))); hue = np.maximum(hue, ss(.007 + .006 * (x0 * 7 % 1), .002, d))
jun = np.minimum(np.abs(V * 2 % 1 - .5), 1) ; ju = ss(.004, .001, jun * .5); pon('concreto', col * (1 - .5 * hue - .35 * ju)[..., None], h - hue * .5 - ju * .3, .86 - .1 * f3, 4)
# 4 ladrillo
ny = 16; y = V * ny; fi = np.floor(y); x = U * 6 + (fi % 2) * .5; ci = np.floor(x) % 6; wx = (g(r.random((N, N)), 5) - .5) * .14; X = np.abs(x - np.floor(x) - .5) / 6; Y = np.abs(y - fi - .5) / ny; b = ss(.0055, .001, np.maximum(X - .0775, 0) + np.maximum(Y - .0245, 0) + wx * .12 + .0012); t = r.random((ny, 6)); t2 = r.random((ny, 6)); ti, ci_ = fi.astype(int) % ny, ci.astype(int); tt = t[ti, ci_]; ro = ss(.86, .9, t2[ti, ci_])
la = mx(C(0x7a3a28), C(0x4c2620), tt)[...] if 0 else (C(0x86452f)[None, None] * (1 - tt[..., None]) + C(0x4e2a24)[None, None] * tt[..., None]); la = la * (.62 + 1.1 * rg)[..., None]; mo = gris(roca, .3) * .85; b2 = b * (1 - ro * ss(.35, .6, f2)); hol = ss(.6, .8, f3); col = mx(mo, la, b2) * (1 - .55 * hol)[..., None]; pon('ladrillo', col, b2 * .7 + grano * .55 + f4 * .12, .92 - .06 * b, 6)
lad = (col, b2 * .7 + grano * .55)
# 5 revoque desconchado sobre ladrillo
m = ss(.47, .5, f1 * .75 + f2 * .3 + grano * .3); bo = ss(.44, .48, f1 * .75 + f2 * .3 + grano * .3) - m; cr = grieta(31, 24, 1.6); pl = gris(roca, .12) * .75 + C(0x9a9484) * .38; pl = pl * (.72 + .4 * f3)[..., None] * (.5 + .5 * cr)[..., None]; col = mx(lad[0] * .8, pl, m) * (1 - .5 * bo)[..., None]; pon('revoque', col, lad[1] * (1 - m) * .5 + m * .85 + m * (grano * .3 + cr * .12), .9, 5)
# 6 chapa oxidada
m = ss(.4, .58, f1 * .7 + f2 * .45); ox = C(0x5c3420) * (.45 + 1.1 * f2)[..., None] + C(0x8a4a22) * (f4 * .5 * m)[..., None]; pi_ = C(0x4a5250) * (.7 + .4 * f3)[..., None] * (.8 + .5 * rg)[..., None]; pon('oxido', mx(pi_, ox * (.7 + .8 * rg)[..., None], m), m * .3 * f4 + f2 * .3 + grano * .25 * m, .42 + .45 * m, 4)
# 7 chapa acanalada
w = np.cos(U * 2 * np.pi * 12); m = ss(.35, .7, f1 * .6 + V * .0 + f2 * .5); col = mx(C(0x7c8080) * (.75 + .3 * f3)[..., None], ox * (.8 + .6 * rg)[..., None], m) * (.72 + .28 * w)[..., None]; ju = ss(.006, .001, np.abs(V - .5)); pon('acanalada', col * (1 - .6 * ju)[..., None], w * 1.5 + m * f4 * .1 - ju * .5, .45 + .45 * m, 4.2)
# 8 madera
mad = foto('brown_planks_04_2k_jpg/brown_planks_04_diff_2k.jpg'); mg = mad.mean(2); pon('madera', gris(mad, .7) * .62 * (.7 + .5 * f1)[..., None], ss(.1, .5, mg) * .8 + mg * .4, .88, 5)
# 9 corteza quemada
co = foto('bark_brown_02_2k_jpg/bark_brown_02_diff_2k.jpg'); cg = co.mean(2); pon('corteza', gris(co, .3) * .42, cg * 1.6 + foto('bark_brown_02_2k_jpg/bark_brown_02_disp_2k.jpg', 1), .95, 6)
# 10 escombro
d1, d2, ids = voro(420, 9); b = ss(.0, .014, d2 - d1); tt = r.random(420)[ids]; h = b * (.5 + .7 * tt) * (1 - ss(.0, .05, d1) * .5); la = np.where((tt > .72)[..., None], C(0x7a4030) * (.6 + .9 * rg)[..., None], gris(roca, .2) * (.7 + .5 * tt)[..., None]); pon('escombro', mx(gris(tierra, .5) * .3, la, b), h + grano * .3, .93, 7)
# 11 carne
fib = g(r.random((N, N)), (1.2, 26)); fib = (fib - fib.min()) / np.ptp(fib); gr = ss(.56, .66, fr(1.6, 2, 12) + (fib - .5) * .3); col = mx(C(0x7a1216) * (.5 + .9 * fib)[..., None], C(0xd8b8a0) * (.8 + .2 * fib)[..., None], gr); pon('carne', col, fib * .5 + gr * .4, .32 + .25 * gr, 5)
def b64(im, q): s = io.BytesIO(); im.save(s, 'WEBP', quality=q, method=5); return base64.b64encode(s.getvalue()).decode()
u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype('u1'); o = {}
for n, col, a, b, ru, h in OUT: o[n] = [b64(Image.fromarray(u8(gris(col, dict(ladrillo=.72, revoque=.75, oxido=.68, acanalada=.7, escombro=.7, carne=.8).get(n, 1.)))), 76), b64(Image.fromarray(np.stack([u8(a * .5 + .5), u8(b * .5 + .5), u8(ru)], 2)), 72), b64(Image.fromarray(np.repeat(u8(h)[..., None], 3, 2)).resize((512, 512)), 80)]; print(n, col.mean((0, 1)).round(3), ru.mean().round(2))
# Cielo: panorámica fotográfica; el suelo original se descarta y el sol va aparte
sk = Image.open(os.path.join(AS, 'backstops/the_sky_is_on_fire.jpg')).convert('RGB').crop((0, 0, 8192, 2048)).resize((4096, 1024), Image.LANCZOS); a = np.asarray(sk, F) / 255
o_c = b64(Image.fromarray(u8(a)), 88); print('cielo', a.shape, len(o_c)); hoja = Image.new('RGB', (1600, 1200)); [hoja.paste(Image.fromarray(u8(c[1])).resize((400, 400)), (i % 4 * 400, i // 4 * 400)) for i, c in enumerate(OUT)]; hoja.save('/tmp/claude-0/s/669471291474/scratchpad/hoja.png') if os.path.isdir('/tmp/claude-0/s/669471291474/scratchpad') else 0
import json; open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../texturas.js'), 'w').write("'use strict';\n/* Generado por herramientas/texturas.py. Fotografías CC0 de Poly Haven y ambientCG. */\nconst FOTOS=" + json.dumps(o, separators=(',', ':')) + ";\nconst FOTO_CIELO=" + json.dumps(o_c) + ";\n"); print(os.path.getsize(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../texturas.js')))
