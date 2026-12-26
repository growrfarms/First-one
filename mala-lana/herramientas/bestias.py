"""Luchadores: anatomía muscular paramétrica, seis complexiones propias y la plaga rival."""
from escultor import *
N3 = lambda q: q / np.maximum(np.linalg.norm(q), 1e-9)
X90 = rot(np.pi / 2); Z90 = rot(0, 0, np.pi / 2)
ACE = dict(col=0x9aa0a6, me=1., ru=.34); OXI = dict(col=0x4c4038, me=.75, ru=.6); HUE = dict(col=0xd8c8a0, ru=.35); CUE = dict(col=0x2e2018, pat='cuero', ru=.55); LAT = dict(col=0xb08a40, me=1., ru=.35)

def arrugas(focos, amp=.008):
    def f(P):
        d = ruido(P * 6) * .008 + ruido(P * 14) * .003
        for c, r, e in focos:
            q = P - v(*c); w = np.exp(-(q * q).sum(-1) / (r * r)); d = d + amp * w * np.sin((q @ v(*e)) * 80 + 3.4 * ruido(P * 8) + 2 * ruido(P * 19 + 5))
        return d
    return f

def bestia(m, o):
    """o: H cadera, A caja torácica, W cintura, S hombros, B brazo, AB antebrazo, P pierna, PZ barriga, L largo de brazo, J joroba, piel, claro, oscuro."""
    g = lambda k, d: o.get(k, d); H = g('H', .92); A, W, S_, B, AB, P, PZ, LB, JO = g('A', 1.), g('W', 1.), g('S', 1.), g('B', 1.), g('AB', 1.), g('P', 1.), g('PZ', 0.), g('L', 1.), g('J', 0.)
    pi, cl, os = o['piel'], g('claro', o['piel']), g('oscuro', o['piel']); T = g('T', 1.); hs = H + .56 * T; sx = .275 * S_; cu = g('cu', H + .66 * T); cz = g('cz', .03) + JO * .16; zz = JO * .1; mu = g('mu', 1.)
    hx = .115 * g('CA', 1.); K = v(hx * 1.12, H * .53, .025); TO = v(hx * 1.2, .115, -.015); la, lb = .315 * LB, .295 * LB; du = N3(v(.62, -.785, .0))
    m.hueso('cad', 'raiz', (0, H, 0)); m.hueso('tor', 'cad', (0, H + .1, 0)); m.hueso('panza', 'tor', (0, H + .22, .02)); m.hueso('cab', 'tor', (0, cu, cz - .03)); J = {}
    for i, x in ((0, -1), (1, 1)):
        s = v(x * sx, hs, zz); d = du * v(x, 1, 1); E = s + d * la; Mn = E + d * lb; J[i] = (s, E, Mn, d)
        m.hueso(f'brazo{i}', 'tor', s); m.hueso(f'ante{i}', f'brazo{i}', E); m.hueso(f'mano{i}', f'ante{i}', Mn); k_ = K * v(x, 1, 1); t_ = TO * v(x, 1, 1)
        m.hueso(f'muslo{i}', 'cad', (x * hx, H - .02, 0)); m.hueso(f'cani{i}', f'muslo{i}', k_); m.hueso(f'pie{i}', f'cani{i}', t_)
    def pin(V, N, c, pe):
        n = ruido(V * 9) * .5 + ruido(V * 31) * .3; c = c * (1 + .16 * n)[:, None]
        if 'pinta' in o: c = o['pinta'](V, N, c, J)
        # Venas y cicatrices en relieve de color
        for a, b, w in g('cic', []):
            a, b = v(*a), v(*b); ab = b - a; t = np.clip(((V - a) @ ab) / (ab @ ab), 0, 1); q = L(V - a - t[:, None] * ab + .006 * np.sin(t * 40)[:, None] * v(0, 1, 0)); s = ss(w, w * .35, q); c = c * (1 - s[:, None]) + rgb(0xa04a40) * s[:, None]
        return c, pe
    rel = g('rel', .0022); m.capa('piel', .0125, g('tpiel', 21000), lambda Q: ruido(Q * 26) * rel + ruido(Q * 60) * rel * .5, pin); c = dict(col=pi, ru=g('ru', .52), pat=g('pat', 'cuero')); q = lambda k=.03, **e: dict(c | dict(k=k) | e)
    pz = .125 * A
    # Tronco
    m.pon('piel', elipsoide((0, H + .4 * T, zz * .7 - .01), (.215 * A, .235 * T, .15 * A)), 'tor', **q(.05)); m.pon('piel', elipsoide((0, H + .05, 0), (.165 * W, .16, .125 * W)), 'cad', **q(.06)); m.pon('piel', elipsoide((0, H + .19 * T, .012 + PZ * .3), (.15 * W + PZ * .3, .2, .115 * W + PZ)), 'panza', **q(.05, col=cl if PZ else pi))
    ft = lambda y, x=0: max(.012 + PZ * .3 + (.115 * W + PZ) * np.sqrt(max(.02, 1 - ((y - H - .19 * T) / .2) ** 2 - (x / (.15 * W + PZ * .3)) ** 2)), .0)
    m.sim('piel', lambda x: elipsoide((x * .098 * A, H + .485 * T, zz + pz * .82), (.122 * A, .088 * mu, .07 * mu), rot(.1, x * .32, x * .2)), 'tor', **q(.012, col=cl)); m.sim('piel', lambda x: tubo([(x * (sx * .8), hs - .07, zz - .05), (x * .19 * A, H + .4 * T, zz * .8 - .055), (x * .125 * A, H + .24 * T, -.05), (x * .09 * W, H + .1, -.07)], [.055 * mu, .072 * mu, .05 * mu, .02]), 'tor', **q(.03))
    m.sim('piel', lambda x: tubo([(x * .035, cu - .0, cz - .07), (x * .12 * S_, hs + .075 * mu, zz - .045), (x * sx * .92, hs + .035, zz - .015)], [.075 * mu, .072 * mu, .06]), 'tor', **q(.035)); m.sim('piel', lambda x: elipsoide((x * .085 * A, H + .47 * T, zz - .125 * A), (.085 * mu, .14, .05 * mu), rot(0, 0, -x * .3)), 'tor', **q(.02))
    if JO: m.pon('piel', elipsoide((0, hs - .02, zz - .1), (.2 * A, .16, .13 * JO + .06)), 'tor', **q(.06))
    ab = max(0, 1 - PZ * 7)
    if ab > .2:
        for j in range(3): m.sim('piel', lambda x: elipsoide((x * .042 * W, H + .1 + j * .082 * T, ft(H + .1 + j * .082 * T, .042) - .004), (.041 * W, .038 * T, .022 * ab)), 'panza', **q(.007, col=cl))
        for j in range(3): m.sim('piel', lambda x: elipsoide((x * .135 * W, H + .2 + j * .055, .055), (.03, .02, .05), rot(0, x * .7, x * .5)), 'tor', **q(.01))
    m.pon('piel', tubo([(0, H + .1, -.13 * W), (0, H + .3, -.165 * A + zz * .5), (0, H + .54, -.175 * A + zz)], [.012, .016, .012]), 'tor', quita=True, **q(.03)); m.pon('piel', tubo([(0, H + .4, pz + zz + .06), (0, H + .55, pz + zz + .05)], [.008, .01]), 'tor', quita=True, **q(.02))
    m.pon('piel', cono((0, cu - .09, cz * .6 - .03), (0, cu + .1, cz), .098 * g('CU', 1.), .088 * g('CU', 1.)), 'cab', **q(.05)); m.sim('piel', lambda x: cono((x * .03, H + .56 * T, zz + .09), (x * .075, cu + .06, cz + .0), .02, .028), 'cab', **q(.02))
    # Brazos
    for i, x in ((0, -1), (1, 1)):
        s, E, Mn, d = J[i]; fr = v(0, 0, 1); up = N3(np.cross(d, fr)) * x; b = B; f = AB
        m.pon('piel', elipsoide(s + v(x * .025, .0, 0), (.098 * b, .108 * b, .1 * b)), f'brazo{i}', **q(.022)); m.pon('piel', tubo([s, s + d * la * .5, E], [.06 * b, .062 * b, .048 * b]), f'brazo{i}', **q(.03))
        m.pon('piel', tubo([s + d * .07 + fr * .03, s + d * la * .56 + fr * .044 * b, E + fr * .02], [.035, .056 * b, .026]), f'brazo{i}', **q(.012)); m.pon('piel', tubo([s + d * .05 - fr * .035, s + d * la * .48 - fr * .042 * b, E - fr * .03], [.04, .058 * b, .028]), f'brazo{i}', **q(.012))
        m.pon('piel', tubo([E - d * .01, E + d * lb * .32, Mn - d * .02], [.05 * f, .066 * f, .038 * f]), f'ante{i}', **q(.03)); m.pon('piel', tubo([E + up * .02, E + d * lb * .34 + up * .034 * f, E + d * lb * .8 + up * .012], [.028, .042 * f, .018]), f'ante{i}', **q(.012)); m.pon('piel', tubo([E - fr * .02, E + d * lb * .3 - fr * .036 * f, E + d * lb * .75 - fr * .012], [.026, .038 * f, .016]), f'ante{i}', **q(.012))
        # Mano con garras
        G = g('mano', 1.12); c0 = Mn + d * .045 * G; Wd = lambda a, u, z: c0 + (d * a + up * u + fr * z) * G; mk = q(.012, col=g('palma', os), ru=.5)
        m.pon('piel', cono(Mn - d * .03, c0, .042 * G, .05 * G), f'mano{i}', **q(.03, col=os)); m.pon('piel', elipsoide(Wd(.03, 0, 0), (.056 * G, .058 * G, .066 * G)), f'mano{i}', **mk)
        for z in (-.05, -.017, .017, .05): m.pon('piel', tubo([Wd(.066, .006, z), Wd(.12, .0, z * 1.05), Wd(.14, -.045, z), Wd(.106, -.078, z * .95)], [.023 * G, .022 * G, .02 * G, .018 * G], 10), f'mano{i}', **q(.008, col=os))
        m.pon('piel', tubo([Wd(.01, -.025, .055), Wd(.05, -.062, .082), Wd(.088, -.092, .06)], [.027 * G, .024 * G, .019 * G], 8), f'mano{i}', **q(.01, col=os))
    # Pantalón, vendas y botas
    tel, tel2 = o['tela']; foc = [(tuple(K * v(x, 1, 1)), .12, (0, 1, 0)) for x in (-1, 1)] + [((x * TO[0], .3, 0), .1, (0, 1, 0)) for x in (-1, 1)] + [((0, H - .06, .08), .12, (.4, 1, 0))]; corto = g('corto', 0); u = dict(col=tel, pat='camu', ru=.94, k=.035)
    m.capa('ropa', .0125, 11000, arrugas(foc)); m.pon('ropa', elipsoide((0, H - .0, -.005), (.18 * W * max(1, P * .92), .14, .14 * W)), 'cad', **u); m.sim('ropa', lambda x: elipsoide((x * .075, H - .05, -.075), (.1 * P, .115, .1 * P)), 'cad', **u)
    m.sim('ropa', lambda x: tubo([(x * hx, H - .05, 0), (x * (hx + .02), H * .76, .03), K * v(x, 1, 1)], [.118 * P, .122 * P, .08 * P]), 'muslo#', **u); m.sim('ropa', lambda x: elipsoide((x * (hx + .055 * P), H * .74, .045), (.055 * P, .16, .06 * P)), 'muslo#', **(u | dict(k=.02)))
    if corto: m.sim('ropa', lambda x: toro(K * v(x, 1, 1) + v(0, .02, 0), .07 * P, .024), 'muslo#', **u); m.sim('piel', lambda x: cono(K * v(x, 1, 1) + v(0, .1, 0), K * v(x, 1, 1), .07 * P, .06 * P), 'muslo#', **q(.03))
    pg = 'piel' if corto else 'ropa'; pc = q(.02) if corto else u
    m.sim(pg, lambda x: tubo([K * v(x, 1, 1), (x * TO[0] * .98, H * .4, -.012), (x * TO[0], .2, -.015)], [.072 * P, .08 * P, .05 * P]), 'cani#', **pc); m.sim(pg, lambda x: elipsoide((x * (TO[0] + .008), H * .39, -.055), (.056 * P, .12, .05 * P)), 'cani#', **pc)
    m.capa('duro', .0095, g('tduro', 14000)); z = dict(k=.008); b_ = g('bota', 1.)
    if g('botas', 1):
        t = dict(CUE | dict(k=.03)); m.sim('duro', lambda x: cono((x * TO[0], .3, -.018), (x * TO[0], .1, -.012), .074 * b_ * P ** .5, .07 * b_), 'pie#', **t); m.sim('duro', lambda x: elipsoide((x * (TO[0] + .008), .066, .085), (.078 * b_, .064, .15 * b_)), 'pie#', **t); m.sim('duro', lambda x: elipsoide((x * TO[0], .055, -.045), (.066 * b_, .055, .065)), 'pie#', **t)
        m.sim('duro', lambda x: corta(elipsoide((x * (TO[0] + .008), .02, .05), (.088 * b_, .12, .2 * b_)), [((0, 1, 0), .03), ((0, -1, 0), 0.)], .01), 'pie#', col=0x120e0c, ru=.9, k=.004); m.sim('duro', lambda x: elipsoide((x * (TO[0] + .008), .066, .165 * b_), (.07 * b_, .05, .065)), 'pie#', **(OXI | dict(k=.006)))
        for j in range(5): m.sim('duro', lambda x: tubo([(x * TO[0] - .04, .115 + j * .038, .062 - j * .006), (x * TO[0], .12 + j * .038, .078 - j * .007), (x * TO[0] + .04, .115 + j * .038, .062 - j * .006)], [.006] * 3, 6), 'pie#', col=0x8a7a60, ru=.9, k=.002)
    else:
        m.sim('piel', lambda x: elipsoide((x * (TO[0] + .01), .055, .06), (.075 * b_, .052, .14 * b_)), 'pie#', **q(.04, col=os)); m.sim('piel', lambda x: cono((x * TO[0], .2, -.015), (x * TO[0], .06, -.02), .05 * P, .056), 'pie#', **q(.03, col=os))
        for j in (-1, 0, 1): m.sim('piel', lambda x: elipsoide((x * (TO[0] + .01) + j * .042, .038, .17 * b_), (.026, .032, .05)), 'pie#', **q(.012, col=os)); m.sim('duro', lambda x: tubo([(x * (TO[0] + .01) + j * .045, .044, .2 * b_), (x * (TO[0] + .01) + j * .048, .042, .245 * b_), (x * (TO[0] + .01) + j * .05, .014, .27 * b_)], [.016, .013, .003], 7), 'pie#', **(HUE | dict(k=.003, col=g('garra', 0x2a2420))))
    cin = casco(elipsoide((0, H + .055, .0), (.178 * W + PZ * .22, .15, .135 * W + PZ * .75)), .013); m.pon('duro', corta(cin, [((0, 1, 0), H + .095), ((0, -1, 0), -(H + .04))], .01), 'cad', **(CUE | z)); fz = .135 * W + PZ * .75
    m.pon('duro', caja((0, H + .067, fz + .012), (.05, .036, .012), .01), 'cad', **(OXI | z)); m.pon('duro', elipsoide((0, H + .069, fz + .022), (.026, .024, .012)), 'cad', **(HUE | z))
    for i, x in ((0, -1), (1, 1)):
        s, E, Mn, d = J[i]; G = g('mano', 1.12); c0 = Mn + d * .045 * G; up = N3(np.cross(d, v(0, 0, 1))) * x; Wd = lambda a, u_, zc: c0 + (d * a + up * u_ + v(0, 0, 1) * zc) * G
        if g('garras', 1):
            for zc in (-.05, -.017, .017, .05): m.pon('duro', tubo([Wd(.11, -.076, zc), Wd(.088, -.092, zc), Wd(.062, -.096, zc)], [.015 * G, .012 * G, .003], 6), f'mano{i}', **(HUE | dict(k=.002, col=g('garra', 0x2a2420))))
        vz = g('venda', (1, 1))[i]
        if vz: m.capa('venda', .0095, 2600, lambda Q: .004 * np.sin(Q[..., 1] * 120 + Q[..., 0] * 90 + 3 * ruido(Q * 9))); m.pon('venda', cono(E + d * lb * .5, Mn - d * .01, .058 * AB, .047 * AB), f'ante{i}', col=g('cvenda', 0xa89878), pat='tela', ru=.95, k=.01)
    m.dat.update(H=H, brazo=[la, lb], pierna=[float(H - .02 - K[1]), float(K[1] - TO[1])], tobillo=float(TO[1]), ancho=float(sx), alto=float(cu + .3), mano=g('mano', 1.12)); m.J = J; m.par = dict(H=H, hs=hs, sx=sx, cu=cu, cz=cz, zz=zz, pz=pz, A=A, W=W, T=T, S=S_, B=B)
    return J

