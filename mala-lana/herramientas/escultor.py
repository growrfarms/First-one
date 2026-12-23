"""Escultor: superficies implícitas -> malla con esqueleto, color, oclusión y largo de pelo.
Requiere numpy, scikit-image y bpy (Blender como módulo)."""
import numpy as np, json, base64, sys
from skimage.measure import marching_cubes
F = np.float32
v = lambda *a: np.array(a, F)

def rgb(h): return np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], F) / 255
def rot(rx=0, ry=0, rz=0):
    c, s = np.cos, np.sin
    X = np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]); Y = np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]); Z = np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]])
    return (Y @ X @ Z).astype(F)
L = lambda a: np.sqrt((a * a).sum(-1))
smin = lambda a, b, k: np.minimum(a, b) - (np.maximum(k - np.abs(a - b), 0) ** 2) / (4 * k) if k > 0 else np.minimum(a, b)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
_g = np.random.default_rng(5).random((32, 32, 32)).astype(F)
def ruido(P):
    i = np.floor(P).astype(int); f = P - i; f = f * f * (3 - 2 * f); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                r = r + _g[(i[..., 0] + a) & 31, (i[..., 1] + b) & 31, (i[..., 2] + c) & 31] * (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
    return r * 2 - 1

# ---- Primitivas: devuelven (función, centro, radio que las contiene)
def elipsoide(c, r, R=None):
    c, r = v(*c), v(*r)
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        a = L(q / r); b = L(q / (r * r)); return a * (a - 1) / np.maximum(b, 1e-6)
    return f, c, float(max(r))
def cono(a, b, ra, rb):
    a, b = v(*a), v(*b); ba = b - a; l2 = float(ba @ ba)
    def f(P):
        t = np.clip(((P - a) @ ba) / l2, 0, 1); return L(P - a - t[..., None] * ba) - (ra + (rb - ra) * t)
    return f, (a + b) / 2, float(np.sqrt(l2) / 2 + max(ra, rb))
def tubo(pts, rs, n=14):
    """Cadena suave (Catmull-Rom) con radio variable."""
    p = np.array(pts, F); r = np.array(rs, F); m = len(p); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); C = []; Rr = []
    for t in np.linspace(0, m - 1, n):
        i = min(int(t), m - 2); u = t - i; a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
        C.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)); Rr.append(r[i] + (r[i + 1] - r[i]) * u)
    S = [cono(C[i], C[i + 1], Rr[i], Rr[i + 1])[0] for i in range(n - 1)]; C = np.array(C); ce = (C.min(0) + C.max(0)) / 2
    def f(P):
        d = S[0](P)
        for s in S[1:]: d = np.minimum(d, s(P))
        return d
    return f, ce, float(L(C - ce).max() + max(Rr))
