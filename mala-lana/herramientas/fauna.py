from escultor import *
X90 = rot(np.pi / 2); Z90 = rot(0, 0, np.pi / 2)


def escarabajo():
    m = Modelo('escarabajo'); m.hueso('q', 'raiz', (0, .6, 0)); m.hueso('cab', 'q', (0, .62, .5)); ve, vo, ne = 0x23281a, 0x181c12, 0x0e0b0a
    def pin(V, N, c, pe):
        a = V[:, 0]; cos = (np.abs(np.abs(a) - .3) < .012) & (np.sin(V[:, 2] * 46) > -.2) & (V[:, 1] > .5); c = np.where(cos[:, None], c * .3, c)
        cam = ruido(V * v(4, 4, 4) + 3) > .12; return np.where((cam & ~cos & (c[:, 1] > c[:, 0] * 1.05))[:, None], c * .62, c), pe
    m.capa('capa', .012, 6500, pinta=pin)
    for i, x in ((0, -1), (1, 1)):
        m.hueso(f'capa{i}', 'q', (x * .1, .95, .16)); R = rot(.06, 0, x * -.05)
        m.pon('capa', corta(casco(elipsoide((x * .035, .6, -.2), (.54, .47, .68), R), .022), [((-x, 0, 0), -.016), ((0, -1, 0), -.42), ((0, 0, 1), .22)], .02), f'capa{i}', col=ve, ru=.32, me=.25, k=.01)
    m.capa('cuerpo', .0125, 9500); c = dict(k=.06, ru=.55)
    m.pon('cuerpo', elipsoide((0, .52, -.16), (.42, .3, .58)), 'q', col=0x3a1614, pat='cuero', **c)
    for z in np.linspace(-.6, .2, 6): m.pon('cuerpo', toro((0, .5, z), .33 * np.sqrt(max(.1, 1 - ((z + .16) / .62) ** 2)), .035, X90, (1.15, .8)), 'q', col=0x4a1e18, pat='cuero', k=.03, ru=.7)
    m.pon('cuerpo', elipsoide((0, .66, .3), (.45, .37, .24)), 'q', col=vo, **(c | dict(ru=.3))); m.pon('cuerpo', cono((0, .98, .32), (0, 1.16, .52), .09, .03), 'q', col=ne, k=.05, ru=.25)
    m.pon('cuerpo', toro((0, .66, .47), .31, .04, X90, (1.15, 1.)), 'q', col=0xb08a55, pat='cuero', k=.02, ru=.5)
    h = v(0, .62, .64); m.pon('cuerpo', elipsoide(h, (.27, .25, .22)), 'cab', col=0x3a4424, k=.05, ru=.4); m.sim('cuerpo', lambda x: elipsoide(h + v(x * .1, -.1, .13), (.13, .09, .1)), 'cab', col=0x3a2018, pat='cuero', k=.05, ru=.7)
    m.sim('cuerpo', lambda x: tubo([h + v(x * .1, -.14, .16), h + v(x * .2, -.16, .3), h + v(x * .06, -.17, .4)], [.055, .045, .012]), 'cab', col=ne, k=.02, ru=.22)
    m.capa('cosas', .0105, 9000); g = h + v(0, .1, -.02)
    m.pon('cosas', corta(casco(elipsoide(g, (.3, .28, .27)), .02), [((0, -1, 0), -.76)], .012), 'cab', col=0xaab2ba, me=1., ru=.32, k=.01); m.pon('cosas', toro(g + v(0, .045, 0), .285, .026, None, (1.02, .92)), 'cab', col=0xaab2ba, me=1., ru=.28, k=.012)
    for i in range(12): a = i * np.pi / 6; [m.pon('cosas', elipsoide(g + v(np.cos(a + j * .26) * .3 * q, .28 * np.sqrt(1 - q * q) + .02, np.sin(a + j * .26) * .27 * q), (.02,) * 3), 'cab', col=0x4a4e54, me=.6, ru=.6, k=.006, quita=True) for j, q in ((0, .86), (1, .66))]
    m.pon('cosas', tubo([h + v(0, .14, .2), h + v(0, .26, .4), h + v(0, .5, .55), h + v(0, .76, .5)], [.075, .066, .045, .008], 18), 'cab', col=0xdfe6f0, me=1., ru=.18, k=.02); m.pon('cosas', toro(h + v(0, .2, .3), .075, .022, rot(.9)), 'cab', col=0x5a0c10, pat='cuero', ru=.8, k=.006)
    for k, z in enumerate((.24, -.12, -.46)):
        for i, x in ((0, -1), (1, 1)):
            b = f'pata{k * 2 + i}'; m.hueso(b, 'q', (x * .34, .46, z)); s = (.12, 0, -.14)[k]
            m.pon('cosas', tubo([(x * .3, .46, z), (x * .56, .62, z + s), (x * .68, .32, z + s * 1.6), (x * .7, .1, z + s * 1.8)], [.075, .066, .05, .05], 14), b, col=ne, k=.01, ru=.3); m.pon('cosas', elipsoide((x * .71, .065, z + s * 1.8 + .05), (.085, .065, .13)), b, col=0x5a3a24, pat='cuero', k=.03, ru=.5)
    m.ojos = [(h + v(-.115, .0, .178), .05), (h + v(.115, .0, .178), .05)]; m.dat['ojo'] = dict(iris=0xffa010, parp=0x3a4424, ab=.2, ceja=ne, cejaG=.3); return m

