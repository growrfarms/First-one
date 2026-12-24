# Uso: python3 herramientas/conv.py <carpeta assets de ara3d-data> ; genera gente.js
import sys,os,gzip,json,struct,numpy as np
T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2','Int16Array':'<i2','Int8Array':'i1','Int32Array':'<i4'}
A=sys.argv[1].rstrip('/')+'/'
def load(f):
    d=open(A+f,'rb').read()
    if d[:2]==b'\x1f\x8b': d=gzip.decompress(d)
    n=struct.unpack('<I',d[4:8])[0]; h=json.loads(d[8:8+n]); o=8+n; o+=(-o)%4
    return h['meta'],{a['name']:np.frombuffer(d,T[a['type']],a['length'],o+a['offset']) for a in h['arrays']}

import base64,io
from PIL import Image
m,a=load('base.pack'); P0=a['positions'].reshape(-1,3).astype(float)
def tgt(n):
    mm,t=load('web/targets/'+n+'.pack'); i=np.cumsum(t['idx'].astype(int)); g=lambda c:np.cumsum((t[c+'lo'].astype(int)|(t[c+'hi'].astype(int)<<8)).astype(np.int16).astype(int)).astype(np.int16)*list(mm['targets'].values())[0][2]
    d=np.zeros_like(P0); d[i]=np.stack([g('x'),g('y'),g('z')],1); return d
def body(s,h):
    g='male' if s=='M' else 'female'; p=P0.copy()
    for r in ['african','asian','caucasian']: p+=tgt(f'macrodetails_{r}-{g}-young')/3
    if s=='M': W=[('maxmuscle-averageweight',.5),('averagemuscle-averageweight',.2),('maxmuscle-minweight',.3)]
    else: W=[('maxmuscle-averageweight',.35),('averagemuscle-averageweight',.35),('averagemuscle-minweight',.3)]
    for n,w in W: p+=tgt(f'macrodetails_universal-{g}-young-{n}')*w
    p+=tgt(f'macrodetails_proportions_{g}-young-maxmuscle-averageweight-idealproportions')*.6
    b=p[:13380]; k=h/(b[:,1].max()-b[:,1].min()); p[:,1]-=b[:,1].min(); return p*k, k
fv=a['faceVerts'].reshape(-1,4); fu=a['faceUVs'].reshape(-1,4); uv=a['uvs'].reshape(-1,2)
# huesos: cada dedo con sus tres falanges y antebrazo en dos tramos para la torsión
DD=[f'd{i}{x}' for i in range(1,6) for x in 'abc']
B=['pelvis','sp1','sp2','chest','neck','head']+[b+s for s in 'LR' for b in ['clav','uarm','farm','farm2','hand']+DD+['thigh','shin','foot']]
names=[b['name'] for b in m['bones']] if isinstance(m['bones'],list) else None
def mp(n):
    s=n[-1] if n[-2:] in('.L','.R') else ''; q=n[:-2] if s else n
    if q in('root','spine05','pelvis'): return 'pelvis'
    if q in('spine04','spine03'): return 'sp1'
    if q=='spine02': return 'sp2'
    if q in('spine01','breast'): return 'chest'
    if q in('clavicle','shoulder01'): return 'clav'+s
    if q.startswith('upperarm'): return 'uarm'+s
    if q.startswith('lowerarm'): return ('farm2' if q.endswith('02') else 'farm')+s
    if q=='wrist' or q.startswith('metacarpal'): return 'hand'+s
    if q.startswith('finger'): return 'd'+q[6]+'abc'[int(q[8])-1]+s
    if q.startswith('upperleg'): return 'thigh'+s
    if q.startswith('lowerleg'): return 'shin'+s
    if q=='foot' or q.startswith('toe'): return 'foot'+s
    if q.startswith('neck'): return 'neck'
    return 'head'
