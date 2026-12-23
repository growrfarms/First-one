from escultor import *
TODOS = ['polilla', 'baronesa', 'tijera', 'metro', 'porfirio', 'abuela', 'cajero', 'a_alfileres', 'a_botones', 'a_pompon', 'a_aguja', 'a_ovillo', 'nube0', 'nube1']
X90 = rot(np.pi / 2); Z90 = rot(0, 0, np.pi / 2)

def _polilla(id, col, cla, osc, furia=0, sombrero=1, corona=0, esc=1.):
    m = Modelo(id); m.hueso('q', 'raiz', (0, 0, 0)); m.hueso('cab', 'q', (0, .06, .2)); h = v(0, .1, .3)
    for i, x in ((0, -1), (1, 1)): m.hueso(f'pata{i}', 'q', (x * .12, -.14, .12)); m.hueso(f'ant{i}', 'cab', h + v(x * .07, .22, .06))
    m.hueso('abd', 'q', (0, -.03, -.1))
    band = lambda V, N, c, pe: (np.where(((np.sin(V[:, 2] * 30 + V[:, 1] * 6) > .1) & (V[:, 2] < -.12))[:, None], rgb(osc), c), pe)
    m.capa('pelo', .0125, 5600, pinta=band); p = dict(k=.06, ru=.92)
    m.pon('pelo', tubo([(0, .0, .02), (0, -.04, -.2), (0, -.1, -.4), (0, -.2, -.54)], [.2, .23, .17, .05]), 'abd', col=col, pelo=.075, **p); m.pon('pelo', elipsoide((0, .02, .06), (.24, .23, .2)), 'q', col=cla, pelo=.15, **p)
    m.pon('pelo', elipsoide(h, (.255, .23, .215)), 'cab', col=col, pelo=.06, **p); m.sim('pelo', lambda x: elipsoide(h + v(x * .13, -.1, .08), (.115, .09, .11)), 'cab', col=cla, pelo=.07, **p)
    m.capa('piel', .0085, 4200); c = dict(k=.02, ru=.5)
    m.pon('piel', elipsoide(h + v(0, -.075, .2), (.085, .06, .05)), 'cab', col=cla, pat='fieltro', **c); boca(m, [h + v(-.06, -.085 + (.02 if not furia else -.025), .225), h + v(0, -.1, .25), h + v(.06, -.085 + (.02 if not furia else -.025), .225)], .012)
    m.pon('piel', tubo([h + v(0, -.055, .24), h + v(0, -.07, .29), h + v(0, -.12, .3), h + v(0, -.125, .265)], [.02, .018, .014, .01]), 'cab', col=osc, **c)
    for i, x in ((0, -1), (1, 1)):
        m.pon('piel', tubo([h + v(x * .06, .2, .04), h + v(x * .1, .35, .1), h + v(x * .22, .44, .2)], [.018, .013, .01]), f'ant{i}', col=osc, **c)
        for t in np.linspace(.25, 1, 7): b = h + v(x * (.07 + .15 * t * t), .22 + .22 * t, .06 + .14 * t); m.pon('piel', cono(b - v(0, 0, .06 * (1.2 - t * .6)), b + v(0, 0, .06 * (1.2 - t * .6)), .0065, .0065), f'ant{i}', col=osc, k=.008, ru=.6)
        for z in (.12, -.02): m.pon('piel', tubo([(x * .13, -.12, z), (x * .25, -.2, z + .05), (x * .2, -.33, z + .1), (x * .13, -.35, z + .15)], [.036, .027, .024, .03]), f'pata{i}', col=osc, pat='fieltro', **c)
    m.ojos = [(h + v(-.105, .045, .155), .1), (h + v(.105, .045, .155), .1)]; m.dat['ojo'] = dict(iris=0xff3a1c if furia else 0xc02e5c, parp=osc, ab=.26, ceja=osc, cejaG=.24)
    if sombrero:
        m.capa('gorro', .0085, 3000); g = h + v(0, .205, -.01); R = rot(-.12, 0, .1); q = dict(col=0x3a2c4a, pat='fieltro', ru=.9)
        m.pon('gorro', elipsoide(g + v(0, .08, 0), (.155, .115, .155), R), 'cab', k=.02, **q); m.pon('gorro', elipsoide(g + v(0, .01, .06), (.2, .02, .21), R), 'cab', k=.03, **q); m.pon('gorro', toro(g + v(0, .04, 0), .152, .018, R), 'cab', col=0xc42a38, pat='tela', ru=.8, k=.006); m.pon('gorro', elipsoide(g + v(0, .1, .148), (.035, .035, .014), R), 'cab', col=0xb070ff, ru=.3, k=.004)
    if corona:
        m.capa('gorro', .0085, 9000); g = h + v(0, .22, .0); o = dict(col=0xf4b83a, me=1., ru=.22)
        m.pon('gorro', casco(cilindro(g + v(0, .035, 0), .14, .045, .01, rb=.165), .009), 'cab', k=.01, **o); m.pon('gorro', toro(g - v(0, .005, 0), .142, .016), 'cab', k=.008, **o)
        for i in range(8): a = i * np.pi / 4; b = g + v(np.cos(a) * .16, .07, np.sin(a) * .16); m.pon('gorro', cono(b, b + v(np.cos(a) * .02, .1, np.sin(a) * .02), .03, .008), 'cab', k=.015, **o); m.pon('gorro', elipsoide(b + v(np.cos(a) * .024, .115, np.sin(a) * .024), (.019,) * 3), 'cab', col=(0xe02058, 0x30b8c0)[i % 2], ru=.08, k=.002)
        m.pon('gorro', elipsoide(g + v(0, .03, .158), (.026, .034, .014)), 'cab', col=0xe02058, ru=.06, k=.002)
        for i in range(17): a = np.pi * (-.12 + i / 16 * 1.24); b = v(np.cos(a) * .2, .0 - np.sin(a) * .13, .2 + np.sin(a) * .06); m.pon('gorro', elipsoide(b, (.026,) * 3), 'q', col=0xfff2e8, ru=.12, k=.002)
        m.capa('pelocuello', .014, 2400); m.pon('pelocuello', toro((0, .05, .09), .24, .06, rot(np.pi / 2 - .1)), 'q', col=0xfffaf2, pelo=.16, k=.03, ru=.9)
    return m