def avispa():
    m = Modelo('avispa'); m.hueso('q', 'raiz', (0, 0, 0)); m.hueso('cab', 'q', (0, .1, .2)); m.hueso('abd', 'q', (0, -.06, -.12)); h = v(0, .15, .3); am, ne = 0x9a5a10, 0x0e0a08; A = [(0, -.02, -.08), (0, -.08, -.32), (0, -.32, -.46), (0, -.56, -.34), (0, -.68, -.14)]
    def ban(V, N, c, pe): t = np.arctan2(V[:, 1] + .3, -(V[:, 2] + .16)); return np.where(((np.sin(t * 9.5) > .05) & (V[:, 2] < -.08))[:, None], rgb(ne), c), pe
    m.capa('cuerpo', .0095, 7500, pinta=ban); m.pon('cuerpo', tubo(A, [.1, .19, .215, .16, .05], 20), 'abd', col=am, pat='cuero', k=.03, ru=.55)
    m.capa('pelo', .0125, 3000); m.pon('pelo', elipsoide((0, .03, .04), (.22, .21, .2)), 'q', col=0x3a2410, pelo=.11, k=.05, ru=.9); m.pon('pelo', toro((0, .07, .15), .16, .05, rot(np.pi / 2 - .2)), 'q', col=0x3a2412, pelo=.12, k=.03, ru=.9)
    m.capa('piel', .0085, 8000); c = dict(k=.03, ru=.4)
    m.pon('piel', elipsoide(h, (.215, .225, .19)), 'cab', col=am, pat='cuero', **c); m.pon('piel', elipsoide(h + v(0, -.12, .1), (.13, .09, .1)), 'cab', col=0x6a4018, pat='cuero', **c)
    m.sim('piel', lambda x: tubo([h + v(x * .07, -.16, .15), h + v(x * .12, -.21, .25), h + v(x * .02, -.24, .3)], [.034, .028, .008]), 'cab', col=ne, **(c | dict(k=.01)))
    for i, x in ((0, -1), (1, 1)):
        m.hueso(f'ant{i}', 'cab', h + v(x * .08, .19, .06)); m.pon('piel', tubo([h + v(x * .07, .17, .06), h + v(x * .12, .34, .12), h + v(x * .22, .36, .26)], [.02, .016, .024]), f'ant{i}', col=ne, **c)
        m.hueso(f'pata{i}', 'q', (x * .12, -.12, .1))
        for z, l in ((.12, 1.), (-.02, 1.15)): m.pon('piel', tubo([(x * .12, -.1, z), (x * .27, -.17, z + .06), (x * .25, -.17 - .2 * l, z + .06), (x * .2, -.17 - .3 * l, z + .12)], [.034, .03, .022, .03]), f'pata{i}', col=ne, **(c | dict(k=.01)))
        m.pon('piel', toro(h + v(x * .1, .05, .165), .102, .02, rot(np.pi / 2, x * .3)), 'cab', col=0x4a4038, me=1., ru=.25, k=.004)
    m.capa('gorro', .0095, 5000); g = h + v(0, .06, -.03); q = dict(col=0x2a1c14, pat='cuero', ru=.5)
    m.pon('gorro', corta(casco(elipsoide(g, (.235, .235, .215)), .018), [((0, -.7, 1), .02)], .015), 'cab', k=.01, **q); m.sim('gorro', lambda x: elipsoide(g + v(x * .225, -.08, .02), (.045, .1, .075)), 'cab', k=.02, **q); m.pon('gorro', toro(g, .242, .014, rot(-.42), (1., .93)), 'cab', col=0x2a1a14, pat='cuero', ru=.5, k=.004)
    m.capa('aguja', .008, 1600); m.pon('aguja', cono((0, -.68, -.16), (0, -.72, .62), .034, .004), 'abd', col=0xe8eef6, me=1., ru=.12, k=.004); m.pon('aguja', toro((0, -.685, -.1), .045, .018, X90), 'abd', col=0xf4b83a, me=1., ru=.2, k=.004)
    m.ojos = [(h + v(-.1, .05, .158), .056), (h + v(.1, .05, .158), .056)]; m.dat['ojo'] = dict(iris=0xd02010, parp=0x4a2c0c, ab=.24, ceja=ne, cejaG=.24); return m
