"""Armas cuerpo a cuerpo. Mango en el origen, punta hacia +z, filo hacia -y."""
from bestias import *
FIL = dict(col=0xb8bcc0, me=1., ru=.26); HOJ = dict(col=0x5c5e60, me=1., ru=.42); MAD = dict(col=0x5a3a22, pat='madera', ru=.6); VEN = dict(col=0x2a211c, pat='cuero', ru=.7); SUC = dict(col=0x6a4230, me=.6, ru=.72)
Hz = lambda r, z0, z1, y=0, x=0, rb=None, ro=.006: cilindro((x, y, (z0 + z1) / 2), r, abs(z1 - z0) / 2, ro, X90, rb)
def _a(id, largo, izq=None, tri=5000, h=.0075, **d):
    m = Modelo('a_' + id); m.capa('cuerpo', h, tri); m.dat.update(largo=largo, izq=izq, **d); return m, lambda pr, c, k=.003, **e: m.pon('cuerpo', pr, k=k, **c, **e)
def filo(p, y, z0, z1, g=.012, n=2):
    """Bisel claro a lo largo del filo con mellas."""
    p(caja((0, y, (z0 + z1) / 2), (.0045, g, (z1 - z0) / 2), .003), FIL, .006)
def vendas(p, z0, z1, r, n=6):
    for i in range(n): z = z0 + (z1 - z0) * (i + .5) / n; p(toro((0, 0, z), r, .006, X90 @ rot(0, 0, .25)), VEN, .004)
def a_cuchillo():
    m, p = _a('cuchillo', .42, tri=4200, h=.0055); p(caja((0, 0, 0), (.015, .02, .075), .012), VEN); vendas(p, -.07, .07, .018, 7); p(caja((0, 0, .085), (.014, .042, .011), .006), HOJ); p(corta(caja((0, .0, .25), (.0065, .032, .165), .004), [((0, .42, .907), .372), ((0, -.55, .835), .345)], .004), HOJ); filo(p, -.026, .1, .345, .012)
    for i in range(6): m.pon('cuerpo', caja((0, .036, .13 + i * .021), (.02, .008, .005), .002, rot(.4)), k=.002, quita=True, col=0x3a3a3a)
    p(cilindro((0, 0, -.085), .02, .012, .006, X90), HOJ); return m
def a_machete():
    m, p = _a('machete', .72, tri=4600, h=.007); p(caja((0, 0, 0), (.016, .023, .085), .012), MAD); vendas(p, -.04, .08, .021, 6); p(caja((0, -.012, -.09), (.015, .028, .02), .012), MAD); p(corta(tubo([(0, 0, .08), (0, -.004, .3), (0, -.018, .5), (0, .004, .7)], [.03, .038, .056, .04], 18), [((1, 0, 0), .0065), ((-1, 0, 0), .0065)], .003), SUC); p(corta(tubo([(0, -.03, .1), (0, -.042, .3), (0, -.068, .5), (0, -.036, .7)], [.01, .011, .012, .01], 18), [((1, 0, 0), .0045), ((-1, 0, 0), .0045)], .002), FIL)
    for z in (.2, .36, .47): m.pon('cuerpo', elipsoide((0, -.052 - (z > .3) * .012 - (z > .4) * .012, z), (.02, .01, .012)), k=.002, quita=True, col=0x3a3230)
    return m
def a_espada():
    m, p = _a('espada', 1.12, -.17, tri=5200, h=.008); p(Hz(.017, -.22, .08), VEN); vendas(p, -.2, .07, .02, 11); p(elipsoide((0, 0, -.25), (.034, .034, .03)), HOJ); p(caja((0, 0, .1), (.018, .14, .016), .008), HOJ); [p(elipsoide((0, s * .145, .108), (.02, .022, .024)), HOJ, .008) for s in (-1, 1)]
    p(corta(caja((0, 0, .6), (.0085, .04, .5), .004), [((0, .6, .8), .84), ((0, -.6, .8), .84)], .004), HOJ); m.pon('cuerpo', caja((0, 0, .45), (.03, .008, .32), .004), k=.006, quita=True, col=0x303234, me=1., ru=.5); [p(caja((0, s * .037, .57), (.0045, .008, .44), .003), FIL, .005) for s in (-1, 1)]
    for z, s in ((.3, 1), (.52, -1), (.71, 1), (.83, -1)): m.pon('cuerpo', elipsoide((0, s * .048, z), (.02, .012, .012)), k=.002, quita=True, col=0x3a3230)
    return m
def a_hacha():
    m, p = _a('hacha', .82, .32, tri=5200, h=.0085); p(tubo([(0, 0, -.2), (0, .008, .1), (0, -.006, .45), (0, 0, .8)], [.02, .019, .018, .021]), MAD); vendas(p, -.12, .08, .022, 7); p(elipsoide((0, 0, -.21), (.024, .03, .024)), MAD); p(corta(caja((0, -.07, .7), (.024, .1, .075), .02), []), SUC, .01); p(corta(elipsoide((0, -.09, .7), (.02, .17, .19)), [((0, 1, 0), -.04)], .012), HOJ, .02); p(corta(casco(cilindro((0, -.06, .7), .182, .0055, .003, Z90), .004), [((0, .92, .4), .16), ((0, .92, -.4), -.4)], .002), FIL, .01); p(tubo([(0, .03, .7), (0, .11, .7), (0, .19, .67)], [.032, .02, .003]), HOJ, .01); return m