def cadena(m, pts, r, n, hueso, mat=ACE, capa='duro'):
    """Eslabones alternos sobre una curva."""
    p = np.array(pts, F); t = np.linspace(0, len(p) - 1, n)
    C = [p[min(int(a), len(p) - 2)] * (1 - (a - min(int(a), len(p) - 2))) + p[min(int(a), len(p) - 2) + 1] * (a - min(int(a), len(p) - 2)) for a in t]
    for i in range(n):
        d = N3(C[min(i + 1, n - 1)] - C[max(i - 1, 0)]); s = N3(np.cross(d, v(0, 0, 1) if i % 2 else v(.1, 1, .3))); R = np.stack([d, np.cross(s, d) * -1, s], 1).astype(F); m.pon(capa, toro(C[i], r, r * .36, R, (1.35, .8)), hueso, k=.001, **mat)
def pecho_placa(m, col=0x3a3c34, ox=1):
    p = m.par; H, A, T = p['H'], p['A'], p['T']; ba = lambda e: (lambda P: smin(smin(elipsoide((0, H + .4 * T, p['zz'] * .7 - .01), (.215 * A, .235 * T, .15 * A))[0](P), elipsoide((0, H + .485 * T, p['zz'] + p['pz'] * .6), (.2 * A, .1, .1))[0](P), .05), elipsoide((0, H + .19 * T, .012), (.15 * p['W'], .2, .12 * p['W']))[0](P), .05) - e)
    m.pon('duro', corta(casco((ba(.026), v(0, H + .36 * T, 0), .5), .013), [((0, 1, 0), H + .55 * T), ((0, -1, 0), -(H + .27 * T))], .015), 'tor', col=col, pat='cuero', ru=.6, k=.006)
    for j in range(4): m.sim('duro', lambda x: caja((x * .062 * A, H + .3 * T + j * .058, p['zz'] + p['pz'] + .064 - .012 * abs(j - 1.5)), (.07 * A, .024, .01), .006, rot(0, x * .28)), 'tor', **((OXI if ox else ACE) | dict(k=.012)))
    m.sim('duro', lambda x: tubo([(x * .1 * A, H + .5 * T, p['zz'] + p['pz'] + .02), (x * .12 * A, p['hs'] + .085, p['zz'] + .0), (x * .1 * A, H + .5 * T, p['zz'] - .16 * A)], [.02] * 3), 'tor', **(CUE | dict(k=.006)))