def boca(m, pts, r): m.pon('piel', tubo(pts, [r * .5] + [r] * (len(pts) - 2) + [r * .5], 14), 'cab', col=0x3a1020, k=.01, quita=True, ru=.4, tau=.006)
def polilla(): return _polilla('polilla', 0xb69aac, 0xf4e2ce, 0x5c4064)
def baronesa(): return _polilla('baronesa', 0xd8a8cc, 0xfff0e0, 0x6a2a5c, 1, 0, 1)
def cajero(): return _polilla('cajero', 0xa8a4c8, 0xf0ecf4, 0x46446a)

def tijera():
    m = Modelo('tijera'); C = v(0, 1.05, 0); m.hueso('q', 'raiz', (0, .1, 0)); ro = dict(col=0xe8402f, ru=.24, k=.03)
    m.capa('cuerpo', .0095, 9000)
    for i, x in ((0, -1), (1, 1)):
        z = x * .032; m.hueso(f'hoja{i}', 'q', (0, C[1], z)); b = f'hoja{i}'
        R = rot(0, 0, x * -.0); m.pon('cuerpo', corta(caja((x * .035, .55, z), (.075, .5, .02), .008), [((x * .985, -.17, 0), .055), ((-x * .97, -.24, 0), -.02)], .006), b, col=0xdfe6f0, me=1., ru=.2, k=.004)
        m.pon('cuerpo', tubo([(0, C[1], z), (x * .05, C[1] + .14, z), (x * .1, C[1] + .24, z)], [.062, .066, .06]), b, **ro); m.pon('cuerpo', toro((x * .185, C[1] + .43, z), .155, .056, X90, (.95, 1.2)), b, **ro)
    m.pon('cuerpo', cilindro(C, .062, .075, .015, X90), 'q', col=0xf4b83a, me=1., ru=.22, k=.003); m.pon('cuerpo', caja(C + v(0, 0, .076), (.042, .009, .008), .002), 'q', col=0x6a4a18, me=.8, ru=.4, k=.002)
    m.hueso('cab', 'q', (0, C[1] + .1, .05)); m.ojos = [(C + v(-.105, .17, .1), .1), (C + v(.105, .17, .1), .1)]; m.dat['ojo'] = dict(iris=0xe08a10, parp=0xb02a1c, ab=.06, ceja=0x5c1410, cejaG=.26)
    return m

