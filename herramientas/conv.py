# Uso: python3 herramientas/conv.py <carpeta assets de ara3d-data> ; genera gente.js
import sys,gzip,json,struct,numpy as np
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
# huesos reducidos
B=['pelvis','sp1','sp2','chest','neck','head']+[b+s for s in 'LR' for b in ['clav','uarm','farm','hand','fa','fb','th','thigh','shin','foot']]
names=[b['name'] for b in m['bones']] if isinstance(m['bones'],list) else None
def mp(n):
    s=n[-1] if n[-2:] in('.L','.R') else ''; q=n[:-2] if s else n
    if q in('root','spine05','pelvis'): return 'pelvis'
    if q in('spine04','spine03'): return 'sp1'
    if q=='spine02': return 'sp2'
    if q in('spine01','breast'): return 'chest'
    if q in('clavicle','shoulder01'): return 'clav'+s
    if q.startswith('upperarm'): return 'uarm'+s
    if q.startswith('lowerarm'): return 'farm'+s
    if q=='wrist' or q.startswith('metacarpal'): return 'hand'+s
    if q.startswith('finger1'): return 'th'+s
    if q.startswith('finger'): return ('fa' if q.endswith('-1') else 'fb')+s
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
def out():
    G=dict(bones=B,uv=b64(np.round(uv[ui]*65535).astype('<u2')),idx=b64(tri(q).astype('<u2')),si=b64(top[vi].astype('u1')),sw=b64(np.round(tw[vi]*255).astype('u1')),body={},hair={},tex={})
    # adyacencia para suavizar tela
    E_=np.unique(np.sort(np.concatenate([fv[:,[0,1]],fv[:,[1,2]],fv[:,[2,3]],fv[:,[3,0]]]),1),axis=0)
    for s,h in [('M',1.80),('F',1.69)]:
        p,k=body(s,h); J={n:p[v].mean(0) for n,v in m['joints'].items()}; j=lambda n,e='head':J[f'{n}____{e}']
        bn={}
        def sd(S):
            f=lambda x:x+'.'+S
            fA=np.mean([j(f(f'finger{i}-1')) for i in range(2,6)],0); fB=np.mean([j(f(f'finger{i}-2')) for i in range(2,6)],0); fT=np.mean([j(f(f'finger{i}-3'),'tail') for i in range(2,6)],0)
            return {'clav'+S:(j(f('clavicle')),j(f('upperarm01'))),'uarm'+S:(j(f('upperarm01')),j(f('lowerarm01'))),'farm'+S:(j(f('lowerarm01')),j(f('wrist'))),'hand'+S:(j(f('wrist')),fA),'fa'+S:(fA,fB),'fb'+S:(fB,fT),'th'+S:(j(f('finger1-1')),j(f('finger1-3'),'tail')),'thigh'+S:(j(f('upperleg01')),j(f('lowerleg01'))),'shin'+S:(j(f('lowerleg01')),j(f('foot'))),'foot'+S:(j(f('foot')),j(f('foot'),'tail'))}
        bn=dict(pelvis=(j('spine05'),j('spine04')),sp1=(j('spine04'),j('spine02')),sp2=(j('spine02'),j('spine01')),chest=(j('spine01'),j('neck01')),neck=(j('neck01'),j('head')),head=(j('head'),j('head','tail')),**sd('L'),**sd('R'))
        n=nrm(p,fv); arm=np.full(19158,-.4); leg=np.full(19158,-.4)
        for S in 'LR':
            for A_,c0,c1,c2,ws in [(arm,'uarm','farm','hand',['clav','uarm','farm','hand','fa','fb','th']),(leg,'thigh','shin','foot',['thigh','shin','foot'])]:
                W=wf[:,[B.index(x+S) for x in ws]].sum(1); x0,x1,x2=[bn[c+S][0] for c in (c0,c1,c2)]
                t1=((p-x0)@(x1-x0))/((x1-x0)@(x1-x0)); t2=((p-x1)@(x2-x1))/((x2-x1)@(x2-x1)); u=np.where(t1+0<1,np.minimum(t1,1)*.5,.5+.5*np.maximum(t2,0)); u=np.where(t1>.9,np.maximum(u,.5+.5*t2),u)
                sel=W>.02; A_[sel]=np.maximum(A_[sel],np.where(W[sel]>.5,u[sel],np.minimum(u[sel],.12*W[sel])-.02))
        ny=bn['neck'][0][1]; nk=(p[:,1]-ny)/.1; nk[arm>.02]=-1
        zone=np.round((np.stack([arm,leg,nk.clip(-1,1.5)],1).clip(-1,1.5)+1)/2.5*255).astype('u1')
        # bermuda: región de cadera y muslo, separada y alisada
        hip=bn['thighL'][0][1]; ok=(wf[:,[B.index(x) for x in('pelvis','thighL','thighR','sp1')]].sum(1)>.5)&(leg<.41)&(p[:,1]<hip+.075)
        f=fv[ok[fv].all(1)]; sh=p+n*(.007+.02*np.clip(leg,0,.42)[:,None]/.42); idx=np.unique(f); inS=np.zeros(19158,bool); inS[idx]=1; e=E_[inS[E_].all(1)]
        cnt=np.zeros(19158); np.add.at(cnt,e.ravel(),1)
        for it in range(14):
            acc=np.zeros_like(sh); np.add.at(acc,e[:,0],sh[e[:,1]]); np.add.at(acc,e[:,1],sh[e[:,0]]); av=acc/np.maximum(cnt,1)[:,None]; sh[idx]=sh[idx]*.5+av[idx]*.5
            d=((sh-p)*n).sum(1); push=np.maximum(0,.006-d); sh[idx]+=(n*push[:,None])[idx]
        nn=nrm(sh,f); ren=np.full(19158,-1); ren[idx]=np.arange(len(idx)); sx=sh[idx]
        shorts=dict(p=b64(q16(sx)),n=b64(np.round(nn[idx]*127).astype('i1')),u=b64(np.round(np.stack([(sx[:,0]*1.4+np.where(nn[idx][:,2]>0,.25,.75))%1,(sx[:,1]-hip+.4)*1.6],1).clip(0,1)*65535).astype('<u2')),i=b64(tri(ren[f]).astype('<u2')),si=b64(top[idx].astype('u1')),sw=b64(np.round(tw[idx]*255).astype('u1')))
        G['body'][s]=dict(p=b64(q16(p[vi])),n=b64(np.round(n[vi]*127).astype('i1')),z=b64(zone[vi]),j={k:[[round(float(c),4) for c in e] for e in v] for k,v in bn.items()},shorts=shorts,eyes=fit('eyes_low-poly',p),brow=fit('eyebrows_eyebrow0'+('01' if s=='M' else '06'),p),hair={h:fit('hair_'+h,p) for h in HAIR})
    for h in HAIR: G['tex']['hair_'+h]=img(f'textures/hair_{h}_dye.png',512,72,True)
    for r in ['caucasian','asian','african']:
        for s,g in [('M','male'),('F','female')]: G['tex'][f'skin_{r}_{s}']=img(f'web/textures/skin_young_{r}_{g}.jpg',1024,82)
    G['tex']['eyes']=img('textures/eyes_brown.png',256,80,True)
    G['tex']['browM']=img('textures/eyebrows_eyebrow001.png',256,70,True); G['tex']['browF']=img('textures/eyebrows_eyebrow006.png',256,70,True)
    s='// Cuerpos, cabello y pieles derivados de MakeHuman (CC0 1.0). Generado por herramientas/conv.py\nwindow.GENTE='+json.dumps(G,separators=(',',':'))+';\n'
    open('gente.js','w').write(s); print(len(s)/1e6,'MB', len(vi), {k:len(v)//1000 for k,v in G['tex'].items()})
if __name__=='__main__': out()