def a_martillo():
    m, p = _a('martillo', .5, tri=4200, h=.0075); p(tubo([(0, 0, -.12), (0, 0, .15), (0, 0, .45)], [.021, .017, .016]), MAD); vendas(p, -.1, .06, .021, 7); p(caja((0, 0, .45), (.026, .034, .03), .008), HOJ); p(cilindro((0, -.085, .45), .036, .035, .008), HOJ, .012); p(cilindro((0, -.055, .45), .024, .03, .006), HOJ, .008); [p(tubo([(x * .5, .03, .45), (x * .8, .1, .445), (x * 1.2, .16, .41)], [.017, .013, .005]), HOJ, .008) for x in (-.018, .018)]; return m
def a_comba():
    m, p = _a('comba', 1.02, .42, tri=5600, h=.0105); p(tubo([(0, 0, -.28), (0, 0, .3), (0, 0, .95)], [.024, .021, .024]), MAD); vendas(p, -.2, .02, .025, 8); vendas(p, .32, .52, .024, 8); p(caja((0, 0, .93), (.075, .17, .075), .018), HOJ, .006)
    for s in (-1, 1):
        p(caja((0, s * .165, .93), (.083, .02, .083), .012), SUC, .004)
        for a in (-.045, .045):
            for b in (-.045, .045): p(cono((a, s * .18, .93 + b), (a * 1.1, s * .225, .93 + b * 1.1), .02, .004), FIL, .004)
    p(toro((0, 0, .85), .05, .012, X90), SUC, .01); return m
def a_bate():
    m, p = _a('bate', .86, -.13, tri=6400, h=.0085); p(tubo([(0, 0, -.2), (0, 0, .15), (0, 0, .5), (0, 0, .84)], [.018, .02, .036, .044]), MAD); p(elipsoide((0, 0, -.21), (.03, .03, .014)), MAD, .008); vendas(p, -.17, .1, .02, 11); q = np.random.default_rng(4)
    for i in range(26): a = i * 2.4; z = .46 + (i / 26) * .37; d = v(np.cos(a), np.sin(a), q.uniform(-.3, .3)); c = v(0, 0, z); p(cono(c + d * .03, c + d * q.uniform(.085, .115), .0065, .003), SUC if i % 3 else FIL, .002)
    for z in (.5, .66, .8): p(toro((0, 0, z), .045, .006, X90 @ rot(.12, 0, .1)), SUC, .002)
    return m
def a_manopla():
    # Eje del puño: los nudillos miran hacia -y; pinchos y aros
    m, p = _a('manopla', .2, tri=5200, h=.0055, puno=1); c = dict(col=0x8a6a30, me=1., ru=.36)
    for z in (-.056, -.019, .019, .056): p(toro((0, .0, z), .032, .0105, X90), c, .008); p(cono((0, -.03, z), (0, -.098, z), .017, .0025), FIL, .005)
    p(caja((0, -.032, 0), (.017, .012, .078), .008), c, .006); p(tubo([(0, .03, -.05), (0, .062, 0), (0, .03, .05)], [.013, .017, .013]), c, .008); return m
def a_latigo():
    m, p = _a('latigo', .22, tri=3000, h=.0065, cuerda='cuero', cl=2.9); p(tubo([(0, 0, -.1), (0, 0, .06), (0, 0, .2)], [.025, .021, .017]), VEN); vendas(p, -.09, .18, .022, 14); p(elipsoide((0, 0, -.12), (.031, .031, .026)), HOJ); [p(cono((0, 0, -.12), (np.cos(a) * .05, np.sin(a) * .05, -.13), .012, .002), FIL) for a in np.arange(6) * 1.047]; return m
def a_cadena():
    m, p = _a('cadena', .14, tri=2600, h=.0065, cuerda='hierro', cl=1.9); p(tubo([(0, 0, -.1), (0, 0, .12)], [.02, .02]), VEN); vendas(p, -.09, .1, .021, 9); p(toro((0, 0, .14), .022, .008, None), SUC); return m
def a_garfio():
    # Remate de la cadena
    m, p = _a('garfio', .2, tri=2600, h=.0065); p(toro((0, 0, 0), .024, .009, None), SUC); p(tubo([(0, 0, .02), (0, 0, .13), (0, -.045, .19), (0, -.11, .16), (0, -.12, .09)], [.014, .017, .017, .013, .002], 22), HOJ, .006); return m
def a_molotov():
    m, p = _a('molotov', .22, tri=3400, h=.0065); gl = dict(col=0x3a4a20, ru=.06); p(cilindro((0, 0, .03), .038, .085, .014, X90), gl, .01); p(cilindro((0, 0, .15), .0145, .05, .005, X90), gl, .035); p(toro((0, 0, .19), .016, .005, X90), gl); p(tubo([(0, 0, .19), (.006, .01, .23), (.02, -.01, .26)], [.014, .019, .009]), dict(col=0xb0a080, pat='tela', ru=.95), .004); p(caja((0, -.03, .02), (.026, .012, .045), .004), dict(col=0xa08a5a, pat='tela', ru=.9), .003); return m
ARMAS = ['a_' + x for x in 'cuchillo machete espada hacha martillo comba bate manopla latigo cadena garfio molotov'.split()]