def caja(c, b, r, R=None):
    c, b = v(*c), v(*b)
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        q = np.abs(q) - b + r; return L(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
    return f, c, float(L(b))
def cilindro(c, ra, h, r=.01, R=None, rb=None):
    """Eje local y. Con rb: tronco de cono."""
    c = v(*c); rb = ra if rb is None else rb
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        t = np.clip(q[..., 1] / (2 * h) + .5, 0, 1); x = L(q[..., [0, 2]]) - (ra + (rb - ra) * t) + r; y = np.abs(q[..., 1]) - h + r
        return np.minimum(np.maximum(x, y), 0) + np.sqrt(np.maximum(x, 0) ** 2 + np.maximum(y, 0) ** 2) - r
    return f, c, float(np.hypot(max(ra, rb), h))
def toro(c, Ra, r, R=None, esc=(1, 1)):
    """Eje local y; esc aplasta x y z."""
    c = v(*c); e = v(*esc)
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        return np.hypot(L(q[..., [0, 2]] / e) * e.mean() - Ra * e.mean(), q[..., 1]) - r
    return f, c, float(Ra * max(esc) + r)
def casco(pr, g):
    """Cáscara de grosor g."""
    f, c, r = pr; return (lambda P: np.abs(f(P)) - g), c, r + g
def corta(pr, pl, k=.01):
    """Interseca con semiespacios [(normal, d)]: conserva n·p < d."""
    f, c, r = pr
    def h(P):
        d = f(P)
        for n, q in pl: d = -smin(-d, -(P @ v(*n) - q), k)
        return d
    return h, c, r

PAT = dict(liso=0, tela=1, punto=2, fieltro=3, cuero=4, madera=5, camu=6, pana=7)
class Modelo:
    def __init__(s, id): s.id = id; s.capas = {}; s.h = {}; s.tri = {}; s.hu = [('raiz', None, v(0, 0, 0))]; s.des = {}; s.pin = {}; s.ojos = []; s.dat = {}
    def hueso(s, n, padre, p): s.hu.append((n, padre, v(*p)))
    def pos(s, n): return next(h[2] for h in s.hu if h[0] == n)
    def capa(s, n, h=.012, tri=6000, des=None, pinta=None): s.capas.setdefault(n, []); s.h[n] = h; s.tri[n] = tri; s.des[n] = des; s.pin[n] = pinta; return s
    def pon(s, capa, pr, hueso='raiz', col=0xffffff, k=.03, pat='liso', ru=.8, me=0., pelo=0., quita=False, tau=.012):
        s.capas[capa].append(dict(f=pr[0], c=pr[1], r=pr[2], b=hueso, col=rgb(col), k=k, pat=PAT[pat], ru=ru, me=me, pelo=pelo, q=quita, tau=tau))
    def sim(s, capa, fn, hueso='raiz', **o):
        for i, x in ((0, -1), (1, 1)): s.pon(capa, fn(x), hueso.replace('#', str(i)), **o)
    def campo(s, n, P, bloque=False):
        d = np.full(P.shape[:-1], 9., F)
        for p in s.capas[n]:
            if bloque:
                m = p['r'] + .16; m0 = [slice(*np.searchsorted(e, [p['c'][j] - m, p['c'][j] + m])) for j, e in enumerate(s._ejes)]
                if any(q.start >= q.stop for q in m0): continue
                m0 = tuple(m0); e = p['f'](P[m0])
                d[m0] = -smin(-d[m0], e, p['k']) if p['q'] else smin(d[m0], e, p['k'])
            else: e = p['f'](P); d = -smin(-d, e, p['k']) if p['q'] else smin(d, e, p['k'])
        if s.des[n]: d = d + s.des[n](P)
        return d
    def malla(s, n):
        ps = [p for p in s.capas[n] if not p['q']]; lo = np.min([p['c'] - p['r'] for p in ps], 0) - .05; hi = np.max([p['c'] + p['r'] for p in ps], 0) + .05; h = s.h[n]
        s._ejes = [np.arange(lo[j], hi[j] + h, h, dtype=F) for j in range(3)]; P = np.stack(np.meshgrid(*s._ejes, indexing='ij'), -1).astype(F)
        V, T, _, _ = marching_cubes(s.campo(n, P, True), 0, spacing=(h,) * 3); V = V + lo; T = T[:, ::-1]
        V, T = diezma(V, T, s.tri[n]); V = V.astype(F); e = .004
        def grad(X): return np.stack([s.campo(n, X + v(*(e * (j == i) for j in range(3)))) - s.campo(n, X - v(*(e * (j == i) for j in range(3)))) for i in range(3)], -1)
        for _ in range(2): g = grad(V); V = V - (np.clip(s.campo(n, V), -.01, .01)[:, None] * g / np.maximum(L(g), 1e-6)[:, None]) * .9
        g = grad(V); N = g / np.maximum(L(g), 1e-6)[:, None]
        A, B, C = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = np.cross(B - A, C - A)
        if (fn * N[T[:, 0]]).sum() < 0: T = T[:, ::-1]
        D = np.stack([p['f'](V) if not p['q'] else np.abs(p['f'](V)) for p in s.capas[n]], 1); D = D - D.min(1, keepdims=True)
        taus = np.array([p['tau'] for p in s.capas[n]], F); W = np.exp(-D / taus); 
        W *= np.array([.0 if p['q'] and p['tau'] == 0 else 1. for p in s.capas[n]], F); W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
        at = lambda q: W @ np.array([p[q] for p in s.capas[n]], F)
        col, ru, me, pe = at('col'), at('ru'), at('me'), at('pelo'); pat = np.array([p['pat'] for p in s.capas[n]])[W.argmax(1)]
        bi = {b[0]: i for i, b in enumerate(s.hu)}; WB = np.zeros((len(V), len(s.hu)), F); wb = np.exp(-D / .035)
        for j, p in enumerate(s.capas[n]):
            if not p['q']: WB[:, bi[p['b']]] += wb[:, j]
        if s.pin[n]: col, pe = s.pin[n](V, N, col, pe)
        for c, r in s.ojos: pe = pe * ss(r * 1.02, r * 1.5, L(V - v(*c)))
        I = np.argsort(-WB, 1)[:, :4]; 
        if I.shape[1] < 4: I = np.pad(I, ((0, 0), (0, 4 - I.shape[1])))
        w4 = np.take_along_axis(WB, I, 1); w4[:, WB.shape[1]:] = 0; w4 /= w4.sum(1, keepdims=True)
        return dict(V=V, N=N, T=T, col=np.clip(col, 0, 1), ru=ru, me=me, pe=pe, pat=pat, I=I, w=w4, ao=s.oclusion(V, N))
    def oclusion(s, V, N):
        t = np.cross(N, v(.3, .9, .2)); t /= L(t)[:, None]; b = np.cross(N, t); oc = np.zeros(len(V), F); tot = 0
        dirs = [(1, 0, 0)] + [(.62, .78 * np.cos(a), .78 * np.sin(a)) for a in np.arange(5) * 1.2566]
        for a, x, y in dirs:
            D = N * a + t * x + b * y; libre = np.ones(len(V), F)
            for l in (.03, .07, .14, .26, .45):
                P = V + D * l + N * .006; d = np.full(len(V), 9., F)
                for n in s.capas:
                    for p in s.capas[n]:
                        if p['q']: continue
                        m = L(P - p['c']) < p['r'] + l
                        if m.any(): d[m] = np.minimum(d[m], p['f'](P[m]))
                libre = np.minimum(libre, np.clip(d / l * 1.7 + .12, 0, 1))
            oc += libre * a; tot += a
        return np.clip(oc / tot, 0, 1)
    def exporta(s):
        out = dict(id=s.id, huesos=[[n, p, [round(float(x), 4) for x in q]] for n, p, q in s.hu], ojos=[[list(map(float, c)), float(r)] for c, r in s.ojos], dat=s.dat, capas={}); 
        for n in s.capas:
            m = s.malla(n); V = m['V']; o = V.min(0); e = float((V.max(0) - o).max()); q = np.round((V - o) / e * 65535).astype('<u2'); u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype('u1')
            w = np.round(m['w'] * 255).astype(int); w[:, 0] += 255 - w.sum(1)
            blo = [q.tobytes(), np.round(m['N'] * 127).astype('i1').tobytes(), np.concatenate([u8(m['col']), u8(m['ao'])[:, None]], 1).tobytes(), np.stack([m['pat'].astype('u1'), u8(m['ru']), u8(m['me']), u8(m['pe'] / .4)], 1).tobytes(), m['I'].astype('u1').tobytes(), w.astype('u1').tobytes(), m['T'].astype('<u2').tobytes()]
            assert len(V) < 65536; out['capas'][n] = dict(n=len(V), t=len(m['T']), o=[float(x) for x in o], e=e, b=base64.b64encode(b''.join(blo)).decode())
        print(s.id, {n: (c['n'], c['t']) for n, c in out['capas'].items()}, file=sys.stderr); return out

def diezma(V, T, meta):
    if len(T) <= meta: return V, T
    import bpy
    me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], T.tolist()); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o)
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = meta / len(T); d.use_collapse_triangulate = True; ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles()
    v2 = np.empty(len(ev.vertices) * 3, F); ev.vertices.foreach_get('co', v2); t2 = np.empty(len(ev.loop_triangles) * 3, np.int32); ev.loop_triangles.foreach_get('vertices', t2)
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return v2.reshape(-1, 3), t2.reshape(-1, 3)
