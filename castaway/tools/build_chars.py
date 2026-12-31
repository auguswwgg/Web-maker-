#!/usr/bin/env python3
"""Construye los personajes (malla + esqueleto + gestos) a partir de los datos de MakeHuman
(npm: makehuman-data). Uso: build_chars.py <carpeta makehuman-data/package> <salida>
Formato: <id>.bin = [uint32 largo JSON][JSON][relleno][buffers]."""
import json,sys,os,struct,re
import numpy as np
from PIL import Image
SRC,OUT=sys.argv[1],sys.argv[2]; D=SRC+'/public/data/'
base=json.load(open(D+'models/human_full_size.json'))
names=sorted(json.load(open(SRC+'/src/json/targets/target-list.json'))['targets'])
T=np.memmap(D+'targets/targets.bin',dtype=np.int16,mode='r').reshape(len(names),-1,3)
IDX={n.replace('data/targets/','').replace('.target',''):i for i,n in enumerate(names)}
V0=np.array(base['vertices'],np.float64).reshape(-1,3)
BN=[b['name'] for b in base['bones']]; BP=[b['parent'] for b in base['bones']]
JP=base['metadata']['joint_pos_idxs']
def tg(n): return np.asarray(T[IDX[n]],np.float64)*1e-3
# ---- esqueleto reducido
KEEP=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','head','eye.L','eye.R']
for s in 'LR':
    KEEP+=[f'clavicle.{s}',f'shoulder01.{s}',f'upperarm01.{s}',f'upperarm02.{s}',f'lowerarm01.{s}',f'lowerarm02.{s}',f'wrist.{s}']
    KEEP+=[f'finger{f}-{j}.{s}' for f in range(1,6) for j in range(1,4)]
    KEEP+=[f'upperleg01.{s}',f'upperleg02.{s}',f'lowerleg01.{s}',f'lowerleg02.{s}',f'foot.{s}',f'toe2-1.{s}']
def clean(n): return n.replace('____head','')
par={}
for i,n in enumerate(BN):
    c=clean(n); p=i
    while p>=0 and clean(BN[p])==c: p=BP[p]
    par.setdefault(c,clean(BN[p]) if p>=0 else None)
def mapb(c):
    if re.match(r'toe',c): return 'toe2-1.'+c[-1]
    while c not in KEEP: c=par[c] or 'root'
    return c
def kpar(c):
    p=par[c]
    while p and p not in KEEP: p=par[p]
    return p
KEEP=[k for k in KEEP if k in par]
order=[]
def add(k):
    if k in order: return
    if kpar(k): add(kpar(k))
    order.append(k)
for k in KEEP: add(k)
BI={k:i for i,k in enumerate(order)}
BMAP=np.array([BI[mapb(clean(n))] for n in BN])
def reweigh(si,sw,n,infl=4):
    si=np.array(si).reshape(n,infl); sw=np.array(sw,np.float64).reshape(n,infl)
    oi=np.zeros((n,4),np.uint8); ow=np.zeros((n,4))
    for v in range(n):
        d={}
        for b,w in zip(BMAP[si[v]],sw[v]):
            if w>0: d[b]=d.get(b,0)+w
        L=sorted(d.items(),key=lambda x:-x[1])[:4] or [(0,1)]
        s=sum(w for _,w in L)
        for j,(b,w) in enumerate(L): oi[v,j]=b; ow[v,j]=w/s
    return oi,ow
def quads(o):
    F=np.array(o['faces']).reshape(-1,10); assert (F[:,0]==11).all(); return F[:,1:5],F[:,5],F[:,6:10]
FV,FM,FT=quads(base); UV0=np.array(base['uvs'][0]).reshape(-1,2)
MAT=[m['DbgName'] for m in base['materials']]
BW=reweigh(base['skinIndices'],base['skinWeights'],len(V0))
E='expression/units/caucasian/'
EXPR={'blinkL':[('eye-left-closure',1)],'blinkR':[('eye-right-closure',1)],
 'browUp':[('eyebrows-left-up',1),('eyebrows-right-up',1)],'browDown':[('eyebrows-left-down',1),('eyebrows-right-down',1)],
 'browSad':[('eyebrows-left-inner-up',1),('eyebrows-right-inner-up',1)],
 'smile':[('mouth-corner-puller',1),('mouth-upward-retraction',.25)],'open':[('mouth-open',1)],
 'sad':[('mouth-depression',.8)],'kiss':[('mouth-pursing',.8),('mouth-protusion',.7)],'wide':[('mouth-retraction',.9)],
 'press':[('mouth-compression',1)],'squint':[('eye-left-slit',1),('eye-right-slit',1)],'eyesWide':[('eye-left-opened-up',1),('eye-right-opened-up',1)],
 'nose':[('nose-left-elevation',1),('nose-right-elevation',1)]}