def metro():
    m = Modelo('metro'); v0 = 0xc6cf72; m.hueso('cue', 'raiz', (0, .4, .55)); m.hueso('cab', 'cue', (0, 1.08, .72)); h = v(0, 1.2, .8)
    m.capa('piel', .013, 9000, lambda P: ruido(P * 22) * .004); c = dict(col=v0, k=.1, ru=.3)
    m.pon('piel', tubo([(0, .12, -.95), (0, .16, -.5), (0, .22, .05), (0, .24, .45)], [.05, .2, .29, .26]), 'raiz', **c); m.pon('piel', elipsoide((0, .06, -.05), (.36, .07, .85)), 'raiz', **c); m.pon('piel', tubo([(0, .25, .45), (0, .5, .68), (0, .85, .7), (0, 1.1, .75)], [.25, .21, .165, .17]), 'cue', **c)
    m.pon('piel', elipsoide(h, (.25, .225, .23)), 'cab', **c); m.sim('piel', lambda x: elipsoide(h + v(x * .13, -.07, .1), (.12, .1, .12)), 'cab', **(c | dict(col=0xdcd88e))); m.sim('piel', lambda x: tubo([h + v(x * .1, .15, .04), h + v(x * .125, .3, .08)], [.07, .06]), 'cab', **(c | dict(k=.04)))
    boca_ = [h + v(-.17, -.05, .15), h + v(-.09, -.115, .235), h + v(0, -.125, .26), h + v(.09, -.115, .235), h + v(.17, -.05, .15)]; m.pon('piel', tubo(boca_, [.008, .014, .015, .014, .008]), 'cab', col=0x5a2018, k=.012, quita=True, tau=.006)
    m.capa('pelo', .012, 1500); m.sim('pelo', lambda x: tubo([h + v(x * .01, -.05, .26), h + v(x * .1, -.065, .25), h + v(x * .19, -.015, .17)], [.028, .038, .012]), 'cab', col=0xf6f2ea, pelo=.05, k=.02, ru=.9)
    m.ojos = [(h + v(-.125, .36, .1), .115), (h + v(.125, .36, .1), .115)]; m.dat['ojo'] = dict(iris=0x7a5424, parp=0xaab458, ab=.12)
    m.capa('gorro', .011, 5200); g = h + v(0, .2, -.07); q = dict(col=0x3a3f58, pat='fieltro', ru=.9, k=.02); m.pon('gorro', cilindro(g + v(0, .13, 0), .125, .11, .03, rot(-.1), .14), 'cab', **q); m.pon('gorro', elipsoide(g + v(0, .02, 0), (.22, .02, .22), rot(-.1)), 'cab', **q); m.pon('gorro', toro(g + v(0, .055, 0), .13, .02, rot(-.1)), 'cab', col=0xf0c040, pat='tela', ru=.8, k=.005); m.pon('gorro', caja(g + v(.09, .12, .12), (.05, .034, .004), .003, rot(-.1, .6, -.2)), 'cab', col=0xfffaf0, ru=.8, k=.002)
    # Micrófono de ovillo
    m.pon('gorro', cono((.3, .62, 1.0), (.2, .86, 1.12), .022, .028), 'cue', col=0x2a2830, ru=.4, k=.01); m.pon('gorro', elipsoide((.17, .93, 1.155), (.065, .07, .065)), 'cue', col=0xe04858, pat='punto', ru=.95, k=.01)
    return m

