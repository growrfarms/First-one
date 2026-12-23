from escultor import *

def pliegues(focos, amp=.007):
    """Arrugas de tela en anillos alrededor de articulaciones, más ondulación suave."""
    def f(P):
        d = ruido(P * 7) * .006
        for c, r, eje in focos:
            q = P - v(*c); w = np.exp(-(q * q).sum(-1) / (r * r)); t = q @ v(*eje)
            d = d + amp * w * np.sin(t * 95 + 3.2 * ruido(P * 9) + 2 * ruido(P * 21 + 5))
        return d
    return f

def cuerpo(m, o):
    """Cuerpo de soldado: pantalón, botas, chaqueta, chaleco, cinturón, mochila y manos."""
    H, AN, PA, BR = o['H'], o.get('an', 1.), o.get('panza', 1.), o.get('brazo', 1.); tel, osc, cla = o['tela']; piel = o['piel']; pelo = o.get('pelo', 0); cu, cu2 = 0x5a3a24, 0x33231a
    px = .15 * AN; hz = .0; K = (px * 1.05, H * .54, .03); T = (px * 1.1, .13, -.01); hs = H + .5; sx = .27 * AN; du = v(.74, -.67, .0); la, lb = .235, .225
    m.hueso('cad', 'raiz', (0, H, 0)); m.hueso('tor', 'cad', (0, H + .07, 0)); m.hueso('panza', 'tor', (0, H + .26, 0)); m.hueso('cab', 'tor', (0, o['cuello'], o.get('cz', 0)))
    J = {}
    for i, x in ((0, -1), (1, 1)):
        S = v(x * sx, hs, 0); d = du * v(x, 1, 1); E = S + d * la * BR; Mn = E + d * lb * BR; J[i] = (S, E, Mn, d)
        m.hueso(f'brazo{i}', 'tor', S); m.hueso(f'ante{i}', f'brazo{i}', E); m.hueso(f'mano{i}', f'ante{i}', Mn)
        m.hueso(f'muslo{i}', 'cad', (x * px, H - .01, 0)); m.hueso(f'cani{i}', f'muslo{i}', (x * K[0], K[1], K[2])); m.hueso(f'pie{i}', f'cani{i}', (x * T[0], T[1], T[2]))
    foc = [((x * K[0], K[1], K[2]), .1, (0, 1, 0)) for x in (-1, 1)] + [((x * T[0], .27, 0), .07, (0, 1, 0)) for x in (-1, 1)] + [(tuple(J[i][1]), .1, tuple(J[i][3])) for i in (0, 1)] + [(tuple(J[i][2] - J[i][3] * .05), .06, tuple(J[i][3])) for i in (0, 1)] + [((0, H + .09, 0), .2, (0, 1, 0))]
    m.capa('ropa', .0115, o.get('triropa', 13000), pliegues(foc))
    r = .125 * AN ** .7; c = dict(pat='camu', ru=.92, k=.05)
    # Pantalón
    m.pon('ropa', elipsoide((0, H + .02, -.005), (.27 * AN, .17, .22 * PA ** .5)), 'cad', col=tel, **c)
    m.sim('ropa', lambda x: cono((x * px, H - .02, 0), (x * K[0], K[1], K[2]), r * 1.08, r * .93), 'muslo#', col=tel, **c)
    m.sim('ropa', lambda x: cono((x * K[0], K[1], K[2]), (x * T[0], .23, -.005), r * .92, r * .86), 'cani#', col=tel, **c)
    m.sim('ropa', lambda x: toro((x * T[0], .225, -.005), r * .72, .035), 'cani#', col=tel, **c)
    # Chaqueta
    m.pon('ropa', elipsoide((0, H + .235, .015 * PA), (.285 * AN * PA ** .6, .25, .235 * PA)), 'panza', col=tel, **c)
    m.pon('ropa', elipsoide((0, H + .44, 0), (.26 * AN, .2, .195 * PA ** .4)), 'tor', col=tel, **c)
    for i in (0, 1):
        S, E, Mn, d = J[i]; rb = .092 * BR ** 1.4
        m.pon('ropa', elipsoide(S, (rb * 1.25,) * 3), f'brazo{i}', col=tel, **c); m.pon('ropa', cono(S, E, rb * 1.1, rb * .98), f'brazo{i}', col=tel, **c); m.pon('ropa', cono(E, Mn - d * .05, rb * 1., rb * .86), f'ante{i}', col=tel, **c)
        ry = rot(0, 0, float(np.arctan2(-d[0], d[1]))); m.pon('ropa', toro(Mn - d * .045, rb * .72, .032, ry), f'ante{i}', col=osc, **(c | dict(pat='punto')))
    m.pon('ropa', toro((0, o['cuello'] - .075, -.005), .125 * AN * o.get('col', 1), .045, rot(.12)), 'tor', col=osc, pat='punto', ru=.95, k=.03)
    # Equipo
    m.capa('equipo', .0085, o.get('triequipo', 12000))
    q = dict(k=.008); fx = lambda y, x=0: .235 * PA * np.sqrt(max(.05, 1 - (x / (.285 * AN * PA ** .6)) ** 2 - ((y - H - .235) / .25) ** 2)) + .015 * PA
    ch = lambda g: casco((lambda P: smin(elipsoide((0, H + .235, .015 * PA), (.285 * AN * PA ** .6, .25, .235 * PA))[0](P), elipsoide((0, H + .44, 0), (.26 * AN, .2, .195 * PA ** .4))[0](P), .05) - .022, v(0, H + .32, 0), .42), g)
    m.pon('equipo', corta(ch(.02), [((0, 1, 0), H + .47), ((0, -1, 0), -(H + .17))], .02), 'panza', col=osc, pat='tela', ru=.88, **q)
    m.pon('equipo', corta(ch(.024), [((0, 1, 0), H + .13), ((0, -1, 0), -(H + .065))], .012), 'cad', col=cu, pat='cuero', ru=.5, **q)
    m.pon('equipo', caja((0, H + .098, fx(H + .1) + .035), (.055, .043, .018), .012), 'cad', col=0xe8b040, ru=.28, me=.95, **q); m.pon('equipo', caja((0, H + .098, fx(H + .1) + .05), (.03, .02, .012), .006), 'cad', col=cu2, ru=.5, **q)
    for x in (-.155, 0, .155):
        xx = x * AN; y = H + .255; z = fx(y, xx) + .052; R = rot(.02, x * 1.9); m.pon('equipo', caja((xx, y, z), (.062, .07, .036), .02, R), 'panza', col=cla, pat='tela', ru=.9, **q); m.pon('equipo', caja((xx, y + .045, z + .01), (.067, .034, .04), .018, R), 'panza', col=osc, pat='tela', ru=.9, **q); m.pon('equipo', elipsoide(v(xx, y + .025, z) + R @ v(0, 0, .05), (.012,) * 3), 'panza', col=0xe8b040, ru=.3, me=.9, **q)
    m.sim('equipo', lambda x: tubo([(x * .13 * AN, H + .45, fx(H + .42, .13 * AN) + .02), (x * .165 * AN, H + .62, .1), (x * .17 * AN, H + .655, -.02), (x * .16 * AN, H + .52, -.2)], [.03] * 4), 'tor', col=cu, pat='cuero', ru=.55, **q)
    if o.get('mochila', 1):
        zb = -.2 * PA ** .4 - .13; m.pon('equipo', caja((0, H + .33, zb), (.2 * AN, .2, .11), .075), 'tor', col=tel, pat='camu', ru=.92, **q); m.pon('equipo', caja((0, H + .46, zb - .005), (.21 * AN, .09, .12), .06), 'tor', col=osc, pat='tela', ru=.9, **q)
        m.pon('equipo', cilindro((0, H + .61, zb + .01), .078, .25 * AN, .03, rot(0, 0, np.pi / 2)), 'tor', col=cla, pat='punto', ru=.95, **q)
        m.sim('equipo', lambda x: toro((x * .13 * AN, H + .61, zb + .01), .078, .014, rot(0, 0, np.pi / 2)), 'tor', col=cu, pat='cuero', ru=.5, **q); m.sim('equipo', lambda x: caja((x * .1 * AN, H + .4, zb - .125), (.018, .12, .012), .008), 'tor', col=cu, pat='cuero', ru=.5, **q)
        m.sim('equipo', lambda x: caja((x * .1 * AN, H + .345, zb - .138), (.028, .024, .01), .006), 'tor', col=0xe8b040, ru=.3, me=.95, **q)
    me = v(.13 * AN, H + .4, .0); me[2] = fx(H + .4, .13 * AN) + .05; m.pon('equipo', cilindro(me - v(0, .02, 0), .03, .008, .005, rot(np.pi / 2)), 'panza', col=0xf0b840, ru=.25, me=1., **q); m.pon('equipo', caja(me + v(0, .03, -.002), (.022, .028, .006), .004), 'panza', col=0xd03038, pat='tela', ru=.8, **q)
    # Botas
    b = dict(pat='cuero', ru=.42); B = o.get('bota', 1.)
    m.sim('equipo', lambda x: cono((x * T[0], .24, -.01), (x * T[0], .11, -.005), .098 * B, .092 * B), 'pie#', col=cu, k=.03, **b)
    m.sim('equipo', lambda x: elipsoide((x * (T[0] + .008), .088, .1), (.107 * B, .088, .165 * B)), 'pie#', col=cu, k=.05, **b); m.sim('equipo', lambda x: elipsoide((x * T[0], .075, -.045), (.092 * B, .075, .085)), 'pie#', col=cu, k=.04, **b)
    m.sim('equipo', lambda x: toro((x * T[0], .245, -.01), .088 * B, .022), 'pie#', col=cu2, k=.01, **b)
    m.sim('equipo', lambda x: corta(elipsoide((x * (T[0] + .008), .03, .055), (.12 * B, .16, .225 * B)), [((0, 1, 0), .042), ((0, -1, 0), 0.)], .012), 'pie#', col=0x1c1512, ru=.85, k=.004)
    for j in range(3): m.sim('equipo', lambda x: tubo([(x * T[0] - .05, .165 + j * .032, .085 - j * .012), (x * T[0], .172 + j * .032, .102 - j * .014), (x * T[0] + .05, .165 + j * .032, .085 - j * .012)], [.009] * 3, 6), 'pie#', col=0xe8d8b0, ru=.9, k=.003)
    # Manos: puño abierto listo para empuñar
    m.capa('mano', .0085, o.get('trimano', 5000)); G = o.get('mano', 1.); g = o.get('guante', piel); mk = dict(col=g, k=.018, pat=o.get('patmano', 'liso'), ru=o.get('rumano', .7), pelo=0)
    for i, x in ((0, -1), (1, 1)):
        S, E, Mn, d = J[i]; fr = v(0, 0, 1); up = np.cross(d, fr) * x; up /= L(up); c0 = Mn + d * .045 * G
        W = lambda a, b, c: c0 + (d * a + up * b + fr * c) * G
        m.pon('mano', cono(Mn - d * .03, c0, .05 * G, .058 * G), f'mano{i}', **mk); m.pon('mano', elipsoide(W(.035, 0, 0), (.066 * G, .066 * G, .07 * G)), f'mano{i}', **mk)
        for f in (-1, 0, 1): m.pon('mano', tubo([W(.075, .0, f * .047), W(.135, -.012, f * .05), W(.15, -.062, f * .048), W(.108, -.092, f * .044)], [.031 * G, .03 * G, .029 * G, .027 * G], 10), f'mano{i}', **mk)
        m.pon('mano', tubo([W(.02, -.03, .06), W(.05, -.07, .088), W(.085, -.1, .062)], [.032 * G, .031 * G, .027 * G], 8), f'mano{i}', **mk)
    m.dat.update(H=H, brazo=[la * BR, lb * BR], pierna=[float(H - .01 - K[1]), float(K[1] - T[1])], tobillo=T[1], pecho=float(.2 * PA ** .7))
    return J