def hombrera(m, i, puas=4, esc=1.):
    s, E, Mn, d = m.J[i]; x = -1 if i == 0 else 1; r = .125 * m.par['B'] * esc; n = N3(v(x, .8, 0)); m.pon('duro', corta(casco(elipsoide(s + v(x * .02, .01, 0), (r, r, r)), .011), [(tuple(-n), float(-(n @ s) - .005))], .01), f'brazo{i}', **(OXI | dict(k=.006))); m.pon('duro', corta(casco(elipsoide(s + v(x * .055, -.055, 0), (r * .95,) * 3), .01), [(tuple(-n), float(-(n @ s) - .02)), ((0, 1, 0), s[1] + .02)], .01), f'brazo{i}', **(OXI | dict(k=.004)))
    for j in range(puas): a = (j / max(1, puas - 1) - .5) * 1.9; dd = N3(v(x * .75, .75, 0) * np.cos(a) + v(0, 0, 1) * np.sin(a)); m.pon('duro', cono(s + v(x * .02, .01, 0) + dd * r, s + v(x * .02, .01, 0) + dd * (r + .1), .02, .002), f'brazo{i}', **(ACE | dict(k=.006)))
    m.pon('duro', tubo([s + v(x * -.02, .1, .06), (x * .08, m.par['H'] + .42, m.par['zz'] + m.par['pz'] + .06), (-x * .13, m.par['H'] + .25, m.par['pz'] + .02)], [.017] * 3), 'tor', **(CUE | dict(k=.004)))
def dientes(m, c, w, prof, n, r, l, hueso, y=0., sg=-1, col=0xe0d0a0, colm=(), R0=.95):
    """Hilera en U; colm: índices desde el centro con colmillo."""
    for j in range(n):
        t = (j / (n - 1) - .5) * 2 * R0 * np.pi / 2; p = c + v(np.sin(t) * w, y, np.cos(t) * prof); k = 1.9 if min(j, n - 1 - j) in colm else 1.; m.pon('duro', cono(p, p + v(np.sin(t) * .1 * l, sg * l * k, .1 * l), r * (1.25 if k > 1 else 1), .0015), hueso, col=col, ru=.28, k=.001)
def ojos(m, h, x, y, z, r, iris, parp, ceja=0, ab=.3): m.ojos = [(h + v(-x, y, z), r), (h + v(x, y, z), r)]; m.dat['ojo'] = dict(iris=iris, parp=parp, ab=ab) | (dict(ceja=ceja, cejaG=.3) if ceja else {})
def fauces(m, h, w, y, z, l, abre=.035, col=0x5a1018):
    """Cavidad de la boca, lengua."""
    m.pon('piel', elipsoide(h + v(0, y, z), (w, abre, l)), 'cab', col=col, k=.012, quita=True, ru=.25, tau=.008)
    m.capa('lengua', .009, 700); m.pon('lengua', tubo([h + v(0, y - abre * .5, z - l * .5), h + v(0, y - abre * .45, z), h + v(.004, y - abre * .75, z + l * .62)], [w * .5, w * .48, w * .22]), 'mand', col=0x9a3038, ru=.25, k=.01)