def porfirio():
    m = Modelo('porfirio'); c0 = v(0, .66, 0); m.hueso('cab', 'raiz', (0, .66, .1)); rj = 0xe0343c
    def g(P):
        q = P - c0; a = np.arctan2(q[..., 0], q[..., 2]); r = np.hypot(q[..., 0], q[..., 2]); return .05 * (np.abs(np.cos(a * 4)) ** 9) * ss(.05, .4, r) + ruido(P * 6) * .008
    def pin(V, N, c, pe): a = np.arctan2(V[:, 0], V[:, 2]); s = ss(.965, .985, np.abs(np.cos(a * 4))) * (L(V - c0) > .45); return c * (1 - s[:, None]) + rgb(0xf0d8a0) * s[:, None], pe
    m.capa('cuerpo', .015, 11000, g, pin); m.pon('cuerpo', elipsoide(c0, (.72, .56, .68)), 'raiz', col=rj, pat='tela', ru=.88)
    m.capa('cosas', .012, 9000); m.sim('cosas', lambda x: elipsoide((x * .26, .08, .26), (.15, .085, .21)), 'raiz', col=0x8a5a38, pat='cuero', ru=.45, k=.03)
    m.sim('cosas', lambda x: elipsoide((x * .32, .5, .58), (.075, .055, .05)), 'raiz', col=0xf08078, pat='fieltro', ru=.9, k=.02); m.pon('cosas', elipsoide((0, .55, .69), (.06, .05, .05)), 'raiz', col=0xf2a040, pat='fieltro', k=.01)
    m.pon('cosas', tubo([(-.17, .46, .655), (-.08, .41, .685), (.08, .41, .685), (.17, .46, .655)], [.012, .018, .018, .012]), 'raiz', col=0x4a141c, k=.006, ru=.6)
    m.pon('cosas', elipsoide((0, 1.27, -.02), (.28, .09, .25), rot(0, 0, .12)), 'raiz', col=0xfffaf0, pat='tela', ru=.9, k=.02); m.pon('cosas', cilindro((0, 1.23, -.02), .2, .05, .02, rot(0, 0, .06)), 'raiz', col=0xfffaf0, pat='tela', ru=.9, k=.02); m.pon('cosas', caja((0, 1.25, .2), (.045, .015, .012), .004), 'raiz', col=0xe03038, k=.002); m.pon('cosas', caja((0, 1.25, .2), (.015, .045, .012), .004), 'raiz', col=0xe03038, k=.002)
    co = [0xf2b632, 0x35b8c8, 0xfff0dc, 0x8f5fd0, 0x4cc07a, 0xf0508a]
    for i in range(16):
        y = .82 - i / 16 * .75; a = i * 2.4 + .6; r = np.sqrt(1 - y * y); d = v(np.cos(a) * r, y, np.sin(a) * r)
        if d[2] > .5: continue
        b = c0 + d * v(.7, .54, .66); m.pon('cosas', cono(b, b + d * .3, .012, .012), 'raiz', col=0xdfe6f0, me=1., ru=.2, k=.002); m.pon('cosas', elipsoide(b + d * .33, (.055,) * 3), 'raiz', col=co[i % 6], ru=.14, k=.002)
    m.ojos = [(v(-.17, .72, .56), .145), (v(.17, .72, .56), .145)]; m.dat['ojo'] = dict(iris=0x3a8ac8, parp=0xc02a34, ab=.18, ceja=0xfff2e0, cejaG=.24); return m