def boca(m, capa, pts, r=.014, col=0x3a1418, k=.012): m.pon(capa, tubo(pts, [r * .5] + [r] * (len(pts) - 2) + [r * .5], 16), 'cab', col=col, k=k, quita=True, ru=.4, tau=.006)

def facundo():
    m = Modelo('facundo'); H = .66; cu = 1.2
    cuerpo(m, dict(H=H, an=.98, tela=(0x74824a, 0x4a5730, 0xa39a5e), piel=0xf3e2c8, cuello=cu, guante=0x5a4632, patmano='cuero', rumano=.6))
    m.capa('pelo', .013, 5200); p = dict(col=0xf6e6cc, k=.07, ru=.9); h = v(0, cu + .4, .1)
    m.pon('pelo', tubo([(0, cu - .06, 0), (0, cu + .14, .01), (0, cu + .32, .05)], [.165, .135, .15]), 'cab', pelo=.13, **p)
    m.pon('pelo', elipsoide(h, (.215, .2, .205)), 'cab', pelo=.06, **p); m.sim('pelo', lambda x: elipsoide(h + v(x * .11, -.07, .1), (.1, .09, .1)), 'cab', pelo=.055, **p)
    m.pon('pelo', elipsoide(h + v(0, .19, .06), (.15, .08, .12)), 'cab', pelo=.16, **p)
    m.pon('pelo', elipsoide((0, H + .02, -.26), (.09, .1, .1)), 'cad', pelo=.12, **p)
    for i, x in ((0, -1), (1, 1)): m.hueso(f'oreja{i}', 'cab', h + v(x * .13, .15, -.05))
    m.sim('pelo', lambda x: tubo([h + v(x * .125, .13, -.05), h + v(x * .165, .26, -.05), h + v(x * .15, .4, -.02)], [.045, .062, .018]), 'oreja#', pelo=.03, **(p | dict(k=.03)))
    m.capa('piel', .0085, 5200); c = dict(col=0xf9ead6, k=.05, ru=.6, pat='fieltro')
    m.pon('piel', elipsoide(h + v(0, -.075, .2), (.128, .1, .15)), 'cab', **c); m.sim('piel', lambda x: elipsoide(h + v(x * .062, -.075, .305), (.07, .066, .062)), 'cab', **c); m.pon('piel', elipsoide(h + v(0, -.15, .25), (.08, .055, .095)), 'cab', **c)
    m.pon('piel', elipsoide(h + v(0, -.02, .345), (.052, .034, .034)), 'cab', col=0x4a2f30, k=.012, ru=.3)
    m.sim('piel', lambda x: elipsoide(h + v(x * .024, -.026, .378), (.012, .009, .012)), 'cab', col=0x1c0f10, k=.004, quita=True, tau=.004)
    m.pon('piel', tubo([h + v(0, -.05, .372), h + v(0, -.1, .366)], [.006, .006], 5), 'cab', col=0x7a4a44, k=.008, quita=True, tau=.004)
    boca(m, 'piel', [h + v(-.115, -.085, .27), h + v(-.07, -.122, .335), h + v(0, -.108, .36), h + v(.07, -.122, .335), h + v(.115, -.085, .27)], .012)
    m.sim('piel', lambda x: caja(h + v(x * .02, -.137, .345), (.018, .025, .008), .006), 'cab', col=0xfffaf0, k=.003, ru=.25)
    m.sim('piel', lambda x: tubo([h + v(x * .125, .15, -.012), h + v(x * .16, .26, .0), h + v(x * .15, .36, .0)], [.02, .036, .012]), 'oreja#', col=0xf0a898, k=.01, ru=.7)
    m.ojos = [(h + v(-.092, .045, .15), .088), (h + v(.092, .045, .15), .088)]; m.dat['ojo'] = dict(iris=0x8a5320, parp=0xdcbb94, ab=.22, ceja=0xb08a60)
    # Casco
    m.capa('gorro', .009, 5000); g = h + v(0, .1, -.05); R = rot(-.16)
    m.pon('gorro', corta(casco(elipsoide(g, (.245, .215, .25), R), .013), [(tuple(-R[:, 1]), float(-(R[:, 1] @ g) - .02))], .01), 'cab', col=0x74824a, pat='camu', ru=.85, k=.01)
    m.pon('gorro', toro(g + v(0, .02, 0), .25, .019, R, (.98, 1.)), 'cab', col=0x4a5730, pat='cuero', ru=.6, k=.012); m.pon('gorro', toro(g + v(0, .062, 0), .243, .012, R), 'cab', col=0x5a3a24, pat='cuero', ru=.5, k=.004)
    for j, x in enumerate((-.03, 0, .03)): m.pon('gorro', caja(g + v(x, .115, .235), (.009, .034, .006), .004, rot(-.35)), 'cab', col=0xf0b840, me=.9, ru=.3, k=.002)
    return m

