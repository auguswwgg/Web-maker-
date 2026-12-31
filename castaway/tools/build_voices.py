#!/usr/bin/env python3
"""Sintetiza las voces de js/dialogs.js con Kokoro-82M (Apache 2.0).
Uso: node tools/dump_lines.mjs > lines.json ; build_voices.py lines.json <carpeta con m.onnx, tok.json y voces .bin> <salida>
Salida: voice/<hablante>.bin (mp3 concatenados) + voice/index.json {texto: [hablante, inicio, largo]}"""
import sys,json,os,subprocess,io,wave,hashlib
import numpy as np
from concurrent.futures import ProcessPoolExecutor
L,MD,OUT=sys.argv[1:4]
VO={'jake':('em_alex',1.06),'mandy':('ef_dora',1.0),'radio':('em_santa',.93)}
def init():
    global S,TOK,EL,PH
    import onnxruntime as ort, espeakng_loader
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    from phonemizer.backend import EspeakBackend
    EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    o=ort.SessionOptions(); o.intra_op_num_threads=1
    S=ort.InferenceSession(MD+'/m.onnx',o); TOK=json.load(open(MD+'/tok.json'))['model']['vocab']; PH=EspeakBackend('es-419',preserve_punctuation=True,with_stress=True)
def syn(a):
    spk,txt=a; c=f'{MD}/cache/'+hashlib.md5((spk+txt).encode()).hexdigest()+'.mp3'
    if os.path.exists(c): return c
    p=PH.phonemize([txt.replace('…','...').replace('—',', ')],strip=True)[0]; ids=[TOK[x] for x in p if x in TOK][:508]
    v,sp=VO[spk]; st=np.fromfile(f'{MD}/{v}.bin',np.float32).reshape(-1,1,256)[len(ids)]
    n={i.name:i for i in S.get_inputs()}; w=S.run(None,{'input_ids':[[0,*ids,0]],'style':st,'speed':np.array([sp],np.float32)})[0].squeeze()
    if spk=='radio':
        r=np.random.RandomState(len(txt)); f=np.fft.rfft(w); q=np.fft.rfftfreq(len(w),1/24000); f*=((q>350)&(q<2900)); w=np.fft.irfft(f,len(w)); w=np.tanh(w*4)*.5+r.normal(0,.018,len(w))
    w=w/max(np.abs(w).max(),1e-3)*.92
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','24000','-ac','1','-i','-','-b:a','40k','-write_xing','0','-id3v2_version','0',c],input=w.astype(np.float32).tobytes(),check=True)
    return c
if __name__=='__main__':
    os.makedirs(MD+'/cache',exist_ok=True); os.makedirs(OUT,exist_ok=True); lines=[tuple(x) for x in json.load(open(L))]; lines=list(dict.fromkeys(lines))
    with ProcessPoolExecutor(int(os.environ.get('J','4')),initializer=init) as ex: R=list(ex.map(syn,lines,chunksize=4))
    B={};I={}
    for (s,t),c in zip(lines,R):
        d=open(c,'rb').read(); b=B.setdefault(s,bytearray()); I[s+'|'+t]=[len(b),len(d)]; b+=d
    for s,b in B.items(): open(f'{OUT}/{s}.bin','wb').write(b)
    json.dump(I,open(OUT+'/index.json','w'),ensure_ascii=False,separators=(',',':')); print(len(lines),'frases',{s:len(b)//1024 for s,b in B.items()},'KB')