def abuela():
    m = Modelo('abuela'); m.hueso('tor', 'raiz', (0, .6, 0)); m.hueso('cab', 'tor', (0, 1.28, .08)); h = v(0, 1.46, .16); ne = 0x5a4840; la = 0xfffaf0
    m.capa('ropa', .013, 8000, lambda P: .005 * np.sin(np.arctan2(P[..., 0], P[..., 2]) * 14) * ss(.7, .1, P[..., 1])); m.pon('ropa', cono((0, .08, 0), (0, .62, 0), .5, .34), 'raiz', col=0x4a78b0, pat='tela', ru=.9, k=.05); m.pon('ropa', corta(casco(cono((0, .08, .02), (0, .62, .02), .54, .38), .014), [((0, 0, -1), -.22), ((0, 1, 0), .66)], .02), 'raiz', col=0xfff4e4, pat='tela', ru=.9, k=.01)
    m.capa('pelo', .015, 6500); p = dict(col=la, k=.07, ru=.95); m.pon('pelo', elipsoide((0, .9, 0), (.4, .36, .34)), 'tor', pelo=.17, **p); m.pon('pelo', elipsoide(h + v(0, .15, -.07), (.24, .17, .21)), 'cab', pelo=.15, **p); m.sim('pelo', lambda x: tubo([(x * .33, 1.05, .05), (x * .43, .85, .2), (x * .3, .82, .42)], [.13, .115, .085]), 'tor', pelo=.09, **p)
    m.capa('piel', .0095, 7500); c = dict(col=ne, k=.05, ru=.62, pat='fieltro')
    m.pon('piel', elipsoide(h, (.19, .215, .19)), 'cab', **c); m.pon('piel', elipsoide(h + v(0, -.1, .14), (.125, .1, .13)), 'cab', **(c | dict(col=0x6e5a50))); m.pon('piel', elipsoide(h + v(0, -.07, .262), (.04, .026, .022)), 'cab', col=0x2a1a1c, k=.01, ru=.25)
    m.pon('piel', tubo([h + v(-.09, -.12, .22), h + v(-.04, -.15, .262), h + v(0, -.14, .27), h + v(.04, -.15, .262), h + v(.09, -.12, .22)], [.005, .009, .008, .009, .005]), 'cab', col=0x2a1014, k=.008, quita=True, tau=.005)
    m.sim('piel', lambda x: corta(elipsoide(h + v(x * .26, .03, -.02), (.15, .055, .07), rot(0, 0, -x * .4)), [((0, 0, 1), 9)]), 'cab', **c); m.sim('piel', lambda x: elipsoide((x * .24, .82, .48), (.075, .065, .08)), 'tor', **c); m.sim('piel', lambda x: elipsoide((x * .17, .05, .4), (.1, .06, .13)), 'raiz', col=0xd86a7a, pat='fieltro', ru=.95, k=.02)
    m.capa('cosas', .009, 9000); m.sim('cosas', lambda x: toro(h + v(x * .098, .02, .235), .092, .011, rot(np.pi / 2, x * .2)), 'cab', col=0xf4b83a, me=1., ru=.22, k=.006); m.pon('cosas', tubo([h + v(-.02, .035, .25), h + v(0, .045, .255), h + v(.02, .035, .25)], [.01] * 3, 5), 'cab', col=0xf4b83a, me=1., ru=.22, k=.006)
    m.pon('cosas', cono((-.32, .95, .4), (.16, .72, .74), .014, .012), 'tor', col=0xe8c890, pat='madera', ru=.4, k=.002); m.pon('cosas', cono((.32, .95, .4), (-.16, .72, .74), .014, .012), 'tor', col=0xe8c890, pat='madera', ru=.4, k=.002); m.sim('cosas', lambda x: elipsoide((x * .33, .955, .39), (.03,) * 3), 'tor', col=0xe04858, ru=.2, k=.002)
    m.pon('cosas', caja((0, .56, .62), (.17, .19, .022), .02, rot(-.12)), 'tor', col=0xe04858, pat='punto', ru=.95, k=.01); m.pon('cosas', caja((0, .5, .628), (.17, .03, .024), .02, rot(-.12)), 'tor', col=0xfff0dc, pat='punto', ru=.95, k=.004)
    m.pon('cosas', elipsoide(h + v(.05, .3, -.1), (.09, .08, .09)), 'cab', col=0x4a78b0, pat='punto', k=.01, ru=.95); m.ojos = [(h + v(-.085, .03, .14), .076), (h + v(.085, .03, .14), .076)]; m.dat['ojo'] = dict(iris=0x7a9a4a, parp=0x4a3a34, ab=.2, ceja=0xfffaf0, cejaG=.26); return m