def brigida():
    m = Modelo('brigida'); H = .6; cu = 1.12
    cuerpo(m, dict(H=H, an=1.28, panza=1.22, brazo=1.12, tela=(0xb98f58, 0x7a5a34, 0xdcc494), piel=0x7a5038, cuello=cu, guante=0x4a3222, patmano='cuero', rumano=.6, mano=1.18, bota=1.16, col=1.2))
    h = v(0, cu + .27, .05); m.capa('pelo', .013, 6000); p = dict(col=0x8a5a3e, k=.08, ru=.92)
    m.pon('pelo', elipsoide(h, (.285, .255, .255)), 'cab', pelo=.07, **p); m.pon('pelo', elipsoide((0, cu + .02, -.02), (.21, .17, .19)), 'cab', pelo=.09, **p); m.sim('pelo', lambda x: elipsoide(h + v(x * .17, -.1, .07), (.13, .11, .13)), 'cab', pelo=.09, **p)
    m.pon('pelo', tubo([h + v(0, .24, .05), h + v(0, .27, -.05), h + v(0, .2, -.19), h + v(0, .0, -.26), h + v(0, -.2, -.22)], [.045, .075, .08, .07, .05]), 'cab', col=0x2c1a14, pelo=.24, k=.03, ru=.9)
    for i, x in ((0, -1), (1, 1)): m.hueso(f'oreja{i}', 'cab', h + v(x * .2, .17, -.02))
    m.sim('pelo', lambda x: corta(elipsoide(h + v(x * .27, .23, -.02), (.085, .13, .05), rot(0, x * .3, -x * .75)), [((0, 0, 1), .06)], .02), 'oreja#', pelo=.045, **(p | dict(k=.03, col=0x6a4230)))
    m.capa('piel', .0085, 6500); c = dict(col=0xc08a72, k=.05, ru=.55, pat='fieltro')
    m.pon('piel', cono(h + v(0, -.045, .17), h + v(0, -.05, .33), .135, .115), 'cab', **c); m.pon('piel', elipsoide(h + v(0, -.135, .22), (.13, .07, .12)), 'cab', **c)
    m.pon('piel', cilindro(h + v(0, -.03, .375), .112, .03, .026, rot(np.pi / 2 - .12)), 'cab', col=0xe89a94, k=.02, ru=.32)
    m.sim('piel', lambda x: elipsoide(h + v(x * .042, -.028, .415), (.022, .032, .03)), 'cab', col=0x4a1c22, k=.012, quita=True, tau=.006)
    boca(m, 'piel', [h + v(-.165, -.1, .16), h + v(-.12, -.15, .27), h + v(0, -.158, .345), h + v(.12, -.15, .27), h + v(.165, -.1, .16)], .013)
    m.sim('piel', lambda x: tubo([h + v(x * .1, -.155, .3), h + v(x * .145, -.12, .345), h + v(x * .165, -.05, .36), h + v(x * .155, .005, .34)], [.03, .029, .021, .006]), 'cab', col=0xfff4dc, k=.004, ru=.22)
    m.sim('piel', lambda x: elipsoide(h + v(x * .29, .23, .04), (.05, .09, .024), rot(0, x * .3, -x * .75)), 'oreja#', col=0xd8948a, k=.01, ru=.7)
    m.ojos = [(h + v(-.098, .075, .195), .088), (h + v(.098, .075, .195), .088)]; m.dat['ojo'] = dict(iris=0x4a9a3a, parp=0x6e4632, ab=.22, ceja=0x2c1a14, cejaG=.27)
    m.capa('gorro', .009, 3600); R = rot(-.2); q = dict(col=0xd8262e, pat='tela', ru=.85, k=.012)
    m.pon('gorro', toro(h + v(0, .185, -.01), .25, .034, R, (1.03, .97)), 'cab', **q); m.pon('gorro', toro(h + v(0, .22, -.014), .228, .03, R, (1.03, .97)), 'cab', **q)
    m.pon('gorro', elipsoide(h + v(0, .06, -.29), (.05, .045, .04)), 'cab', **q); m.sim('gorro', lambda x: tubo([h + v(x * .02, .05, -.3), h + v(x * .1, -.06, -.36), h + v(x * .09, -.2, -.35)], [.03, .042, .03]), 'cab', **q)
    m.capa('pelocola', .012, 1200); m.hueso('cola0', 'cad', (0, H + .05, -.27)); m.pon('pelocola', tubo([(0, H + .05, -.26), (0, H + .11, -.35), (0, H + .04, -.41)], [.022, .02, .035]), 'cola0', col=0x4a2c20, pelo=.05, ru=.9)
    return m