def facundo():
    m = Modelo('facundo'); H = .95; cu = H + .7; pi = 0x4a3024
    def pin(V, N, c, J): s = ss(.02, .1, V[:, 1] - cu - .12)[:, None] * .35; return c * (1 - s)
    bestia(m, dict(H=H, A=1.42, W=1.1, S=1.42, B=1.55, AB=1.4, P=1.25, mu=1.42, CU=1.7, cu=cu, cz=.07, J=.35, CA=1.2, T=1.04, mano=1.3, piel=pi, claro=0x5e4030, oscuro=0x2a1c16, tela=(0x4a4a34, 0x2a2a20), pinta=pin, bota=1.2, garras=0, cic=[((-.2, H + .56, .3), (.08, H + .42, .3), .014), ((.1, H + .2, .2), (.02, H + .05, .2), .01)])); h = v(0, cu + .15, .16)
    c = dict(col=pi, ru=.5, pat='cuero'); m.hueso('mand', 'cab', h + v(0, -.06, .0))
    m.pon('piel', elipsoide(h, (.135, .135, .15)), 'cab', k=.05, **c); m.pon('piel', cono(h + v(0, -.02, .08), h + v(0, -.075, .26), .108, .082), 'cab', k=.04, **c); m.pon('piel', elipsoide(h + v(0, -.07, .285), (.098, .062, .055)), 'cab', k=.03, **(c | dict(col=0x2c1a16, ru=.3))); m.sim('piel', lambda x: elipsoide(h + v(x * .075, .055, .105), (.06, .028, .05), rot(.2, x * .4, x * .3)), 'cab', k=.02, **c)
    m.sim('piel', lambda x: elipsoide(h + v(x * .1, -.05, .04), (.05, .075, .08)), 'cab', k=.03, **c); m.pon('piel', cono(h + v(0, -.13, .05), h + v(0, -.17, .24), .075, .06), 'mand', k=.02, **c); fauces(m, h, .074, -.128, .2, .125, .03)
    m.sim('piel', lambda x: elipsoide(h + v(x * .043, -.062, .328), (.02, .024, .03)), 'cab', col=0x140808, k=.01, quita=True, tau=.005); m.sim('piel', lambda x: tubo([h + v(x * .12, .03, -.02), h + v(x * .2, .035, -.03), h + v(x * .28, -.01, -.02)], [.03, .042, .008]), 'cab', k=.02, **c)
    m.sim('duro', lambda x: tubo([h + v(x * .09, .1, .0), h + v(x * .22, .13, .0), h + v(x * .32, .22, .06), h + v(x * .33, .36, .15)], [.055, .05, .036, .004], 20), 'cab', col=0xc8b890, ru=.4, k=.01); m.sim('duro', lambda x: toro(h + v(x * .2, .125, .0), .05, .012, rot(0, 0, x * 1.4)), 'cab', k=.003, **OXI); m.pon('duro', toro(h + v(0, -.125, .325), .036, .0075, X90), 'cab', k=.001, **LAT)
    dientes(m, h + v(0, -.115, .16), .06, .12, 11, .011, .022, 'cab', 0, -1, 0xc8b888); dientes(m, h + v(0, -.15, .15), .058, .11, 11, .01, .02, 'mand', 0, 1, 0xc8b888)
    m.capa('pelo', .014, 1800); m.pon('pelo', elipsoide(h + v(0, .12, .02), (.1, .05, .1)), 'cab', col=0x1a100c, pelo=.09, k=.03, ru=.9); m.pon('pelo', tubo([h + v(0, .1, -.1), (0, cu + .02, -.1), (0, H + .58, -.18)], [.05, .06, .03]), 'tor', col=0x1a100c, pelo=.07, k=.03, ru=.9); m.pon('pelo', elipsoide(h + v(0, -.2, .17), (.03, .02, .05)), 'mand', col=0x1a100c, pelo=.09, ru=.9)
    ojos(m, h, .082, .028, .112, .03, 0xd86a10, 0x2a1a14); hombrera(m, 0, 4); cadena(m, [(-.22, H + .66, .12), (-.12, H + .54, .37), (0, H + .5, .4), (.12, H + .54, .37), (.22, H + .66, .12)], .019, 21, 'tor'); return m

def brigida():
    m = Modelo('brigida'); H = .84; cu = H + .64; pi = 0x7a5644
    bestia(m, dict(H=H, A=1.5, W=1.6, S=1.4, B=1.5, AB=1.5, P=1.5, PZ=.12, mu=1.1, CU=1.8, cu=cu, cz=.08, J=.4, CA=1.35, mano=1.3, piel=pi, claro=0x8e6a56, oscuro=0x3a2822, tela=(0x5a4a34, 0x3a3024), bota=1.3, garras=0, cic=[((-.1, H + .3, .3), (.12, H + .2, .32), .012)])); h = v(0, cu + .11, .2); c = dict(col=pi, ru=.52, pat='cuero'); m.hueso('mand', 'cab', h + v(0, -.06, -.02)); pecho_placa(m, 0x33302a)
    m.pon('piel', elipsoide(h, (.155, .15, .17)), 'cab', k=.06, **c); m.pon('piel', cono(h + v(0, -.01, .1), h + v(0, -.045, .32), .115, .07), 'cab', k=.05, **c); m.pon('piel', cilindro(h + v(0, -.04, .345), .078, .022, .018, rot(np.pi / 2 - .1)), 'cab', k=.016, **(c | dict(col=0x5a3834, ru=.25))); m.sim('piel', lambda x: elipsoide(h + v(x * .03, -.036, .372), (.015, .022, .02)), 'cab', col=0x120606, k=.008, quita=True, tau=.005)
    m.sim('piel', lambda x: elipsoide(h + v(x * .08, .065, .12), (.06, .03, .055), rot(.2, x * .4, x * .35)), 'cab', k=.02, **c); m.sim('piel', lambda x: elipsoide(h + v(x * .125, -.07, .04), (.06, .09, .09)), 'cab', k=.03, **c); m.pon('piel', cono(h + v(0, -.125, .04), h + v(0, -.15, .26), .085, .05), 'mand', k=.02, **c); fauces(m, h, .076, -.112, .2, .13, .028)
    m.sim('piel', lambda x: corta(elipsoide(h + v(x * .17, .13, -.03), (.055, .1, .025), rot(0, x * .3, -x * .7)), [((0, 0, 1), 9)]), 'cab', k=.02, **c)
    m.sim('duro', lambda x: tubo([h + v(x * .07, -.13, .2), h + v(x * .115, -.1, .27), h + v(x * .145, -.01, .28), h + v(x * .13, .085, .235)], [.022, .022, .017, .003], 18), 'mand', col=0xd8c490, ru=.3, k=.003); m.sim('duro', lambda x: tubo([h + v(x * .075, -.07, .24), h + v(x * .115, -.05, .3), h + v(x * .12, .0, .31)], [.016, .014, .003]), 'cab', col=0xd8c490, ru=.3, k=.003); dientes(m, h + v(0, -.1, .15), .062, .13, 9, .011, .024, 'cab'); dientes(m, h + v(0, -.135, .14), .058, .12, 9, .01, .022, 'mand', 0, 1)
    m.capa('pelo', .0135, 3600); m.pon('pelo', tubo([h + v(0, .13, .08), h + v(0, .16, -.05), (0, cu + .05, -.08), (0, H + .5, -.2), (0, H + .3, -.2)], [.03, .045, .055, .06, .02]), 'cab', col=0x1c1210, pelo=.2, k=.03, ru=.9); m.sim('pelo', lambda x: elipsoide(h + v(x * .13, -.12, .02), (.05, .06, .07)), 'cab', col=0x4a3228, pelo=.09, k=.03, ru=.9); m.sim('pelo', lambda x: elipsoide((x * .24, H + .6, .02), (.1, .06, .1)), 'tor', col=0x4a3228, pelo=.09, k=.03, ru=.9)
    ojos(m, h, .078, .035, .142, .027, 0xc8a020, 0x3a2620); hombrera(m, 1, 5, 1.05); return m