bm=np.array([B.index(mp(n)) for n in names]); wf=np.zeros((19158,len(B)))
own=np.repeat(np.arange(19158),np.diff(a['wOff'])); np.add.at(wf,(own,bm[a['wBone']]),a['wVal'])
top=np.argsort(-wf,1)[:,:4]; tw=np.take_along_axis(wf,top,1); tw/=np.maximum(tw.sum(1,keepdims=True),1e-9)
key=fv.astype(np.int64).ravel()*100000+fu.ravel(); uq,inv=np.unique(key,return_inverse=True); vi=(uq//100000).astype(int); ui=(uq%100000).astype(int)
q=inv.reshape(-1,4); tri=lambda q:np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]],1).reshape(-1,3)
b64=lambda x:base64.b64encode(np.ascontiguousarray(x).tobytes()).decode()
def nrm(p,f):
    n=np.zeros_like(p); t=tri(f); c=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
    for k in range(3): np.add.at(n,t[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
q16=lambda p:np.round(np.clip(p,-3.2,3.2)*10000).astype('<i2')
def fit(f,p):
    mm,h=load('proxies/'+f+'.pack'); r=h['refs'].reshape(-1,3); w=h['weights'].reshape(-1,3); o=h['offsets'].reshape(-1,3)
    s=np.array([abs(p[i][k]-p[j][k])/d for k,(i,j,d) in enumerate(mm['scale'])]); x=(p[r]*w[:,:,None]).sum(1)+o*s
    sz=h['faceSizes']; F=[];U=[];o=0
    for n in map(int,sz):
        v=h['faceVerts'][o:o+n]; u=h['faceUVs'][o:o+n]; o+=n
        F.append(list(v)+[v[-1]]*(4-n)); U.append(list(u)+[u[-1]]*(4-n))
    F=np.array(F);U=np.array(U); k=F.astype(np.int64)*100000+U; uq,iv=np.unique(k,return_inverse=True); vv=uq//100000; uu=uq%100000; n=nrm(x,F)
    t=tri(iv.reshape(-1,4)); t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    return dict(p=b64(q16(x[vv])),n=b64(np.round(n[vv]*127).astype('i1')),u=b64(np.round(h['uvs'].reshape(-1,2)[uu]*65535).clip(0,65535).astype('<u2')),i=b64(t.astype('<u2')))
def img(f,sz,ql,alpha=False):
    im=Image.open(A+f); im=im.convert('RGBA' if alpha else 'RGB').resize((sz,sz),Image.LANCZOS); o=io.BytesIO(); im.save(o,'WEBP',quality=ql,method=6); return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
HAIR=['short01','short02','short03','short04','bob01','long01','ponytail01','afro01','braid01']

def spr(d,thr=.0012):  # diferencias dispersas en 8 bits
    i=np.where(np.abs(d).max(1)>thr)[0]
    if not len(i): return None
    e=np.abs(d[i]).max()/127; g=np.diff(np.concatenate([[0],i])); assert g.max()<65536
    return dict(i=b64(g.astype('<u2')),d=b64(np.round(d[i]/e).astype('i1')),e=float(e))
CARA=dict(cuadrada=['','head_head-square'],redonda=['','head_head-round'],triangular=['','head_head-invertedtriangular'],rectangular=['','head_head-rectangular'],edadCara=['','head_head-age-incr'],grasaCara=['head_head-fat-decr','head_head-fat-incr'],
 menton=['chin_chin-width-decr','chin_chin-width-incr'],mentonAlto=['chin_chin-height-decr','chin_chin-height-incr'],mentonSal=['chin_chin-prominent-decr','chin_chin-prominent-incr'],hoyuelo=['','chin_chin-cleft-incr'],mandibula=['chin_chin-bones-decr','chin_chin-bones-incr'],
 pomulos=['cheek_*-cheek-bones-decr','cheek_*-cheek-bones-incr'],mejillas=['cheek_*-cheek-volume-decr','cheek_*-cheek-volume-incr'],hundidas=['','cheek_*-cheek-inner-decr'],frente=['forehead_forehead-scale-vert-decr','forehead_forehead-scale-vert-incr'],
 cejas=['eyebrows_eyebrows-trans-down','eyebrows_eyebrows-trans-up'],cejasAng=['eyebrows_eyebrows-angle-down','eyebrows_eyebrows-angle-up'],cejasSal=['eyebrows_eyebrows-trans-backward','eyebrows_eyebrows-trans-forward'],
 ojos=['eyes_*-eye-scale-decr','eyes_*-eye-scale-incr'],ojosAlto=['eyes_*-eye-height2-decr','eyes_*-eye-height2-incr'],ojosSep=['eyes_*-eye-trans-in','eyes_*-eye-trans-out'],ojosAng=['eyes_*-eye-corner2-down','eyes_*-eye-corner2-up'],ojeras=['','eyes_*-eye-bag-incr'],parpado=['','eyes_*-eye-eyefold-angle-down'],
 nariz=['nose_nose-scale-vert-decr','nose_nose-scale-vert-incr'],narizAncho=['nose_nose-scale-horiz-decr','nose_nose-scale-horiz-incr'],narizLargo=['nose_nose-scale-depth-decr','nose_nose-scale-depth-incr'],narizHueso=['nose_nose-hump-decr','nose_nose-hump-incr'],narizPunta=['nose_nose-point-down','nose_nose-point-up'],narizCurva=['nose_nose-curve-concave','nose_nose-curve-convex'],
 boca=['mouth_mouth-scale-horiz-decr','mouth_mouth-scale-horiz-incr'],labioSup=['mouth_mouth-upperlip-volume-decr','mouth_mouth-upperlip-volume-incr'],labioInf=['mouth_mouth-lowerlip-volume-decr','mouth_mouth-lowerlip-volume-incr'],sonrisa=['mouth_mouth-angles-down','mouth_mouth-angles-up'],surcos=['','mouth_mouth-laugh-lines-in'],
 orejas=['ears_*-ear-scale-decr','ears_*-ear-scale-incr'],orejasPunta=['','ears_*-ear-shape-pointed'],orejasSal=['','ears_*-ear-wing-incr'],cuello=['neck_neck-scale-horiz-decr','neck_neck-scale-horiz-incr'],espalda=['torso_torso-vshape-decr','torso_torso-vshape-incr'],pecho=['','torso_torso-muscle-pectoral-incr'],barriga=['','stomach_stomach-pregnant-incr'])
def macro(g,a,m): return tgt(f'macrodetails_universal-{g}-{a}-{m}')
def refs(f):
    mm,h=load('proxies/'+f+'.pack'); r=h['refs'].reshape(-1,3); w=h['weights'].reshape(-1,3); F=[];U=[];o=0
    for n in map(int,h['faceSizes']):
        v=h['faceVerts'][o:o+n]; u=h['faceUVs'][o:o+n]; o+=n; F.append(list(v)+[v[-1]]*(4-n)); U.append(list(u)+[u[-1]]*(4-n))
    F=np.array(F);U=np.array(U); k=F.astype(np.int64)*100000+U; uq,iv=np.unique(k,return_inverse=True); vv=uq//100000; uu=uq%100000
    t=tri(iv.reshape(-1,4)); t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    W=(wf[r]*np.abs(w)[:,:,None]).sum(1); tp=np.argsort(-W,1)[:,:4]; q=np.take_along_axis(W,tp,1); q/=np.maximum(q.sum(1,keepdims=True),1e-9)
    off=h['offsets'].astype(float); om=max(np.abs(off).max(),1e-6)/32000
    return dict(r=b64(r.astype('<u2')),w=b64(np.round(w.ravel()*8000).clip(-32000,32000).astype('<i2')),o=b64(np.round(off/om).astype('<i2')),om=float(om),s=[[int(a_),int(b_),float(d)] for a_,b_,d in mm['scale']],v=b64(vv.astype('<u2')),u=b64(np.round(h['uvs'].reshape(-1,2)[uu]*65535).clip(0,65535).astype('<u2')),i=b64(t.astype('<u2')),
      si=b64(tp.astype('u1')),sw=b64(np.round(q*255).astype('u1')),x=b64(h['deleteVerts'].astype('<u2')))
HAIR=['short01','short02','short03','short04','bob01','long01','ponytail01','afro01','braid01','culturalibre_hair_02','rehmanpolanski_hair_bun_brown']
ROPA=dict(bowtie='outfit_toigo_suit_with_jacket_and_bowtie',cruzado='outfit_toigo_male_double-breasted_suit',kimono='outfit_mindfront_kimono',tunica='outfit_wdg_mycenaean_tunic',flapper='outfit_aethelraed_flapper_dress',elegante='outfit_female_elegantsuit01',obrero='outfit_male_worksuit01',casual='outfit_male_casualsuit02')
SKINS=[(e,r,g) for r in('caucasian','asian','african') for g in('male','female') for e in('young','old')]+[('middleage','caucasian','male'),('middleage','african','male')]
def sm(a_,b_,x): t=np.clip((x-a_)/(b_-a_),0,1); return t*t*(3-2*t)
def out():
    os.makedirs('tex',exist_ok=True); tot=0
    def tx(n,f,sz,ql,al=False):
        nonlocal tot; o='tex/'+n+'.js'
        if not os.path.exists(o): open(o,'w').write("TEX("+json.dumps(n)+","+json.dumps(img(f,sz,ql,al))+")")
        tot+=os.path.getsize(o)
    for e,r,g in SKINS: tx(f'skin_{e}_{r}_{g[0].upper()}',f'textures/skin_{e}_{r}_{g}.jpg',2048,80)
    for h in HAIR: tx('hair_'+h,f'textures/hair_{h}_dye.png',1024,80,True)
    for c in['brown','blue','green','grey']: tx('eyes_'+c,f'textures/eyes_{c}.png',512,86,True)
    tx('browM','textures/eyebrows_eyebrow001.png',256,80,True); tx('browF','textures/eyebrows_eyebrow006.png',256,80,True); tx('lash','textures/eyelashes_eyelashes02.png',256,80,True)
    cat=json.load(open(A+'catalog.json')); mt={o['file']:o['material'] for k in('outfits','hats') for o in cat[k]}
    G=dict(bones=B,uv=b64(np.round(uv[ui]*65535).astype('<u2')),idx=b64(tri(q).astype('<u2')),vi=b64(vi.astype('<u2')),si=b64(top[vi].astype('u1')),sw=b64(np.round(tw[vi]*255).astype('u1')),body={},hair={},ropa={},f={},m={})
    E_=np.unique(np.sort(np.concatenate([fv[:,[0,1]],fv[:,[1,2]],fv[:,[2,3]],fv[:,[3,0]]]),1),axis=0)
    J=lambda n:[int(x) for x in m['joints'][n]]; hd=lambda n:J(n+'____head'); tl=lambda n:J(n+'____tail'); bn={}
    bn=dict(pelvis=[hd('spine05'),hd('spine04')],sp1=[hd('spine04'),hd('spine02')],sp2=[hd('spine02'),hd('spine01')],chest=[hd('spine01'),hd('neck01')],neck=[hd('neck01'),hd('head')],head=[hd('head'),tl('head')])
    for S in 'LR':
        h=lambda n:hd(n+'.'+S)
        for i in range(1,6):
            for j_ in (1,2,3): bn[f'd{i}'+'abc'[j_-1]+S]=[h(f'finger{i}-{j_}'),tl(f'finger{i}-{j_}.{S}')]
        bn.update({'clav'+S:[h('clavicle'),h('upperarm01')],'uarm'+S:[h('upperarm01'),h('lowerarm01')],'farm'+S:[h('lowerarm01'),h('wrist')],'farm2'+S:[h('lowerarm02'),h('wrist')],'hand'+S:[h('wrist'),h('finger3-1')],'thigh'+S:[h('upperleg01'),h('lowerleg01')],'shin'+S:[h('lowerleg01'),h('foot')],'foot'+S:[h('foot'),tl('foot.'+S)],'eye'+S:[h('eye'),tl('eye.'+S)]})
    G['bn']=bn
    pM,_=body('M',1.8); x,y,z=pM.T; H=wf[:,B.index('head')]>.35; H[13380:]=False
    lim=1.612+(.15-z)*.53; barba=sm(0,.008,lim-y)*sm(.052,.07,z)*sm(1.545,1.556,y); bocaE=(x/.03)**2+((y-1.613)/.0125)**2; fuera=np.where(z>.125,sm(.8,1.35,bocaE),1); barba*=fuera*(np.abs(x)<.085)
    big=sm(.043,.034,np.abs(x))*sm(1.621,1.625,y)*sm(1.643,1.637,y)*(z>.12)*fuera; chiva=sm(.03,.022,np.abs(x))*sm(1.609,1.604,y)*sm(1.55,1.56,y)*(z>.09)
    hl=np.interp(z,[-.02,.04,.062,.13],[1.60,1.685,1.72,1.752]); cab=sm(-.002,.01,y-hl)*(~((np.abs(x)>.076)&(y<1.71)&(z>-.02)&(z<.075)))
    G['pel']=b64(np.round(np.stack([barba,big,chiva,cab],1)*H[:,None]*255).astype('u1')[vi])
    for s,h in [('M',1.80),('F',1.69)]:
        g='male' if s=='M' else 'female'; p,k=body(s,h); j=lambda n,e='head':p[m['joints'][f'{n}____{e}']].mean(0)
        ju={k_:p[v[0]].mean(0) for k_,v in bn.items()}; arm=np.full(19158,-.4); leg=np.full(19158,-.4)
        for S in 'LR':
            for A_,c0,c1,c2,ws in [(arm,'uarm','farm','hand',['clav','uarm','farm','farm2','hand']+DD),(leg,'thigh','shin','foot',['thigh','shin','foot'])]:
                W=wf[:,[B.index(q_+S) for q_ in ws]].sum(1); x0,x1,x2=[ju[c+S] for c in (c0,c1,c2)]
                t1=((p-x0)@(x1-x0))/((x1-x0)@(x1-x0)); t2=((p-x1)@(x2-x1))/((x2-x1)@(x2-x1)); u=np.where(t1<1,np.minimum(t1,1)*.5,.5+.5*np.maximum(t2,0)); u=np.where(t1>.9,np.maximum(u,.5+.5*t2),u)
                sel=W>.02; A_[sel]=np.maximum(A_[sel],np.where(W[sel]>.5,u[sel],np.minimum(u[sel],.12*W[sel])-.02))
        nk=(y-j('neck01')[1]*(1 if s=='M' else 0)-(0 if s=='M' else 1.544))/.1 if s=='M' else (p[:,1]-j('neck01')[1])/.1; nk=nk.copy(); nk[arm>.02]=-1
        zone=np.round((np.stack([arm,leg,nk.clip(-1,1.5)],1).clip(-1,1.5)+1)/2.5*255).astype('u1')
        hip=ju['thighL'][1]; ok=(wf[:,[B.index(q_) for q_ in('pelvis','thighL','thighR','sp1')]].sum(1)>.5)&(leg<.41)&(p[:,1]<hip+.075); ok[13380:]=False
        f=fv[ok[fv].all(1)]; idx=np.unique(f); inS=np.zeros(19158,bool); inS[idx]=1; e=E_[inS[E_].all(1)]; ren=np.full(19158,-1); ren[idx]=np.arange(len(idx))
        G['body'][s]=dict(p=b64(np.round(p*9000).astype('<i2')),h=h,k=float(k),z=b64(zone[vi]),sv=b64(idx.astype('<u2')),si=b64(tri(ren[f]).astype('<u2')),se=b64(ren[e].astype('<u2')))
        b0=sum(macro(g,'young',a_)*w_ for a_,w_ in ([('maxmuscle-averageweight',.5),('averagemuscle-averageweight',.2),('maxmuscle-minweight',.3)] if s=='M' else [('maxmuscle-averageweight',.35),('averagemuscle-averageweight',.35),('averagemuscle-minweight',.3)]))
        rm=sum(tgt(f'macrodetails_{r}-{g}-young') for r in('african','asian','caucasian'))/3
        D=dict(viejo=macro(g,'old','averagemuscle-averageweight')-macro(g,'young','averagemuscle-averageweight')+tgt(f'macrodetails_caucasian-{g}-old')-tgt(f'macrodetails_caucasian-{g}-young'),musculo=macro(g,'young','maxmuscle-averageweight')-b0,flaco=macro(g,'young','averagemuscle-minweight')-b0,gordo=macro(g,'young','averagemuscle-maxweight')-b0,
          africano=tgt(f'macrodetails_african-{g}-young')-rm,asiatico=tgt(f'macrodetails_asian-{g}-young')-rm,caucasico=tgt(f'macrodetails_caucasian-{g}-young')-rm)
        G['m'][s]={k_:spr(v_) for k_,v_ in D.items()}
    def par(n):
        if not n: return None
        return spr(sum(tgt(n.replace('*',c)) for c in 'lr') if '*' in n else tgt(n))
    for k_,v_ in CARA.items(): G['f'][k_]=[par(v_[0]),par(v_[1])]
    G['ojos']=refs('eyes_low-poly'); G['cejaM']=refs('eyebrows_eyebrow001'); G['cejaF']=refs('eyebrows_eyebrow006'); G['pest']=refs('eyelashes_eyelashes02'); G['fedora']=refs('hat_fedora_cocked')
    for h in HAIR: G['hair'][h]=refs('hair_'+h)
    for k_,f_ in ROPA.items():
        G['ropa'][k_]=refs(f_); M=mt['proxies/'+f_+'.pack']; d=M['diffuse']; al=M['alpha']!='opaque'; tx('ropa_'+k_,'textures/'+d,1024,82,al); G['ropa'][k_]['a']=al
    M=mt['proxies/hat_fedora_cocked.pack']; tx('ropa_fedora','textures/'+M['diffuse'],512,82)
    s="// Cuerpos, rostros, cabello y ropa derivados de MakeHuman (CC0 1.0). Generado por herramientas/conv.py\nwindow.GENTE="+json.dumps(G,separators=(',',':'))+';\n'
    open('gente.js','w').write(s); print('gente.js',len(s),'tex',tot,len(os.listdir('tex')))
if __name__=='__main__': out()