ENAMES=list(EXPR)
ED=[sum(tg(E+a)*w for a,w in EXPR[k]) for k in ENAMES]

def buildpart(out,name,pos,morphs,fv,ft,uv,bw,mat):
    # indexa (vertice,uv), normales suaves por vertice de posicion
    key=fv.astype(np.int64)*1000003+ft; u,first,inv=np.unique(key.ravel(),return_index=True,return_inverse=True)
    vi=fv.ravel()[first]; ti=ft.ravel()[first]; inv=inv.reshape(-1,4)
    tri=np.concatenate([inv[:,[0,1,2]],inv[:,[0,2,3]]]); 
    def nrm(P):
        q=fv; n=np.cross(P[q[:,2]]-P[q[:,0]],P[q[:,3]]-P[q[:,1]]); N=np.zeros_like(P)
        for c in range(4): np.add.at(N,q[:,c],n)
        return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    N=nrm(pos)
    ok=(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2]); tri=tri[ok]
    ms=[]
    for k,m in zip(ENAMES,morphs):
        dp=m[vi]; sel=np.where(np.abs(dp).max(1)>0.0006)[0]
        if len(sel)<3: continue
        dn=(nrm(pos+m)-N)[vi][sel]
        ms.append(dict(n=k,i=out.put(sel.astype(np.uint16)),p=out.put((dp[sel]*0.1*20000).clip(-32767,32767).round().astype(np.int16)),d=out.put((dn*16000).clip(-32767,32767).round().astype(np.int16))))
    bi,ww=bw; w8=np.round(ww[vi]*255).astype(int); w8[:,0]+=255-w8.sum(1)
    out.parts.append(dict(name=name,mat=mat,nv=len(vi),pos=out.put((pos[vi]*0.1-out.off).astype(np.float32)),nor=out.put((N[vi]*32767).round().astype(np.int16)),
      uv=out.put(uv[ti].astype(np.float32)),si=out.put(bi[vi].astype(np.uint8)),sw=out.put(w8.astype(np.uint8)),idx=out.put(tri.astype(np.uint16)),morphs=ms))
class Out:
    def __init__(s): s.b=bytearray(); s.parts=[]
    def put(s,a):
        while len(s.b)%4: s.b.append(0)
        o=len(s.b); s.b+=a.tobytes(); return [o,a.size,{'f4':'f','i2':'s','u2':'S','u1':'B'}[a.dtype.str[1:]]]
TEX={}
def tex(path,name,size=1024,fn=None,q=86):
    if name in TEX: return name
    im=Image.open(path); im=im.convert('RGBA') if im.mode in('P','LA','RGBA') else im.convert('RGB')
    if max(im.size)>size: im=im.resize((size,size*im.size[1]//im.size[0]),Image.LANCZOS)
    if fn: im=fn(im)
    if im.mode=='RGBA' and np.array(im)[...,3].min()>250: im=im.convert('RGB')
    f=name+('.webp' if im.mode=='RGBA' else '.jpg'); im.save(f'{OUT}/{f}',quality=q); TEX[name]=f; return name
def recolor(rgb,sat=.0,hue_from=None):
    def fn(im):
        a=np.array(im.convert('RGB')).astype(float)/255; mx=a.max(2); mn=a.min(2)
        blue=np.clip((a[...,2]-a[...,0])*6,0,1); H,W=mx.shape
        m=TEEMASK(a); g=a.mean(2); lg=((a[...,0]>a[...,2]*.9)&(m>.3)); lg=np.array(Image.fromarray((lg*255).astype(np.uint8)).filter(__import__('PIL.ImageFilter',fromlist=['x']).MaxFilter(9)))>0; med=np.median(g[(m>.5)&~lg]); rs=np.random.RandomState(1); g=np.where(lg,med*(1+rs.normal(0,.05,g.shape)),g); g=g/np.maximum(g[m>.5].mean(),1e-3)*.62
        new=np.clip(g[...,None]*np.array(rgb),0,1); r=a*(1-m[...,None])+new*m[...,None]
        return Image.fromarray((r*255).astype(np.uint8))
    return fn
def TEEMASK(a):
    # la camiseta azul/naranja frente a la mezclilla: por tono saturado
    s=(a.max(2)-a.min(2))/np.maximum(a.max(2),1e-3)
    m=((s>.62)).astype(np.uint8)*255
    from PIL import ImageFilter
    im=Image.fromarray(m).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1))
    return np.array(im)/255.