def renata():
    m = Modelo('renata'); H = .62; cu = 1.12
    cuerpo(m, dict(H=H, an=.98, panza=1.02, brazo=1.04, tela=(0x4a80a8, 0x27465f, 0x9cc4d8), piel=0x5cc23e, cuello=cu, guante=0x6cd04a, rumano=.28, mano=1.2, bota=1.1, trimano=6000))
    h = v(0, cu + .22, .06); verde = 0x5cc23e; cl = 0xe6f0a8
    m.capa('piel', .0095, 13000, lambda P: ruido(P * 26) * .0022 * ss(-.1, .3, P[..., 1] - h[1] + .1), pinta=lambda V, N, c, pe: (c * (1 - .28 * ss(.62, .7, (ruido(V * 9 + 3) * .5 + .5))[:, None] * ss(0, .1, V[:, 1] - h[1])[:, None] * np.array([1.4, .6, 1.3])), pe))
    c = dict(ru=.26, k=.08)
    m.pon('piel', elipsoide(h, (.33, .215, .27)), 'cab', col=verde, **c); m.pon('piel', elipsoide(h + v(0, .1, -.05), (.24, .17, .22)), 'cab', col=verde, **c); m.pon('piel', elipsoide(h + v(0, -.085, .04), (.31, .14, .25)), 'cab', col=cl, **(c | dict(k=.03)))
    m.pon('piel', elipsoide((0, cu - .02, 0), (.17, .13, .15)), 'cab', col=cl, **c); m.sim('piel', lambda x: elipsoide(h + v(x * .155, .2, .08), (.135, .13, .125)), 'cab', col=verde, **(c | dict(k=.05)))
    boca(m, 'piel', [h + v(-.315, .015, .04), h + v(-.24, -.045, .17), h + v(-.09, -.062, .262), h + v(.05, -.055, .272), h + v(.24, -.02, .175), h + v(.325, .05, .04)], .013, 0x5a1a24)
    m.sim('piel', lambda x: elipsoide(h + v(x * .032, .062, .262), (.009, .007, .012)), 'cab', col=0x1f4a18, k=.006, quita=True, tau=.005); m.sim('piel', lambda x: elipsoide(h + v(x * .235, -.0, .15), (.055, .04, .04)), 'cab', col=0xf0906a, k=.05, ru=.35)
    m.ojos = [(h + v(-.155, .215, .125), .112), (h + v(.155, .215, .125), .112)]; m.dat['ojo'] = dict(iris=0xe8a818, parp=0x4aa834, ab=.2)
    m.capa('gorro', .009, 4600); g = h + v(.03, .285, -.07); R = rot(-.12, 0, .2)
    m.pon('gorro', toro(g, .155, .024, R), 'cab', col=0x4a2418, pat='cuero', ru=.5, k=.01); m.pon('gorro', elipsoide(g + R @ v(-.045, .045, 0), (.235, .062, .215), R), 'cab', col=0xc4263a, pat='fieltro', ru=.95, k=.03); m.pon('gorro', elipsoide(g + R @ v(-.05, .115, 0), (.014, .03, .014), R), 'cab', col=0xc4263a, pat='fieltro', k=.02)
    m.pon('gorro', cilindro(g + R @ v(.06, .035, .165), .032, .008, .006, R @ rot(np.pi / 2)), 'cab', col=0xf0b840, me=1., ru=.25, k=.002)
    return m