# ---- Armas: eje +z hacia la boca. dat: agarres
AC, OR, MA, NE = dict(col=0xd8dee8, me=1., ru=.24), dict(col=0xf4b83a, me=1., ru=.24), dict(col=0xb06a34, pat='madera', ru=.42), dict(col=0x2c2a34, ru=.4)
def _arma(id, boca, at, de):
    m = Modelo(id); m.capa('cuerpo', .0075, 6500); m.dat.update(boca=boca, atras=at, delante=de); return m, lambda pr, d, k=.004: m.pon('cuerpo', pr, k=k, **d)
Hz = lambda r, l, z, y=0, x=0, rb=None, ro=.008: cilindro((x, y, z), r, l / 2, ro, X90, rb)
VE = dict(col=0x5a6e42, ru=.4); CU = dict(col=0x6a4428, pat='cuero', ru=.5)
def a_alfileres():
    m, p = _arma('a_alfileres', .8, (0, -.13, -.1), (0, -.07, .34)); p(caja((0, .02, .04), (.062, .085, .24), .035), VE); p(caja((0, .1, .0), (.03, .025, .2), .012), NE); p(Hz(.034, .5, .5, .035), AC); p(Hz(.054, .12, .72, .035, ro=.02), NE); p(Hz(.048, .2, .36, .02, ro=.02), MA)
    p(cilindro((0, -.11, .12), .115, .062, .02, Z90), dict(col=0xe04048, pat='fieltro', ru=.9)); p(cilindro((0, -.11, .12), .05, .07, .01, Z90), OR)
    for i in range(7): a = i / 7 * 6.283; p(elipsoide((.066, -.11 + np.sin(a) * .08, .12 + np.cos(a) * .08), (.016,) * 3), dict(col=(0xf2b632, 0x35b8c8, 0xfff0dc)[i % 3], ru=.15), .002)
    p(caja((0, -.12, -.1), (.034, .095, .042), .025, rot(.3)), CU, .015); p(tubo([(0, .0, -.18), (0, -.03, -.32), (0, -.06, -.44)], [.05, .052, .07]), MA, .015); p(caja((0, .15, .12), (.008, .03, .008), .004), NE); return m
def a_botones():
    m, p = _arma('a_botones', .74, (0, -.1, -.12), (0, -.09, .36))
    for x in (-.055, .055): p(Hz(.056, .74, .34, .035, x, ro=.01), AC); p(toro((x, .035, .7), .05, .014, X90), OR)
    p(caja((0, .015, -.04), (.115, .09, .15), .04), OR, .01); p(elipsoide((0, -.045, .34), (.095, .06, .17)), MA, .01); p(tubo([(0, .01, -.14), (0, -.05, -.26), (0, -.08, -.46)], [.065, .055, .085]), MA, .02); p(toro((0, -.1, -.03), .042, .01, Z90), OR)
    for x in (-1, 1): p(cilindro((x * .118, .02, -.04), .055, .014, .01, Z90), dict(col=0x35b8c8, ru=.2)); [p(elipsoide((x * .132, .02 + a, -.04 + b), (.012,) * 3), NE, .001) for a in (-.018, .018) for b in (-.018, .018)]
    return m
def a_pompon():
    m, p = _arma('a_pompon', .92, (0, -.14, -.06), (0, -.13, .3)); p(casco(Hz(.145, 1.1, .12, .06), .016), VE); p(casco(cono((0, .06, .62), (0, .06, .8), .14, .235), .015), dict(col=0xf0b03a, ru=.3), .02); m.pon('cuerpo', cono((0, .06, .6), (0, .06, .95), .115, .235), k=.01, quita=True, col=0x3a2a1a)
    for z in (-.38, .0, .42): p(toro((0, .06, z), .155, .022, X90), CU, .006)
    p(caja((0, -.13, -.06), (.034, .085, .042), .022, rot(.25)), CU, .01); p(caja((0, -.12, .3), (.032, .07, .036), .022), CU, .01); p(caja((-.14, .16, .1), (.02, .05, .06), .014), NE, .01); p(Hz(.03, .16, .1, .2, -.14), NE); p(caja((0, .06, -.5), (.17, .17, .03), .03), VE, .02)
    for i in range(3): p(elipsoide((.155, .06, .13 + i * .09), (.014, .034, .034)), dict(col=(0xf0508a, 0xfff0dc, 0x35b8c8)[i], pat='fieltro', ru=.9), .003)
    return m