def zarza():
    m = Modelo('zarza'); H = 1.0; cu = H + .66; pi = 0x4a4a50
    def pin(V, N, c, J): s = (ss(-.02, .1, V[:, 2]) * ss(H + .75, H + .5, V[:, 1]) * ss(.2, .08, np.abs(V[:, 0])))[:, None]; return c * (1 - s * .6) + rgb(0x8a8880) * s * .6
    bestia(m, dict(H=H, A=.92, W=.82, S=.95, B=.88, AB=.95, P=.95, mu=1.05, CU=1.02, cu=cu, cz=.05, CA=.98, mano=1.08, piel=pi, claro=0x7a7872, oscuro=0x1e1e22, tela=(0x2e3038, 0x1a1c20), pinta=pin, botas=0, corto=1, pat='fieltro', ru=.8, bota=1.05, cic=[((-.05, H + .3, .16), (.1, H + .2, .15), .008)])); pecho_placa(m, 0x1e1a1a, 0); h = v(0, cu + .15, .1); c = dict(col=0x3e3e46, ru=.8, pat='fieltro'); m.hueso('mand', 'cab', h + v(0, -.045, .02))
    m.capa('pelo', .0125, 5200, pinta=lambda V, N, c, pe: (c * (1 - (b := (ss(-.0, -.05, V[:, 1] - h[1] + .02) * ss(-.02, .08, V[:, 2]))[:, None])) + rgb(0xa8a49a) * b, pe)); p = dict(col=0x45454e, k=.04, ru=.92)
    m.pon('pelo', elipsoide(h + v(0, .01, -.02), (.118, .118, .13)), 'cab', pelo=.045, **p); m.sim('pelo', lambda x: cono(h + v(x * .09, -.03, .0), h + v(x * .16, -.1, -.05), .06, .02), 'cab', pelo=.09, **p); m.pon('pelo', tubo([h + v(0, .05, -.12), (0, cu, -.09), (0, H + .54, -.14)], [.07, .085, .05]), 'cab', pelo=.13, **p); m.sim('pelo', lambda x: elipsoide((x * .15, cu - .04, -.02), (.09, .05, .07)), 'tor', pelo=.1, **p)
    m.pon('piel', elipsoide(h + v(0, .0, .03), (.1, .09, .1)), 'cab', k=.03, **c); m.pon('piel', cono(h + v(0, -.012, .1), h + v(0, -.035, .27), .066, .038), 'cab', k=.03, **c); m.pon('piel', elipsoide(h + v(0, -.012, .292), (.03, .022, .02)), 'cab', k=.01, col=0x0c0a0c, ru=.18); m.sim('piel', lambda x: elipsoide(h + v(x * .058, .05, .088), (.045, .018, .04), rot(.2, x * .5, x * .5)), 'cab', k=.015, **c); m.sim('piel', lambda x: tubo([h + v(x * .03, .005, .14), h + v(x * .028, -.008, .24)], [.02, .016]), 'cab', k=.015, **c)
    m.pon('piel', cono(h + v(0, -.082, .04), h + v(0, -.105, .235), .05, .022), 'mand', k=.012, **c); fauces(m, h, .046, -.068, .17, .13, .026); dientes(m, h + v(0, -.056, .12), .042, .15, 13, .0075, .02, 'cab', 0, -1, 0xe8dcc0, (3,)); dientes(m, h + v(0, -.092, .11), .036, .135, 11, .007, .018, 'mand', 0, 1, 0xe8dcc0, (2,))
    for i, x in ((0, -1), (1, 1)): m.hueso(f'oreja{i}', 'cab', h + v(x * .07, .09, -.03))
    m.sim('pelo', lambda x: corta(casco(cono(h + v(x * .072, .09, -.03), h + v(x * .112, .25, -.045), .052, .008), .01), [((0, 0, 1), h[2] + .0)], .01), 'oreja#', pelo=.025, **(p | dict(k=.02))); ojos(m, h, .056, .022, .112, .0215, 0xf0c020, 0x1a1a1e)
    m.capa('trapo', .011, 2600, arrugas([((0, cu, 0), .2, (0, 1, 0))], .008)); m.pon('trapo', toro((0, cu + .0, .02), .118, .042, rot(.2)), 'tor', col=0x6a1418, pat='tela', ru=.95, k=.03); m.pon('trapo', tubo([(.09, cu - .02, -.1), (.13, cu - .16, -.2), (.12, cu - .34, -.22)], [.035, .05, .012]), 'tor', col=0x6a1418, pat='tela', ru=.95, k=.02)
    pts = [(0, H + .03, -.12), (0, H - .06, -.28), (0, H - .2, -.4), (0, H - .4, -.46)]; [m.hueso(f'cola{i}', f'cola{i-1}' if i else 'cad', pts[i]) for i in range(3)]; m.capa('pelocola', .015, 1800); rs = [.03, .055, .07, .015]; [m.pon('pelocola', cono(pts[i], pts[i + 1], rs[i], rs[i + 1]), f'cola{i}', col=0x3a3a42, pelo=.12, k=.05, ru=.9) for i in range(3)]; return m