def zarza():
    m = Modelo('zarza'); H = .7; cu = 1.24
    cuerpo(m, dict(H=H, an=.84, panza=.86, brazo=1.0, tela=(0x6a5488, 0x342848, 0x9a86b4), piel=0xe8722c, cuello=cu, guante=0x2c2030, patmano='cuero', rumano=.55, mano=.98, bota=.95))
    h = v(0, cu + .25, .05); nar = 0xf07a28; cre = 0xfff4e2
    def pinta(V, N, c, pe):
        q = V - h; b = ss(.0, -.05, q[:, 1] + .02 - np.abs(q[:, 0]) * .35) * ss(-.14, .02, q[:, 2]) * (V[:, 1] < cu + .5); t = ss(.44, .5, q[:, 1]) * 0; o = ss(.27, .33, q[:, 1]) * (np.abs(q[:, 0]) > .06)
        c = c * (1 - b[:, None]) + rgb(cre) * b[:, None]; return c * (1 - o[:, None]) + rgb(0x2a1a18) * o[:, None], pe
    m.capa('pelo', .012, 7000, pinta=pinta); p = dict(col=nar, k=.06, ru=.9)
    m.pon('pelo', elipsoide(h, (.235, .205, .205)), 'cab', pelo=.055, **p); m.pon('pelo', cono((0, cu - .04, -.01), h, .1, .13), 'cab', pelo=.06, **p); m.sim('pelo', lambda x: cono(h + v(x * .14, -.05, .04), h + v(x * .25, -.1, .0), .1, .035), 'cab', pelo=.1, **p); m.pon('pelo', cono(h + v(0, -.03, .13), h + v(0, -.045, .27), .105, .062), 'cab', pelo=.022, **p)
    for i, x in ((0, -1), (1, 1)): m.hueso(f'oreja{i}', 'cab', h + v(x * .12, .14, -.03))
    m.sim('pelo', lambda x: corta(casco(cono(h + v(x * .125, .15, -.02), h + v(x * .19, .42, -.03), .095, .012), .012), [((0, 0, 1), h[2] + .02)], .01), 'oreja#', pelo=.035, **(p | dict(k=.03)))
    m.capa('piel', .008, 3000); c = dict(k=.03, ru=.6)
    m.pon('piel', elipsoide(h + v(0, -.03, .338), (.036, .028, .028)), 'cab', col=0x2a1a1e, k=.01, ru=.22); m.pon('piel', elipsoide(h + v(0, -.105, .2), (.068, .032, .1)), 'cab', col=cre, pat='fieltro', **c)
    m.pon('piel', elipsoide(h + v(0, -.06, .25), (.066, .046, .085)), 'cab', col=cre, pat='fieltro', **c)
    boca(m, 'piel', [h + v(-.075, -.05, .22), h + v(-.04, -.088, .29), h + v(0, -.078, .325), h + v(.045, -.082, .29), h + v(.085, -.035, .21)], .009)
    m.sim('piel', lambda x: elipsoide(h + v(x * .15, .25, -.035), (.05, .125, .016), rot(0, 0, -x * .22)), 'oreja#', col=0xffdcc4, k=.01, ru=.8, pat='fieltro')
    m.ojos = [(h + v(-.09, .045, .142), .083), (h + v(.09, .045, .142), .083)]; m.dat['ojo'] = dict(iris=0x2fb87c, parp=0xb8541c, ab=.24, ceja=0x3a2018)
    m.capa('gorro', .0095, 5200, lambda P: .008 * np.sin((P[..., 1] + .25 * np.abs(P[..., 0]) + .3 * ruido(P * 5) * .12) * 75)); q = dict(col=0x9a2850, pat='punto', ru=.95)
    m.pon('gorro', toro((0, cu + .02, .005), .15, .062, rot(.08)), 'tor', k=.03, **q); m.pon('gorro', toro((0, cu - .055, .015), .165, .055, rot(-.05)), 'tor', k=.03, **q); m.pon('gorro', tubo([(.09, cu - .05, .17), (.12, cu - .2, .24), (.1, cu - .34, .25)], [.05, .06, .045]), 'tor', k=.03, **q)
    m.hueso('cola0', 'cad', (0, H + .03, -.2)); pts = [(0, H + .03, -.18), (0, H - .02, -.36), (0, H + .1, -.54), (0, H + .34, -.6), (0, H + .56, -.52)]
    for i in range(1, 4): m.hueso(f'cola{i}', f'cola{i-1}', pts[i])
    m.capa('pelocola', .015, 3600, pinta=lambda V, N, c, pe: (lambda b: (c * (1 - b) + rgb(cre) * b, pe))(ss(H + .32, H + .4, V[:, 1] + .02 * np.sin(V[:, 0] * 60))[:, None])); rs = [.045, .085, .125, .135, .04]
    for i in range(4): m.pon('pelocola', cono(pts[i], pts[i + 1], rs[i], rs[i + 1]), f'cola{i}', col=nar, pelo=.15, k=.06, ru=.9)
    return m