def a_aguja():
    m, p = _arma('a_aguja', 1.34, (0, -.12, -.14), (0, -.05, .3)); p(cono((0, .03, .1), (0, .03, 1.36), .026, .007), AC); p(caja((0, -.005, .06), (.045, .055, .3), .03), MA, .01); p(tubo([(0, -.01, -.2), (0, -.05, -.32), (0, -.06, -.46)], [.045, .042, .066]), MA, .02); p(caja((0, -.11, -.14), (.03, .08, .036), .02, rot(.3)), CU, .012)
    p(Hz(.046, .34, .02, .155, ro=.02), NE); p(Hz(.062, .07, .2, .155, ro=.02), OR); p(Hz(.055, .05, -.15, .155, ro=.015), OR); p(elipsoide((0, .155, .232), (.05, .05, .012)), dict(col=0xff5a3a, ru=.05), .002)
    for z in (-.05, .1): p(caja((0, .09, z), (.014, .05, .018), .006), OR, .006)
    p(cilindro((0, -.1, .14), .062, .055, .012, Z90), dict(col=0x8f5fd0, pat='punto', ru=.9), .003); [p(cilindro((x, -.1, .14), .075, .01, .006, Z90), MA, .002) for x in (-.058, .058)]; return m
def a_ovillo():
    m, p = _arma('a_ovillo', .66, (0, -.15, -.14), (0, -.12, .34)); p(casco(Hz(.115, .5, .4, .02, ro=.01), .022), VE, .01); p(toro((0, .02, .64), .118, .028, X90), OR); m.pon('cuerpo', Hz(.088, .5, .5, .02), k=.008, quita=True, col=0x2a201a); p(Hz(.165, .24, .04, .02, ro=.03), dict(col=0x47506a, ru=.35))
    co = [0xe8483f, 0xf2b632, 0x35b8c8, 0xfff0dc, 0x8f5fd0, 0x4cc07a]
    for i in range(6): a = i / 6 * 6.283; p(elipsoide((np.cos(a) * .125, .02 + np.sin(a) * .125, .045), (.055,) * 3 if 0 else (.052, .052, .105)), dict(col=co[i], pat='punto', ru=.9), .004)
    p(caja((0, -.15, -.12), (.035, .085, .042), .022, rot(.3)), CU, .012); p(caja((0, -.0, -.16), (.05, .06, .1), .03), VE, .02); p(tubo([(0, -.01, -.22), (0, -.04, -.32), (0, -.05, -.42)], [.045, .045, .075]), MA, .02); p(caja((0, -.11, .36), (.035, .06, .05), .025), MA, .012); return m

def _nube(id, sem, n):
    r = np.random.default_rng(sem); m = Modelo(id); m.capa('cuerpo', .055, 2600, lambda P: ruido(P * 2.1) * .12 + ruido(P * 5) * .05)
    for i in range(n): x = (i / (n - 1) - .5) * 5.4; e = 1 - (abs(x) / 3.2) ** 2; m.pon('cuerpo', elipsoide((x, r.uniform(0, .5) * e, r.uniform(-.5, .5)), (r.uniform(.8, 1.05), r.uniform(.6, .95) * (.5 + .6 * e), r.uniform(.75, 1.))), col=0xffffff, k=.35, ru=1., pat='fieltro')
    return m
def nube0(): return _nube('nube0', 3, 6)
def nube1(): return _nube('nube1', 8, 5)