def renata():
    m = Modelo('renata'); H = .92; cu = H + .7; pi = 0x4c5a38
    def pin(V, N, c, J): s = (ss(-.02, .07, V[:, 2]) * ss(.18, .06, np.abs(V[:, 0])))[:, None]; b = (ruido(V * v(3, 11, 3)) > .15)[:, None]; return np.where(b, c * .6, c) * (1 - s * .7) + rgb(0x9a9a6a) * s * .7
    bestia(m, dict(H=H, A=1.16, W=1.15, S=1.08, B=1.15, AB=1.2, P=1.3, mu=1.1, CU=1.75, cu=cu, cz=.09, T=1.08, J=.3, CA=1.15, mano=1.2, piel=pi, claro=0x8a8c60, oscuro=0x2e3822, tela=(0x3a3a2e, 0x26261e), botas=0, corto=1, bota=1.25, ru=.36, rel=.005, pinta=pin, cic=[])); pecho_placa(m, 0x2c241c); h = v(0, cu + .1, .16); c = dict(col=pi, ru=.36, pat='cuero'); m.hueso('mand', 'cab', h + v(0, -.04, .0))
    m.pon('piel', elipsoide(h, (.14, .11, .16)), 'cab', k=.06, **c); m.pon('piel', tubo([h + v(0, .0, .08), h + v(0, -.012, .24), h + v(0, -.014, .42), h + v(0, -.004, .5)], [.105, .076, .058, .06]), 'cab', k=.03, **c); m.sim('piel', lambda x: elipsoide(h + v(x * .028, .045, .505), (.026, .02, .028)), 'cab', k=.015, **c); m.sim('piel', lambda x: elipsoide(h + v(x * .03, .058, .52), (.009, .009, .014)), 'cab', col=0x0c0c08, k=.004, quita=True, tau=.004)
    m.sim('piel', lambda x: elipsoide(h + v(x * .072, .085, .06), (.05, .04, .065), rot(0, 0, x * .3)), 'cab', k=.02, **c); m.pon('piel', tubo([h + v(0, -.085, .02), h + v(0, -.115, .22), h + v(0, -.135, .46)], [.095, .064, .042]), 'mand', k=.012, **(c | dict(col=0x7a7c50))); fauces(m, h, .066, -.072, .27, .24, .03)
    for x in (-1, 1):
        for j in range(12): t = j / 11; w = .083 - .032 * t; z = .12 + t * .37; l = .03 + .018 * ((j * 7) % 3 == 0); m.pon('duro', cono(h + v(x * w, -.045, z), h + v(x * (w + .008), -.045 - l, z + .003), .0095, .001), 'cab', col=0xd8cc98, ru=.28, k=.001); m.pon('duro', cono(h + v(x * w * .86, -.1 - .02 * t, z - .012), h + v(x * (w * .86 + .012), -.068 - .02 * t, z - .01), .0085, .001), 'mand', col=0xd8cc98, ru=.28, k=.001)
    for j in range(15): t = j / 14; y, z = (h[1] + .12 - t * .45, h[2] - .1 - np.sin(min(1, t * 2) * 1.5) * .13) if t < .5 else (H + .57 - (t - .5) * 1.1, -.17 - .02 * np.sin(t * 9)); [m.pon('duro', cono((x * .05, y, z), (x * .06, y + .025, z - .055), .032, .004), 'cab' if t < .2 else 'tor', col=0x34402a, ru=.4, k=.01) for x in (-1, 1)]
    pts = [(0, H - .0, -.1), (0, H - .16, -.38), (0, H - .42, -.66), (0, H - .66, -.98), (0, H - .72, -1.3)]; [m.hueso(f'cola{i}', f'cola{i-1}' if i else 'cad', pts[i]) for i in range(4)]; m.capa('cola', .0135, 5500, lambda Q: ruido(Q * 26) * .005 + .004 * np.sin(Q[..., 2] * 70), lambda V, N, c, pe: (np.where((ruido(V * v(3, 5, 9)) > .1)[:, None], c * .62, c), pe)); rs = [.15, .115, .08, .045, .008]
    for i in range(4): m.pon('cola', cono(pts[i], pts[i + 1], rs[i], rs[i + 1]), f'cola{i}', **(c | dict(k=.05))); [m.pon('cola', cono(b := v(*pts[i]) * (1 - t) + v(*pts[i + 1]) * t + v(0, (rs[i] * (1 - t) + rs[i + 1] * t) * .85, 0), b + v(0, .06 - i * .008, -.03), .03, .004), f'cola{i}', **(c | dict(k=.01, col=0x34402a))) for t in (.1, .35, .6, .85)]
    ojos(m, h, .078, .084, .092, .028, 0xe8c010, 0x4a5636, 0, .55); return m

def armando():
    m = Modelo('armando'); H = .74; cu = H + .7; pi = 0x2c2a2c
    bestia(m, dict(H=H, A=1.62, W=1.4, S=1.55, B=1.8, AB=1.95, P=1.2, PZ=.06, L=1.3, mu=1.55, CU=1.9, cu=cu, cz=.12, T=1.06, J=.7, CA=1.4, mano=1.6, piel=pi, claro=0x383436, oscuro=0x161416, tela=(0x40443a, 0x282c24), garras=0, bota=1.25, ru=.42, venda=(1, 1), cic=[((-.25, H + .55, .4), (.0, H + .38, .42), .014)])); h = v(0, cu + .12, .24); c = dict(col=0x262426, ru=.4, pat='cuero'); m.hueso('mand', 'cab', h + v(0, -.06, .0))
    m.pon('piel', elipsoide(h, (.13, .14, .135)), 'cab', k=.05, **c); m.pon('piel', elipsoide(h + v(0, .062, .09), (.115, .032, .055)), 'cab', k=.02, **c); m.pon('piel', elipsoide(h + v(0, -.065, .115), (.1, .062, .085)), 'cab', k=.03, **c); m.pon('piel', elipsoide(h + v(0, -.012, .15), (.062, .032, .035)), 'cab', k=.015, **c); m.sim('piel', lambda x: elipsoide(h + v(x * .028, -.016, .178), (.017, .013, .022)), 'cab', col=0x080606, k=.006, quita=True, tau=.004); m.pon('piel', elipsoide(h + v(0, -.145, .085), (.09, .05, .085)), 'mand', k=.02, **c); fauces(m, h, .078, -.105, .13, .085, .034)
    m.sim('piel', lambda x: elipsoide(h + v(x * .14, .0, -.02), (.022, .045, .035)), 'cab', k=.01, **c); dientes(m, h + v(0, -.076, .09), .066, .092, 11, .011, .02, 'cab', 0, -1, 0xd8c898, (3,)); dientes(m, h + v(0, -.135, .08), .064, .086, 11, .0105, .018, 'mand', 0, 1, 0xd8c898, (2,))
    m.capa('pelo', .015, 5600, pinta=lambda V, N, c, pe: (c * (1 - (b := (ss(-.05, -.2, V[:, 2]) * ss(H + .1, H + .3, V[:, 1]))[:, None])) + rgb(0x8a8a90) * b, pe)); p = dict(col=0x161418, k=.05, ru=.88)
    m.pon('pelo', elipsoide(h + v(0, .1, -.04), (.115, .1, .12)), 'cab', pelo=.05, **p); m.pon('pelo', elipsoide((0, H + .52, -.12), (.32, .2, .16)), 'tor', pelo=.042, **p); m.pon('pelo', elipsoide((0, H + .22, -.12), (.2, .2, .09)), 'tor', pelo=.045, **p); m.sim('pelo', lambda x: elipsoide(m.J[0 if x < 0 else 1][0] + v(x * .03, .03, -.02), (.145, .15, .145)), 'brazo#', pelo=.04, **p)
    for i in (0, 1): s, E, Mn, d = m.J[i]; m.pon('pelo', cono(E - d * .06, E + d * .14, .088, .1), f'ante{i}', pelo=.042, **p)
    ojos(m, h, .046, .022, .112, .0225, 0xc04a10, 0x121012); cadena(m, [(-.3, H + .66, .16), (-.16, H + .54, .45), (0, H + .5, .48), (.16, H + .54, .45), (.3, H + .66, .16)], .022, 23, 'tor', OXI); return m