def armando():
    m = Modelo('armando'); H = .58; cu = 1.08
    cuerpo(m, dict(H=H, an=1.12, panza=1.12, brazo=1.02, tela=(0x64787a, 0x2e3a3c, 0xa4b4b0), piel=0xd8a080, cuello=cu, cz=.07, guante=0xd8a080, rumano=.5, mano=1.12, bota=1.1, mochila=0))
    h = v(0, cu + .22, .13); pi = 0xe0aa88
    m.capa('caparazon', .011, 9000)
    for j in range(8):
        t = j / 7; y = H - .02 + t * .66; r = .4 - abs(t - .42) ** 1.6 * .3
        m.pon('caparazon', corta(casco(elipsoide((0, y, -.05), (r, .105, r * .9), rot(-.35 + t * .5)), .017), [((0, 0, 1), -.03 - .05 * abs(t - .5))], .02), 'tor', col=0xc08a5c if j % 2 else 0x9a6846, pat='cuero', ru=.38, k=.006)
    m.capa('piel', .009, 9500, lambda P: .004 * np.abs(np.sin(P[..., 1] * 60)) * ss(h[1] + .06, h[1] + .12, P[..., 1])); c = dict(col=pi, k=.06, ru=.5, pat='cuero')
    m.pon('piel', elipsoide(h, (.205, .195, .2)), 'cab', **c); m.pon('piel', cono((0, cu - .05, .03), h, .12, .13), 'cab', **c); m.pon('piel', cono(h + v(0, -.03, .1), h + v(0, -.045, .32), .12, .055), 'cab', **c); m.sim('piel', lambda x: elipsoide(h + v(x * .1, -.07, .08), (.09, .08, .1)), 'cab', **c)
    m.pon('piel', elipsoide(h + v(0, -.03, .37), (.045, .036, .032)), 'cab', col=0x8a4644, k=.015, ru=.28); m.sim('piel', lambda x: elipsoide(h + v(x * .017, -.03, .4), (.009, .008, .01)), 'cab', col=0x2a1214, k=.004, quita=True, tau=.004)
    boca(m, 'piel', [h + v(-.11, -.075, .17), h + v(-.06, -.118, .27), h + v(0, -.108, .33), h + v(.06, -.118, .27), h + v(.11, -.075, .17)], .01)
    for i, x in ((0, -1), (1, 1)): m.hueso(f'oreja{i}', 'cab', h + v(x * .14, .12, -.05))
    m.sim('piel', lambda x: corta(casco(cono(h + v(x * .14, .12, -.05), h + v(x * .27, .36, -.06), .05, .066), .012), [((0, 0, 1), h[2] - .03)], .01), 'oreja#', **(c | dict(k=.03))); m.sim('piel', lambda x: elipsoide(h + v(x * .215, .26, -.065), (.044, .12, .014), rot(0, 0, -x * .48)), 'oreja#', col=0xf0b0a0, k=.012, ru=.6)
    m.capa('pelo', .01, 1800); m.sim('pelo', lambda x: tubo([h + v(x * .01, -.068, .335), h + v(x * .06, -.085, .325), h + v(x * .125, -.075, .27)], [.02, .03, .01]), 'cab', col=0xf0ece4, pelo=.055, k=.015, ru=.9)
    m.ojos = [(h + v(-.088, .05, .145), .078), (h + v(.088, .05, .145), .078)]; m.dat['ojo'] = dict(iris=0x5a7aa8, parp=0xc08c6a, ab=.24, ceja=0xf0ece4, cejaG=.3)
    m.capa('gorro', .009, 5200); g = h + v(0, .125, -.035); R = rot(-.2); q = dict(col=0x70805e, ru=.42, me=.35)
    m.pon('gorro', corta(casco(elipsoide(g, (.232, .205, .238), R), .011), [(tuple(-R[:, 1]), float(-(R[:, 1] @ g) - .01))], .008), 'cab', k=.02, **q); m.pon('gorro', corta(cilindro(g + v(0, -.01, .0), .235, .03, .012, R, .3), [((0, 1, 0), 9)]), 'cab', k=.02, **q); m.pon('gorro', corta(elipsoide(g, (.215, .19, .22), R), [((0, 1, 0), g[1] + .05)], .01), 'cab', k=.01, col=0x2a2a24, quita=True, ru=.8, tau=.008)
    m.pon('gorro', toro(g + v(0, .045, 0), .222, .013, R), 'cab', col=0x5a3a24, pat='cuero', ru=.5, k=.004)
    for x in (-.032, .032): m.pon('gorro', caja(g + v(x, .1, .218), (.011, .036, .007), .004, rot(-.4)), 'cab', col=0xf0b840, me=1., ru=.25, k=.002)
    m.hueso('cola0', 'cad', (0, H - .02, -.3)); pts = [(0, H - .0, -.26), (0, H - .14, -.42), (0, H - .3, -.52), (0, H - .4, -.68)]
    for i in (1, 2): m.hueso(f'cola{i}', f'cola{i-1}', pts[i])
    m.capa('cola', .009, 2600, lambda P: .007 * np.sin((P[..., 1] - P[..., 2]) * 62))
    for i in range(3): m.pon('cola', cono(pts[i], pts[i + 1], .085 - i * .026, .059 - i * .024), f'cola{i}', col=0xb07c54, pat='cuero', ru=.42, k=.03)
    return m
