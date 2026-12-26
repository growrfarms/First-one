"""python hornea.py [ids...] -> hornea lo pedido y reescribe ../modelos.js con todo"""
import sys, json, os, bestias, armas, fauna
from concurrent.futures import ProcessPoolExecutor
TODOS = bestias.LUCHA + armas.ARMAS + ['escarabajo', 'avispa']
AQ = os.path.dirname(os.path.abspath(__file__)); CA = os.path.join(AQ, '.cache')
def uno(n): return n, getattr(next(k for k in (bestias, armas, fauna) if hasattr(k, n)), n)().exporta()
if __name__ == '__main__':
    os.makedirs(CA, exist_ok=True); a = sys.argv[1:]
    with ProcessPoolExecutor(3) as ex:
        for n, o in ex.map(uno, TODOS if a == ['todos'] else a): json.dump(o, open(f'{CA}/{n}.json', 'w'))
    r = {n: json.load(open(f'{CA}/{n}.json')) for n in TODOS}
    with open(os.path.join(AQ, '../modelos.js'), 'w') as f: f.write("'use strict';\n/* Generado por herramientas/hornea.py */\nconst MODELOS=" + json.dumps(r, separators=(',', ':')) + ';\n')
    print(len(r), os.path.getsize(os.path.join(AQ, '../modelos.js')))