def risas():
    m = Modelo('risas'); H = .98; cu = H + .58; pi = 0x9a7a54
    def pin(V, N, c, J): g_ = ruido(V * 13 + 2) > .22; return np.where(g_[:, None], c * .3, c)
    bestia(m, dict(H=H, A=.84, W=.66, S=.86, B=.72, AB=.86, P=.78, mu=.98, CU=1.05, L=1.12, cu=cu, cz=.14, J=.95, CA=.9, mano=1.1, piel=pi, claro=0xb09468, oscuro=0x2a2018, tela=(0x4a3a2c, 0x2c241c), pinta=pin, pat='fieltro', ru=.75, corto=1, botas=0, venda=(1, 0), cic=[((-.08, H + .4, .2), (.09, H + .3, .18), .008)])); h = v(0, cu + .12, .24); c = dict(col=0x8a6c4a, ru=.75, pat='fieltro'); m.hueso('mand', 'cab', h + v(0, -.04, .02))
    m.pon('piel', elipsoide(h, (.105, .105, .12)), 'cab', k=.04, **c); m.pon('piel', cono(h + v(0, -.012, .08), h + v(0, -.03, .22), .072, .05), 'cab', k=.03, **(c | dict(col=0x33261c))); m.pon('piel', elipsoide(h + v(0, -.012, .25), (.038, .028, .022)), 'cab', k=.01, col=0x0c0808, ru=.2); m.sim('piel', lambda x: elipsoide(h + v(x * .055, .05, .085), (.042, .018, .04), rot(.2, x * .5, x * .3)), 'cab', k=.015, **c); m.sim('piel', lambda x: elipsoide(h + v(x * .07, -.02, .06), (.035, .035, .05)), 'cab', k=.02, **c); m.pon('piel', cono(h + v(0, -.095, .03), h + v(0, -.118, .19), .06, .036), 'mand', k=.012, **(c | dict(col=0x33261c))); fauces(m, h, .064, -.076, .14, .12, .034)
    dientes(m, h + v(0, -.052, .09), .06, .135, 15, .0085, .024, 'cab', 0, -1, 0xd0bc80, (4,)); dientes(m, h + v(0, -.106, .08), .055, .12, 13, .008, .022, 'mand', 0, 1, 0xd0bc80, (3,))
    for i, x in ((0, -1), (1, 1)): m.hueso(f'oreja{i}', 'cab', h + v(x * .08, .07, -.02))
    m.sim('piel', lambda x: corta(casco(elipsoide(h + v(x * .115, .13, -.02), (.06, .085, .035), rot(0, 0, -x * .45)), .008), [((0, 0, 1), h[2] - .0)], .01), 'oreja#', k=.015, **c); m.pon('duro', toro(h + v(.165, .15, -.02), .02, .004), 'cab', k=.001, **LAT)
    m.capa('pelo', .0125, 2800); m.pon('pelo', tubo([h + v(0, .1, .05), h + v(0, .11, -.08), (0, cu + .02, -.06), (0, H + .44, -.16), (0, H + .24, -.13)], [.022, .034, .04, .04, .012]), 'cab', col=0x2a1a12, pelo=.17, k=.03, ru=.9); ojos(m, h, .053, .024, .103, .023, 0xe8e030, 0x33261c); cadena(m, [(-.12, H + .62, .16), (0, H + .47, .25), (.12, H + .62, .16)], .013, 15, 'tor', LAT); hombrera(m, 1, 3, 1.2)
    pts = [(0, H + .02, -.1), (0, H - .08, -.24), (0, H - .28, -.3)]; [m.hueso(f'cola{i}', f'cola{i-1}' if i else 'cad', pts[i]) for i in range(2)]; m.capa('pelocola', .013, 700); [m.pon('pelocola', cono(pts[i], pts[i + 1], .022, .018), f'cola{i}', col=0x2a1a12, pelo=.09, k=.03, ru=.9) for i in range(2)]; return m

# ---- Plaga rival
def _rata(id, o, reina=0):
    m = Modelo(id); H = o['H']; cu = o['cu']; pi = o['piel']; bestia(m, o); cz = o['cz']; h = v(0, cu + .11, cz + .09); e = o.get('hz', 1.); c = dict(col=pi, ru=.5, pat='cuero'); m.hueso('mand', 'cab', h + v(0, -.04, .02)); R = lambda x, y, z: h + v(x, y, z) * e
    m.pon('piel', elipsoide(h, (.105 * e, .1 * e, .125 * e)), 'cab', k=.04, **c); m.pon('piel', cono(R(0, -.01, .07), R(0, -.045, .25), .074 * e, .03 * e), 'cab', k=.03, **c); m.pon('piel', elipsoide(R(0, -.036, .27), (.026 * e, .021 * e, .02 * e)), 'cab', k=.008, col=0x8a4a48, ru=.2); m.sim('piel', lambda x: elipsoide(R(x * .055, .046, .088), (.042 * e, .016 * e, .038 * e), rot(.2, x * .5, x * .5)), 'cab', k=.014, **c); m.pon('piel', cono(R(0, -.085, .03), R(0, -.105, .17), .05 * e, .024 * e), 'mand', k=.012, **c); fauces(m, h, .044 * e, -.074 * e, .13 * e, .1 * e, .026 * e)
    m.sim('duro', lambda x: tubo([R(x * .011, -.055, .235), R(x * .012, -.1, .24), R(x * .01, -.135, .215)], [.0125 * e, .012 * e, .005 * e], 7), 'cab', col=0xc8a040, ru=.3, k=.001); m.sim('duro', lambda x: tubo([R(x * .009, -.1, .165), R(x * .01, -.07, .185)], [.01 * e, .004 * e], 5), 'mand', col=0xc8a040, ru=.3, k=.001); dientes(m, R(0, -.058, .1), .04 * e, .08 * e, 9, .006 * e, .017 * e, 'cab')
    for i, x in ((0, -1), (1, 1)): m.hueso(f'oreja{i}', 'cab', R(x * .075, .07, -.03))
    mor = [((.75, .65, 0), .0)]; m.sim('piel', lambda x: corta(casco(elipsoide(R(x * .125, .12, -.035), (.072 * e, .08 * e, .02 * e), rot(0, 0, -x * .5)), .0065), [((0, 0, 1), R(0, 0, -.03)[2])] + ([((-.6, .8, 0), float(v(-.6, .8, 0) @ R(x * .125, .15, 0)))] if x < 0 else []), .008), 'oreja#', k=.01, **(c | dict(col=0x7a4a44)))
    pts = [(0, H - .0, -.1), (0, H - .18, -.3), (0, H - .45, -.46), (0, H - .66, -.72), (0, H - .7, -1.05)]; [m.hueso(f'cola{i}', f'cola{i-1}' if i else 'cad', pts[i]) for i in range(4)]; m.capa('cola', .01, 2200, lambda Q: .0035 * np.sin((Q[..., 1] - Q[..., 2]) * 150)); rs = [.04, .032, .024, .016, .004]; [m.pon('cola', cono(pts[i], pts[i + 1], rs[i] * e, rs[i + 1] * e), f'cola{i}', col=0x8a5a50, ru=.4, k=.02) for i in range(4)]
    ojos(m, h, .053 * e, .022 * e, .108 * e, .0215 * e, 0xd01808, 0x2a1a18); return m, h, R
def _pinrata(H):
    def pin(V, N, c, J): s = (ruido(V * 7 + 4) > .1)[:, None]; return np.where(s, c * .72, c)
    return pin
def rata():
    H = .88; m, h, R = _rata('rata', dict(H=H, A=.84, W=.7, S=.86, B=.76, AB=.9, P=.76, mu=1., L=1.08, cu=H + .54, cz=.13, J=.85, CU=.95, mano=1.08, piel=0x6e5c54, claro=0x8a746a, oscuro=0x3a2a26, tela=(0x33302c, 0x201e1c), botas=0, corto=1, pinta=_pinrata(H), venda=(0, 1), tpiel=14000, tduro=7000, cic=[((-.08, H + .4, .16), (.08, H + .32, .16), .008)]))
    m.capa('pelo', .0135, 2000); p = dict(col=0x2e2622, k=.03, ru=.9); m.pon('pelo', tubo([h + v(0, .07, .0), h + v(0, .02, -.12), (0, H + .5, -.12), (0, H + .2, -.12)], [.05, .06, .075, .02]), 'tor', pelo=.075, **p); hombrera(m, 0, 3, 1.25); return m