def proxy(kind,name):
    return json.load(open(f'{D}proxies/{kind}/{name}/{name}.json')),f'{D}proxies/{kind}/{name}/'
def fit(p,P):
    r=np.array(p['ref_vIdxs']); w=np.array(p['weights']); o=np.array(p['offsets'],np.float64)
    return (P[r]*w[...,None]).sum(1)+o
def fitd(p,M):
    r=np.array(p['ref_vIdxs']); w=np.array(p['weights']); return (M[r]*w[...,None]).sum(1)

def char(cid,gender,tweaks,skin,hair,clothes,brow,eyes_col,muscle='averagemuscle',weight='averageweight',height=0.0,extra_hairs=()):
    P=V0.copy(); g=gender
    P+=tg(f'macrodetails/caucasian-{g}-young')
    P+=tg(f'macrodetails/universal-{g}-young-{muscle}-{weight}')
    pr=f'macrodetails/proportions/{g}-young-{muscle}-{weight}-idealproportions'
    if pr in IDX: P+=tg(pr)*.6
    if height: P+=tg(f'macrodetails/height/{g}-young-{muscle}-{weight}-{"max" if height>0 else "min"}height')*abs(height)
    for n,w in tweaks.items():
        if '/lr-' in n:
            for q in 'lr': P+=tg(n.replace('/lr-',f'/{q}-'))*w
        elif n in IDX: P+=tg(n)*w
        else: print('  falta',n)
    out=Out(); joints={}
    for k in order:
        ids=JP[k+'____head']; joints[k]=P[ids].mean(0)*0.1
    tails={k:P[JP[k+'____tail']].mean(0)*0.1 for k in order if k+'____tail' in JP}
    ground=(P[np.unique(FV[FM==MAT.index('body')])][:,1]).min()*0.1
    out.off=np.array([0,ground,0])
    M=[m for m in ED]
    dele=np.zeros(len(V0),bool); prox=[]
    for kind,n,mat in clothes:
        p,_=proxy(kind,n); prox.append((p,mat)); dv=np.array(p['metadata'].get('deleteVerts',[]))
        if len(dv)==len(V0): dele|=dv.astype(bool)
    f=FM==MAT.index('body'); f&=~dele[FV].all(1)
    buildpart(out,'body',P,M,FV[f],FT[f],UV0,BW,dict(k='skin',map=skin))
    def addp(p,mat,name):
        q,_,t=quads(p); n=len(p['ref_vIdxs']); 
        buildpart(out,name,fit(p,P),[fitd(p,m) for m in M],q,t,np.array(p['uvs'][0]).reshape(-1,2),reweigh(p['skinIndices'],p['skinWeights'],n,p['influencesPerVertex']),mat)
    for (p,mat) in prox: addp(p,mat,p['metadata']['name'])
    for kind,n,mat,nm in [('eyes','HighPolyEyes',dict(k='eye',map=eyes_col),'eyes'),('eyebrows',brow,dict(k='brow',map='brow_'+brow),'brows'),('eyelashes','eyelashes02',dict(k='lash',map='lash'),'lashes'),('teeth','Teeth_Base',dict(k='teeth',map='teeth'),'teeth')]+[('hair',h,dict(k='hair',map='hair_'+h),'hair_'+h) for h in (hair,)+tuple(extra_hairs)]:
        p,d=proxy(kind,n); addp(p,mat,nm)
        if kind=='eyebrows' or kind=='eyelashes' or kind=='teeth' or kind=='hair':
            t=p['materials'][0].get('mapDiffuse'); tex(d+t,mat['map'],1024 if kind=='hair' else 512)
    off=out.off
    js=dict(id=cid,h=float(P[np.unique(FV[FM==0])][:,1].max()*.1-ground),expr=ENAMES,bones=[dict(n=k,p=(order.index(kpar(k)) if kpar(k) else -1),h=[round(float(x),5) for x in joints[k]-off],t=[round(float(x),5) for x in tails.get(k,joints[k])-off]) for k in order],parts=out.parts,tex=None)
    CH.append((cid,js,out)); print(cid,'alto',round(js['h'],3),'bones',len(order),'verts',sum(p['nv'] for p in out.parts),'KB',len(out.b)//1024,[p['name'] for p in out.parts])
CH=[]
def ck(n):
    if not any(n in k for k in IDX): print('??',n)
S=D+'skins/'
tex(S+'young_caucasian_male/textures/young_lightskinned_male_diffuse.png','skin_m1'); tex(S+'young_caucasian_male/textures/young_lightskinned_male_diffuse2.png','skin_m2')
tex(S+'young_african_male/textures/young_darkskinned_male_diffuse.png','skin_m3'); tex(S+'young_asian_male/textures/young_lightskinned_male_diffuse3.png','skin_m4')
tex(S+'young_caucasian_female/textures/young_lightskinned_female_diffuse.png','skin_f1'); tex(S+'young_caucasian_female/textures/young_lightskinned_female_diffuse2.png','skin_f2')
tex(S+'young_african_female/textures/young_darkskinned_female_diffuse.png','skin_f3'); tex(S+'young_asian_female/textures/young_lightskinned_female_diffuse3.png','skin_f4')
import glob
et=sorted(glob.glob(D+'proxies/eyes/HighPolyEyes/textures/*')+glob.glob(D+'proxies/eyes/Low-Poly/textures/*')+glob.glob(D+'proxies/eyes/*/*.png')); print([os.path.basename(e) for e in et])
for c in ('brown','blue','green','bluegreen','grey'):
    m=[e for e in et if 'HighPoly' in e and os.path.basename(e)==c+'_eye.png']
    if m: tex(m[0],'eye_'+c,512)
def cl(n,key,fn=None):
    d=f'{D}proxies/clothes/{n}/textures/'; tex(d+f'{n}_diffuse.png',key,1024,fn)
    nm=d+f'{n}_normal.png'; nn=None
    if os.path.exists(nm): nn=tex(nm,n+'_n',1024)
    return ('clothes',n,dict(k='cloth',map=key,normal=nn))
LEAN={'armslegs/lr-upperarm-shoulder-muscle-decr':.8,'armslegs/lr-upperarm-muscle-decr':.3,'torso/torso-scale-horiz-decr':.25,'neck/neck-scale-horiz-less':.2}
SOFT={'eyes/lr-eye-size-big':.35,'mouth/mouth-lowerlip-volume-inflate':.45,'mouth/mouth-upperlip-volume-inflate':.5,'mouth/mouth-angles-up':.35,'nose/nose-scale-horiz-decr':.35,'nose/nose-scale-vert-decr':.2,'chin/chin-width-min':.35}
char('jake','male',{**LEAN,'mouth/mouth-angles-up':.4,'chin/chin-prominent-more':.3,'head/head-rectangular':.25,'eyes/lr-eye-size-big':.25,'nose/nose-hump-morehump':.25,'mouth/mouth-laugh-lines-in':.4},'skin_m1','short02',[cl('male_casualsuit01','cl_jake'),cl('shoes05','sh05')],'eyebrow001','eye_blue',height=.12)
char('mandy','female',{**SOFT,'head/head-oval':.5,'cheek/lr-cheek-bones-out':.4,'nose/nose-point-up':.3,'armslegs/lr-upperarm-shoulder-muscle-decr':.6},'skin_f1','ponytail01',[cl('female_casualsuit02','cl_mandy',recolor((.80,.42,.30))),cl('shoes02','sh02')],'eyebrow010','eye_green',height=.1)
char('player_m','male',{**LEAN,'head/head-oval':.4,'mouth/mouth-angles-up':.25,'chin/chin-jaw-drop-less':.2},'skin_m2','short04',[cl('male_casualsuit04','cl_pm',recolor((.42,.47,.38))),cl('shoes02','sh02')],'eyebrow001','eye_brown',height=-.05,extra_hairs=('short01','short03'))
char('player_f','female',{**SOFT,'head/head-round':.2,'head/head-diamond':.3,'armslegs/lr-upperarm-shoulder-muscle-decr':.6},'skin_f2','long01',[cl('female_casualsuit01','cl_pf',recolor((.36,.50,.56))),cl('shoes05','sh05')],'eyebrow010','eye_brown',height=.1,extra_hairs=('braid01' if os.path.isdir(D+'proxies/hair/braid01') else 'Braid01','bob01'))
for cid,js,out in CH:
    js['tex']=TEX; j=json.dumps(js,separators=(',',':')).encode(); 
    while (len(j)+4)%4: j+=b' '
    open(f'{OUT}/{cid}.bin','wb').write(struct.pack('<I',len(j))+j+out.b)
