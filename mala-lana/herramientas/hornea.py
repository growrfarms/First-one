"""python hornea.py [ids...] -> ../modelos.js"""
import sys, json, os
from concurrent.futures import ProcessPoolExecutor
import tropa
try: import fauna
except ImportError: fauna = None
def uno(n): return n, getattr(tropa if hasattr(tropa, n) else fauna, n)().exporta()
if __name__ == '__main__':
    aq = os.path.dirname(os.path.abspath(__file__)); ca = os.path.join(aq, '.cache'); os.makedirs(ca, exist_ok=True)
    TODOS = ['facundo'] + (['brigida', 'renata', 'zarza', 'armando'] if hasattr(tropa, 'brigida') else []) + (fauna.TODOS if fauna else [])
    with ProcessPoolExecutor(4) as ex:
        for n, o in ex.map(uno, sys.argv[1:] or TODOS): json.dump(o, open(f'{ca}/{n}.json', 'w'))
    r = {n: json.load(open(f'{ca}/{n}.json')) for n in TODOS if os.path.exists(f'{ca}/{n}.json')}
    open(os.path.join(aq, '../modelos.js'), 'w').write("'use strict';\n/* Generado por herramientas/hornea.py */\nconst MODELOS=" + json.dumps(r, separators=(',', ':')) + ';\n')
    print(os.path.getsize(os.path.join(aq, '../modelos.js')))