def lanzador():
    H = .9; m, h, R = _rata('lanzador', dict(H=H, A=.92, W=.86, S=.92, B=.86, AB=.95, P=.85, mu=.95, cu=H + .57, cz=.11, J=.7, CU=1., mano=1.1, piel=0x5a4e4c, claro=0x74645c, oscuro=0x2e2422, tela=(0x4a3420, 0x2a2018), pinta=_pinrata(H), venda=(1, 1), cvenda=0x5a4634, tpiel=14000, tduro=9000, cic=[]))
    m.capa('trapo', .012, 3600, arrugas([(tuple(h), .3, (0, 1, 0))], .01)); m.pon('trapo', corta(casco(elipsoide(h + v(0, .015, -.02), (.135, .145, .155)), .014), [((0, -.35, 1), .06 + float(v(0, -.35, 1) @ h))], .02), 'cab', col=0x3a1c18, pat='tela', ru=.95, k=.02); m.pon('trapo', toro((0, H + .56, .03), .15, .045, rot(.3)), 'tor', col=0x3a1c18, pat='tela', ru=.95, k=.03)
    for x in (-.12, 0, .12): m.capa('vidrio', .008, 1800); b = v(x, H + .1, .16); m.pon('vidrio', cilindro(b, .028, .055, .012), 'cad', col=0x2a3a1c, ru=.08, k=.006); m.pon('vidrio', cilindro(b + v(0, .075, 0), .012, .028, .004), 'cad', col=0x2a3a1c, ru=.08, k=.015); m.pon('vidrio', elipsoide(b + v(0, .115, 0), (.014, .022, .014)), 'cad', col=0xb8a88a, ru=.95, k=.004)
    return m
def baronesa():
    H = .9; cu = H + .72; m, h, R = _rata('baronesa', dict(H=H, A=1.6, W=1.75, S=1.5, B=1.65, AB=1.7, P=1.5, PZ=.13, mu=1.25, L=1.15, cu=cu, cz=.16, J=.75, CU=1.9, T=1.06, CA=1.4, mano=1.5, hz=1.45, piel=0x7a5c56, claro=0x9a7a70, oscuro=0x3a2624, tela=(0x3a1820, 0x24100f), pinta=_pinrata(H), venda=(1, 1), botas=0, corto=1, bota=1.4, tduro=17000, cic=[((-.25, H + .5, .35), (.1, H + .36, .4), .016), ((.2, H + .3, .35), (.05, H + .12, .38), .014)])); pecho_placa(m, 0x2a1816)
    for i in range(9): a = np.pi * (.5 + (i - 4) / 8 * 1.5) ; b = h + v(np.cos(a) * .15, .12, np.sin(a) * .13 - .03); l = .17 + .07 * (i % 2); m.pon('duro', cono(b, b + v(np.cos(a) * .05, l, np.sin(a) * .05), .019, .002), 'cab', **(ACE | dict(k=.004)))
    m.pon('duro', toro(h + v(0, .115, -.03), .148, .018, None, (1., .9)), 'cab', **(LAT | dict(k=.006))); m.capa('pelo', .016, 5200); p = dict(col=0x241c1c, k=.05, ru=.9); m.pon('pelo', toro((0, H + .66, .0), .26, .085, rot(.25), (1.2, .9)), 'tor', pelo=.17, **p); m.pon('pelo', elipsoide((0, H + .45, -.2), (.3, .26, .12)), 'tor', pelo=.14, **p); hombrera(m, 0, 6); hombrera(m, 1, 6); cadena(m, [(-.3, H + .5, .3), (-.1, H + .32, .46), (.12, H + .3, .47), (.3, H + .16, .36)], .024, 19, 'tor'); return m
def bruto():
    m = Modelo('bruto'); H = .86; cu = H + .64; pi = 0x7a6a5e
    bestia(m, dict(H=H, A=1.55, W=1.55, S=1.48, B=1.6, AB=1.6, P=1.4, PZ=.1, mu=1.3, CU=2., cu=cu, cz=.08, J=.35, CA=1.35, mano=1.35, piel=pi, claro=0xa08a7a, oscuro=0x3a3028, tela=(0x2e2a26, 0x1c1a18), garras=0, bota=1.25, tpiel=15000, tduro=13000, cic=[((-.2, H + .5, .33), (.1, H + .4, .36), .014)])); h = v(0, cu + .13, .16); c = dict(col=pi, ru=.5, pat='cuero'); m.hueso('mand', 'cab', h + v(0, -.05, .0))
    m.pon('piel', elipsoide(h, (.16, .145, .15)), 'cab', k=.05, **c); m.pon('piel', elipsoide(h + v(0, -.045, .13), (.115, .07, .075)), 'cab', k=.03, **c); m.sim('piel', lambda x: elipsoide(h + v(x * .085, -.095, .11), (.062, .075, .07)), 'cab', k=.02, **c); m.pon('piel', elipsoide(h + v(0, -.015, .2), (.045, .03, .025)), 'cab', k=.01, col=0x100c0c, ru=.2); m.pon('piel', elipsoide(h + v(0, -.145, .105), (.115, .05, .1)), 'mand', k=.02, **c); fauces(m, h, .092, -.115, .14, .085, .028); m.sim('piel', lambda x: elipsoide(h + v(x * .145, .1, -.01), (.05, .06, .03), rot(0, 0, -x * .8)), 'cab', k=.015, **c)
    dientes(m, h + v(0, -.13, .09), .092, .1, 11, .012, .026, 'mand', 0, 1, 0xd0bc88, (2,)); dientes(m, h + v(0, -.095, .09), .09, .1, 9, .01, .018, 'cab')
    m.pon('duro', corta(casco(elipsoide(h + v(0, .025, .01), (.172, .155, .175)), .011), [((0, -1, 0), -(h[1] + .005)), ((0, 0, -1), .1)], .01), 'cab', **(OXI | dict(k=.006))); m.sim('duro', lambda x: caja(h + v(x * .066, .04, .17), (.034, .012, .05), .006, rot(0, 0, x * .3)), 'cab', quita=True, col=0x100808, k=.004); [m.pon('duro', cono(h + v(0, .16 - abs(i) * .02, .09 - (i + 1) * .08), h + v(0, .25 - abs(i) * .02, .08 - (i + 1) * .1), .02, .002), 'cab', **(ACE | dict(k=.005))) for i in range(-1, 2)]
    m.pon('duro', toro((0, cu + .0, .05), .185, .03, rot(.25)), 'tor', **(CUE | dict(k=.01)))
    for i in range(14): a = i / 14 * 6.283; b = v(0, cu, .05) + rot(.25) @ v(np.cos(a) * .21, 0, np.sin(a) * .21); m.pon('duro', cono(b, b + rot(.25) @ v(np.cos(a) * .06, .01, np.sin(a) * .06), .014, .002), 'tor', **(ACE | dict(k=.003)))
    m.capa('trapo', .0125, 4200, arrugas([((0, H, .2), .3, (1, .3, 0))], .008), lambda V, N, c, pe: (c * (1 - (s := ss(.0, .35, ruido(V * 6 + 9) + .25)[:, None])) + rgb(0x4a0c0c) * s, pe)); fz = lambda e: (lambda P: smin(elipsoide((0, H + .4, .02), (.215 * 1.55, .235, .15 * 1.55))[0](P), elipsoide((0, H + .15, .05), (.27, .3, .3))[0](P), .1) - e); m.pon('trapo', corta(casco((fz(.045), v(0, H + .2, .1), .6), .011), [((0, 1, 0), H + .46), ((0, 0, -1), -.12), ((0, -1, 0), -(H - .1))], .02), 'panza', col=0xb0a088, pat='cuero', ru=.6, k=.01); m.pon('trapo', caja((0, H - .16, .27), (.19, .17, .012), .01, rot(-.05)), 'cad', col=0xb0a088, pat='cuero', ru=.6, k=.03); hombrera(m, 0, 5); ojos(m, h, .066, .038, .118, .024, 0xd81808, 0x3a3028); return m
LUCHA = ['facundo', 'brigida', 'zarza', 'renata', 'armando', 'risas', 'rata', 'lanzador', 'bruto', 'baronesa']
