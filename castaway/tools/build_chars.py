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
    N=nrm(pos); LASTVI[0]=vi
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
LASTVI=[None]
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
    f=name+('.webp' if im.mode=='RGBA' else '.jpg'); im.save(f"{OUT}/{f}",quality=q); TEX[name]=f; return name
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

def masks():
    """zonas de barba y de cuero cabelludo, tomadas de los vértices a los que se pegan la barba y el pelo corto"""
    def near(name,rad,mn=None):
        p,_=proxy('hair',name); Q=fit(p,V0); d=np.full(len(V0),9.)
        for c in range(0,len(V0),512): d[c:c+512]=np.sqrt(((V0[c:c+512,None]-Q[None])**2).sum(2).min(1))
        return (255*np.clip(1-(d-rad*.4)/(rad*.6),0,1)).astype(np.uint8)
    bd=np.maximum(near('Full_beard',.3),near('Moustache',.2)); lip=np.zeros(len(V0),bool)
    return bd,near('short04',.45)
BEARD,SCALP=masks()
def char(cid,gender,tweaks,skin,brow,eyes_col,muscle='averagemuscle',weight='averageweight',height=0.0,age=0.0,browk=1):
    P=V0.copy(); g=gender
    for ag,k in (('young',1-age),('old',age)):
        if k<=0: continue
        P+=tg(f'macrodetails/caucasian-{g}-{ag}')*k+tg(f'macrodetails/universal-{g}-{ag}-{muscle}-{weight}')*k
        pr=f'macrodetails/proportions/{g}-{ag}-{muscle}-{weight}-idealproportions'
        if pr in IDX: P+=tg(pr)*.6*k
        if height: P+=tg(f'macrodetails/height/{g}-{ag}-{muscle}-{weight}-{"max" if height>0 else "min"}height')*abs(height)*k
    for n,w in tweaks.items():
        if '/lr-' in n:
            for q in 'lr': P+=tg(n.replace('/lr-',f'/{q}-'))*w
        elif n in IDX: P+=tg(n)*w
        else: print('  falta',n)
    out=Out(); joints={k:P[JP[k+'____head']].mean(0)*0.1 for k in order}
    tails={k:P[JP[k+'____tail']].mean(0)*0.1 for k in order if k+'____tail' in JP}
    ground=(P[np.unique(FV[FM==MAT.index('body')])][:,1]).min()*0.1
    out.off=np.array([0,ground,0]); M=ED; f=FM==MAT.index('body')
    buildpart(out,'body',P,M,FV[f],FT[f],UV0,BW,dict(k='skin',map=skin)); out.parts[-1]['vi']=out.put(LASTVI[0].astype(np.uint16))
    for kind,n,mat,nm in [('eyes','HighPolyEyes',dict(k='eye',map=eyes_col),'eyes'),('eyebrows',brow,dict(k='brow',map='brow_'+brow),'brows'),('eyelashes','eyelashes02',dict(k='lash',map='lash'),'lashes'),('teeth','Teeth_Base',dict(k='teeth',map='teeth'),'teeth')]:
        p,d=proxy(kind,n); q,_,t=quads(p); nn=len(p['ref_vIdxs'])
        buildpart(out,nm,fit(p,P),[fitd(p,m) for m in M],q,t,np.array(p['uvs'][0]).reshape(-1,2),reweigh(p['skinIndices'],p['skinWeights'],nn,p['influencesPerVertex']),mat)
        if kind!='eyes': tex(d+p['materials'][0].get('mapDiffuse'),mat['map'],512)
    off=out.off
    js=dict(id=cid,h=float(P[np.unique(FV[FM==0])][:,1].max()*.1-ground),expr=ENAMES,bones=[dict(n=k,p=(order.index(kpar(k)) if kpar(k) else -1),h=[round(float(x),5) for x in joints[k]-off],t=[round(float(x),5) for x in tails.get(k,joints[k])-off]) for k in order],parts=out.parts,
      P=out.put((P*.1-off).astype(np.float32)),beard=out.put(BEARD),scalp=out.put(SCALP),tex=None)
    CH.append((cid,js,out)); PP[cid]=P; print(cid,'alto',round(js['h'],3),'KB',len(out.b)//1024)
PP={}
# ---- prendas, peinados y accesorios: se guardan pegados a la malla base y el juego los ajusta a cada cuerpo
def comps(q,n):
    par=np.arange(n)
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for r in q:
        a=f(r[0])
        for b in r[1:]: par[f(b)]=a
    return np.array([f(i) for i in range(n)])
def nrmq(P,q):
    n=np.cross(P[q[:,2]]-P[q[:,0]],P[q[:,3]]-P[q[:,1]]); N=np.zeros_like(P)
    for c in range(4): np.add.at(N,q[:,c],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
BODYQ=FV[FM==MAT.index('body')]; BODYV=np.unique(BODYQ)
ITEMS=[]
def item(iid,kind,name,mat,ref='mandy',sel=None,keep=None,shift=None,cover=True,parts=None,morph=False,size=1024,texfn=None,edge=.1):
    """sel(comp_y0,comp_y1,n): piezas que se quedan · keep(Y): filas de la malla que se quedan · shift(V)->desplazamiento extra"""
    p,d=proxy(kind,name); q,_,t=quads(p); n=len(p['ref_vIdxs']); R=np.array(p['ref_vIdxs']); W=np.array(p['weights'],np.float64); O=np.array(p['offsets'],np.float64); V=(V0[R]*W[...,None]).sum(1)+O
    c=comps(q,n); Y={r:(V[c==r][:,1].min(),V[c==r][:,1].max(),int((c==r).sum())) for r in np.unique(c)}
    if shift is not None: O=O+shift(V)
    out=Out(); uv=np.array(p['uvs'][0]).reshape(-1,2); bi,ww=reweigh(p['skinIndices'],p['skinWeights'],n,p['influencesPerVertex']); allv=[]; allq=[]
    for (psel,pm) in (parts or [(sel,mat)]):
        m=np.ones(len(q),bool)
        if psel: m&=np.array([psel(*Y[c[r[0]]]) for r in q])
        if keep: m&=keep(V[:,1])[q].all(1)
        qq,tt=q[m],t[m]; key=qq.astype(np.int64)*1000003+tt; u,first,inv=np.unique(key.ravel(),return_index=True,return_inverse=True); loc=qq.ravel()[first]; ti=tt.ravel()[first]; inv=inv.reshape(-1,4)
        tri=np.concatenate([inv[:,[0,1,2]],inv[:,[0,2,3]]]); ok=(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2]); tri=tri[ok]
        # distancia al borde abierto de la tela
        e=np.sort(np.concatenate([qq[:,[0,1]],qq[:,[1,2]],qq[:,[2,3]],qq[:,[3,0]]]),1); e=e[e[:,0]!=e[:,1]]; ue,cnt=np.unique(e,axis=0,return_counts=True); be=ue[cnt==1]
        B=np.concatenate([V[be[:,0]],V[be[:,1]],V[be].mean(1)]) if len(be) else np.zeros((0,3)); dd=np.full(len(loc),9.)
        if len(B): dd=np.sqrt(((V[loc][:,None]-B[None])**2).sum(2).min(1))
        ul,li=np.unique(loc,return_inverse=True)
        w8=np.round(ww[loc]*255).astype(int); w8[:,0]+=255-w8.sum(1); ms=[]
        if morph:
            N0=nrmq(V,q)
            for k,mm in zip(ENAMES,ED):
                dv=fitd(p,mm); dp=dv[loc]; s=np.where(np.abs(dp).max(1)>.0006)[0]
                if len(s)<3: continue
                dn=(nrmq(V+dv,q)-N0)[loc][s]; ms.append(dict(n=k,i=out.put(s.astype(np.uint16)),p=out.put((dp[s]*2000).clip(-32767,32767).round().astype(np.int16)),d=out.put((dn*16000).clip(-32767,32767).round().astype(np.int16))))
        out.parts.append(dict(name=iid,mat=pm,nv=len(loc),vi=out.put(li.astype(np.uint16)),ref=out.put(R[ul].astype(np.uint16)),w=out.put(W[ul].astype(np.float32)),off=out.put((O[ul]*.1).astype(np.float32)),uv=out.put(uv[ti].astype(np.float32)),si=out.put(bi[loc].astype(np.uint8)),sw=out.put(w8.astype(np.uint8)),edge=out.put((dd*25.5*3.3).clip(0,255).astype(np.uint8)),idx=out.put(tri.astype(np.uint16)),morphs=ms)); allq.append((qq,B))
    hdr=dict(id=iid,parts=out.parts)
    if cover:
        P=PP[ref]; G=(P[R]*W[...,None]).sum(1)+O; qq=np.concatenate([a for a,_ in allq]); S_=np.concatenate([G[np.unique(qq)],G[qq].mean(1),G[qq[:,[0,1]]].mean(1),G[qq[:,[1,2]]].mean(1)]); vb=np.concatenate([b for _,b in allq])
        ev=[]; 
        for a,_ in allq:
            e=np.sort(np.concatenate([a[:,[0,1]],a[:,[1,2]],a[:,[2,3]],a[:,[3,0]]]),1); e=e[e[:,0]!=e[:,1]]; ue,cnt=np.unique(e,axis=0,return_counts=True); ev.append(ue[cnt==1])
        ev=np.concatenate(ev); BB=np.concatenate([G[ev[:,0]],G[ev[:,1]],G[ev].mean(1)]) if len(ev) else np.full((1,3),99.)
        N=nrmq(P,BODYQ); cv=np.zeros(len(V0),bool)
        for c0 in range(0,len(BODYV),256):
            v=BODYV[c0:c0+256]; D=S_[None]-P[v][:,None]; h=(D*N[v][:,None]).sum(2); lat=np.sqrt(np.maximum((D*D).sum(2)-h*h,0)); cv[v]=((h>-.06)&(h<.55)&(lat<.17)).any(1)&(np.sqrt(((BB[None]-P[v][:,None])**2).sum(2).min(1))>edge)
        hdr['cover']=out.put(np.packbits(cv,bitorder='little')); hdr['ncov']=int(cv.sum())
    f=mat.get('map') if mat else None
    for (_,pm) in (parts or [(sel,mat)]):
        if pm.get('map') and pm['map'] not in TEX: tex(d+(pm.pop('src',None) or p['materials'][0].get('mapDiffuse')),pm['map'],size,texfn)
        nm=p['materials'][0].get('mapNormal'); pm.pop('src',None)
        if pm['k']=='cloth' and nm and os.path.exists(d+nm) and pm.get('normal')!=0: pm['normal']=tex(d+nm,pm['map']+'_n',1024)
        elif 'normal' in pm and not pm['normal']: pm.pop('normal')
    ITEMS.append((iid,hdr,out)); print(iid,'v',sum(x['nv'] for x in out.parts),'KB',len(out.b)//1024,'cubre',hdr.get('ncov'))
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
LEAN={'armslegs/lr-upperarm-shoulder-muscle-decr':.8,'armslegs/lr-upperarm-muscle-decr':.3,'torso/torso-scale-horiz-decr':.25,'neck/neck-scale-horiz-less':.2}
SOFT={'eyes/lr-eye-size-big':.35,'mouth/mouth-lowerlip-volume-inflate':.45,'mouth/mouth-upperlip-volume-inflate':.5,'mouth/mouth-angles-up':.35,'nose/nose-scale-horiz-decr':.35,'nose/nose-scale-vert-decr':.2,'chin/chin-width-min':.35}
tex(S+'middleage_caucasian_male/textures/middleage_lightskinned_male_diffuse.png','skin_m5'); tex(S+'middleage_caucasian_female/textures/middleage_lightskinned_female_diffuse.png','skin_f5')
char('jake','male',{**LEAN,'head/head-rectangular':.35,'head/head-age-more':.5,'chin/chin-prominent-more':.3,'mouth/mouth-laugh-lines-in':.8,'mouth/mouth-scale-horiz-decr':.2,'cheek/lr-cheek-volume-deflate':.45,'cheek/lr-cheek-bones-out':.35,'eyes/lr-eye-bag-out':.4,'eyebrows/eyebrows-angle-down':.3,'nose/nose-hump-morehump':.2,'forehead/forehead-scale-vert-more':.3},'skin_m5','eyebrow001','eye_green',height=.12,age=.34)
char('mandy','female',{**SOFT,'head/head-oval':.35,'head/head-round':.3,'cheek/lr-cheek-volume-inflate':.3,'mouth/mouth-lowerlip-volume-inflate':.8,'mouth/mouth-upperlip-volume-inflate':.8,'chin/chin-width-min':.15,'nose/nose-hump-morehump':.15,'nose/nose-scale-horiz-decr':.1,'armslegs/lr-upperarm-shoulder-muscle-decr':.35},'skin_f2','eyebrow009','eye_brown',height=.1)
char('player_m','male',{**LEAN,'head/head-oval':.4,'mouth/mouth-angles-up':.25,'chin/chin-jaw-drop-less':.2},'skin_m2','eyebrow001','eye_brown',height=-.05)
char('player_f','female',{**SOFT,'head/head-round':.2,'head/head-diamond':.3,'armslegs/lr-upperarm-shoulder-muscle-decr':.6},'skin_f2','eyebrow010','eye_brown',height=.1)
C=lambda key,**k:dict(k='cloth',map=key,**k); CL='clothes'; hi=lambda y0,y1,n:y1>4; lo=lambda y0,y1,n:y1<2.2 and n>200
gray=lambda g:(lambda im:Image.merge('RGB',[im.convert('L').point(lambda v:min(255,int(v*g)))]*3))
# parte de arriba
item('t_rayas',CL,'male_casualsuit03',C('cl_m3'),'jake',hi,edge=.4)
def brown(im):
    a=np.array(im.convert('RGB')).astype(float)/255; r=np.clip((a[...,0]-a[...,1]*1.18)*14,0,1)[...,None]; g=a.mean(2)[...,None]
    return Image.fromarray((255*np.clip((1-r)*g*np.array([1.15,.86,.64])+r*g*np.array([.75,1.1,.72]),0,1)).astype(np.uint8))
item('t_chaqueta',CL,'male_casualsuit05',C('cl_m5'),'jake',hi,texfn=brown,edge=.5)
item('t_larga',CL,'male_casualsuit02',C('cl_m2'),'jake',hi,edge=.25)
item('t_playera',CL,'male_casualsuit06',C('cl_m6'),'jake',hi)
item('t_casual',CL,'male_casualsuit04',C('cl_pm'),'player_m',hi,texfn=recolor((.42,.47,.38)))
item('t_manga',CL,'female_casualsuit01',C('cl_pf'),'player_f',hi,texfn=recolor((.36,.50,.56)))
item('t_nudo',CL,'Sleeveless',C('cl_nudo'),'mandy')
item('t_tirantes',CL,'Tank_Top_01',C('cl_tank'),'mandy')
item('t_camo',CL,'short_tail_camo_tee',C('cl_camo'),'mandy')
item('t_bikini',CL,'female_top_01',C('cl_bik',normal=0),'mandy',texfn=gray(1.5),size=512)
item('e_bano',CL,'F_One-piece_Swimsuit_01',C('cl_uno'),'mandy')
# parte de abajo
item('b_jeans',CL,'male_casualsuit06',C('cl_m6'),'jake',lo)
item('b_banador',CL,'male_casualsuit06',C('cl_gris',normal=0),'jake',lo,keep=lambda y:y>-3.2,texfn=gray(1.7))
item('b_ajustado',CL,'Tightjeans',C('cl_tj'),'mandy')
item('b_short',CL,'ShortJeans',C('cl_sj'),'mandy')
item('b_falda',CL,'JeansSkirt',C('cl_falda'),'mandy')
item('b_bikini',CL,'F_Bikini_01',C('cl_bik2',normal=0),'mandy',lambda a,b,n:b<2,size=512,texfn=lambda im:Image.merge('RGB',[im.convert('L').point(lambda v:int(205+v*.19))]*3))
# calzado
item('z_tenis',CL,'shoes05',C('sh05'),'player_f'); item('z_urbano',CL,'shoes02',C('sh02'),'player_m'); item('z_cuero',CL,'shoes01',C('sh01'),'jake'); item('z_botas',CL,'WinterBoots',C('sh_bota'),'mandy')
# cabeza
def brim(k):
    def f(V):
        c=(V.min(0)+V.max(0))/2; d=V-c; r=np.hypot(d[:,0],d[:,2]); inn=1.02; s=np.where(r>inn,(inn+(r-inn)*k)/np.maximum(r,1e-6),1)-1
        return np.stack([d[:,0]*s,np.zeros(len(V)),d[:,2]*s],1)
    return f
item('h_negro',CL,'Fishing_Hat_01',C('hat_n'),cover=False,shift=brim(.62),texfn=gray(.55)); item('h_pesca',CL,'Fishing_Hat_01',C('hat_p'),cover=False); item('h_fedora',CL,'fedora',C('hat_f'),cover=False); item('h_explora',CL,'pith_helmet',C('hat_e'),cover=False)
item('g_lentes',CL,'glasses',C('gl'),cover=False,parts=[(lambda a,b,n:n!=81,dict(k='metal',map='gl')),(lambda a,b,n:n==81,dict(k='lens'))])
# pelo y barba
def waves(V):
    o=np.zeros_like(V); y=V[:,1]; t=np.clip((7.0-y)/1.3,0,1); a=np.arctan2(V[:,0],V[:,2]-.2); ph=y*4.6+np.sin(a*2.5)*1.2; rad=.085*t
    o[:,0]=rad*np.sin(ph)+np.sign(V[:,0])*.10*t; o[:,2]=rad*np.cos(ph*1.07+1)+.05*t
    return o
def hgray(im):
    im=im.convert('RGBA'); a=np.array(im).astype(float); g=a[...,:3].max(2)/255; m=a[...,3]>120; md=np.median(g[m]); hi_=max(np.percentile(g[m],97),md+.02); g=np.where(g<md,g/max(md,.01)*.6,.6+(g-md)/(hi_-md)*.3); a[...,:3]=(np.clip(g,.12,1)*255)[...,None]; return Image.fromarray(a.astype(np.uint8))
H=lambda n:dict(k='hair',map='hair_'+n)
for n in ['short02','short04','short01','short03','ponytail01','long01','Braid01','bob01','bob02','afro01','curly','curly2','long2_alpha7','long_alpha7','Wig_bun_blonde']:
    item('hair_'+n,'hair',n,H(n),cover=False,texfn=hgray)
item('hair_ondas','hair','long_alpha7',H('long_alpha7'),cover=False,shift=waves)
item('f_barba','hair','Full_beard',H('barba'),cover=False,morph=True,size=512,texfn=hgray); item('f_bigote','hair','Moustache',H('bigote'),cover=False,morph=True,size=512,texfn=hgray)
# cadenas: curvas apoyadas en la piel del cuello
def chains(iid,ref='mandy'):
    P=PP[ref]; N=nrmq(P,BODYQ); nk=P[JP['neck01____head']].mean(0); out=Out(); VV=[];TT=[];R=[];off=0; BVP=P[BODYV]
    for back,front,th in ((.55,-.35,.011),(.5,-.75,.012),(.45,-1.25,.015)):
        C_=[];K=110
        for i in range(K):
            a=2*np.pi*i/K; f=(1+np.cos(a))/2; y=nk[1]+back+(front-back)*f**1.5; dr=np.array([np.sin(a),0,np.cos(a)])
            # punto de la piel más afuera en esa dirección
            o=np.array([nk[0],y,nk[2]+.15]); d=BVP-o; al=(d*dr).sum(1); la=np.linalg.norm(d-al[:,None]*dr,axis=1); g=(al>0)&(al<2.4); w=np.exp(-(la/.13)**2)*g; C_.append(o+dr*((al*w).sum()/max(w.sum(),1e-9)+.045))
        C_=np.array(C_)
        for _ in range(3): C_=(np.roll(C_,1,0)+C_*2+np.roll(C_,-1,0))/4
        T_=np.roll(C_,-1,0)-np.roll(C_,1,0); T_/=np.linalg.norm(T_,axis=1,keepdims=True); U_=np.cross(T_,[0,1,0]); U_/=np.linalg.norm(U_,axis=1,keepdims=True); W_=np.cross(T_,U_); S5=6; ring=[]
        for s5 in range(S5): an=2*np.pi*s5/S5; ring.append(C_+(U_*np.cos(an)+W_*np.sin(an))*th)
        rr=np.stack(ring,1).reshape(-1,3); VV.append(rr)
        for i in range(K):
            for s5 in range(S5):
                a_,b_,c_,d_=i*S5+s5,((i+1)%K)*S5+s5,((i+1)%K)*S5+(s5+1)%S5,i*S5+(s5+1)%S5; TT+=[[off+a_,off+b_,off+c_],[off+a_,off+c_,off+d_]]
        off+=len(rr)
        if front<-.6: # dije
            c=C_[0]+np.array([0,-.09 if front>-1 else -.17,.02]); h=.07 if front>-1 else .15; r=.045 if front>-1 else .025; pv=[c+[0,h,0],c-[0,h,0]]+[c+[r*np.cos(q),0,r*.5*np.sin(q)] for q in np.arange(6)*np.pi/3]; VV.append(np.array(pv))
            for q in range(6): TT+=[[off,off+2+(q+1)%6,off+2+q],[off+1,off+2+q,off+2+(q+1)%6]]
            off+=8
    G=np.concatenate(VV); near=BODYV[np.array([((BVP-g)**2).sum(1).argmin() for g in G])]; n=len(G); bi,ww=BW; w8=np.round(ww[near]*255).astype(int); w8[:,0]+=255-w8.sum(1)
    out.parts.append(dict(name=iid,mat=dict(k='metal',gold=1),nv=n,vi=out.put(np.arange(n).astype(np.uint16)),ref=out.put(np.repeat(near[:,None],3,1).astype(np.uint16)),w=out.put(np.tile([1,0,0],(n,1)).astype(np.float32)),off=out.put(((G-P[near])*.1).astype(np.float32)),uv=out.put(np.zeros((n,2),np.float32)),si=out.put(bi[near].astype(np.uint8)),sw=out.put(w8.astype(np.uint8)),edge=out.put(np.full(n,255,np.uint8)),idx=out.put(np.array(TT).astype(np.uint16)),morphs=[]))
    ITEMS.append((iid,dict(id=iid,parts=out.parts),out)); print(iid,n)
chains('c_cadenas')
def save(path,js,out):
    js['tex']=TEX if 'bones' in js else {p['mat'][k]:TEX[p['mat'][k]] for p in js['parts'] for k in('map','normal') if p['mat'].get(k)}; j=json.dumps(js,separators=(',',':')).encode()
    while (len(j)+4)%4: j+=b' '
    open(path,'wb').write(struct.pack('<I',len(j))+j+out.b)
for cid,js,out in CH: save(f'{OUT}/{cid}.bin',js,out)
for iid,js,out in ITEMS: save(f'{OUT}/i_{iid}.bin',js,out)
