import json,subprocess,sys,wave,os,base64
from concurrent.futures import ThreadPoolExecutor
from piper_tts import PiperVoice, SynthesisConfig
V={'ald':'es_MX-ald-medium','dav':'es_ES-davefx-medium','cla':'es_MX-claude-high','sha':'es_ES-sharvard-medium','dan':'es_AR-daniela-high'}
FX={'tape':'highpass=f=260,lowpass=f=3400,acompressor=threshold=-22dB:ratio=6:makeup=6,vibrato=f=1.3:d=0.18,acrusher=bits=9:mix=0.25,volume=1.1',
'pa':'highpass=f=400,lowpass=f=3000,aecho=0.8:0.6:60|110:0.35|0.2,acompressor=threshold=-20dB:ratio=5:makeup=4',
'mim':'asetrate=22050*0.9,aresample=22050,lowpass=f=2600,vibrato=f=4.5:d=0.35,aecho=0.8:0.7:90|230:0.4|0.3',
'fed':'asetrate=22050*0.74,aresample=22050,atempo=1.1,lowpass=f=2400,aecho=0.8:0.6:40:0.4,acompressor=threshold=-20dB:ratio=6:makeup=5'}
L=[
('intro','dan','pa',1.1,"Odyssey nueve. Cero tres, diecisiete, U T C. Órbita estable. Comandante CaseOh en el puente."),
('signal','dan','pa',1.1,"Atención. Frecuencia no identificada. Origen: el interior de Júpiter."),
('black','dan','pa',1.15,"Falla total de energía. Compuertas selladas. Tripulantes con vida: uno. Corrección. Nueve."),
('joe','ald','tape',1.12,"Aquí Joe Bart, comunicaciones. Case, si oyes esto: la cinta tiene que llegar a la Tierra. Intenté transmitirla tres veces. Las tres veces me contestó mi propia voz. Me dijo: Joe, ya puedes abrir la puerta. Yo no la abrí, Case. Pero la puerta está abierta."),
('speed','dav','tape',0.86,"¡Darren, propulsión! ¡Voy a sobrecargar el motor y a meter vapor en todos los ductos! ¡Que se quemen! ¡Odian el ruido, no, no, espera, el ruido les gusta! ¡Vienen por el ruido! Case, si se te apaga la linterna, ¡no gires el dinamo cerca de ellas! ¡Está en el techo! ¡Está en el techo!"),
('kreek','cla','tape',1.1,"Kreek, ciencias. Muestra once. No es metal, es tejido. Copian nuestro A D N, y lo copian bien, demasiado bien. Lo único que no saben copiar es el pulso. Usa el escáner antes de acercarte a nadie. A nadie, Case. Ni siquiera a mí. Hace una hora me vi pasar por el pasillo."),
('algo','sha','tape',1.2,"Especialista cuatro. Mi nombre está borrado del manifiesto. Mateo, creo. O algo. Me sellé dentro del traje para que no entraran. Pero ya estaban adentro. Escanea el traje, comandante. Luego lee mi expediente en el puente. Y luego, por favor, escanéate tú."),
('m_joe','ald','mim',1.3,"CaseOh. Abre la puerta. Soy yo, Joe. Hace mucho frío aquí."),
('m_speed','dav','mim',1.15,"¡Comandante! ¡Ayúdame! Estoy aquí. Estoy justo aquí."),
('m_kreek','cla','mim',1.3,"Case, no me dejes. Ya no me duele. Ven."),
('m_dear','cla','mim',1.5,"CaseOh, my dear. Mírame."),
('feds','sha','fed',1.05,"Esta cinta fue recuperada en dos mil once. Se ordenó su encubrimiento. Quince años después, la tripulación de la Odyssey nueve volvió a casa. Ninguno tenía pulso."),
('secret','sha','tape',1.25,"No hubo nueve tripulantes, comandante. Hubo ocho. Y una llave. Gracias por no abrir la puerta de la Tierra."),
]
W={k:PiperVoice.load(V[k]+'.onnx') for k in {l[1] for l in L}}
os.makedirs('out',exist_ok=True)
def do(l):
    n,v,fx,ls,t=l
    with wave.open(f'out/{n}.wav','wb') as w: W[v].synthesize_wav(t,w,syn_config=SynthesisConfig(length_scale=ls))
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'out/{n}.wav','-ac','1','-ar','22050','-af',FX[fx]+',alimiter=limit=0.9','-c:a','pcm_s16le',f'out/{n}_fx.wav'],check=True)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'out/{n}_fx.wav','-b:a','40k',f'out/{n}.mp3'],check=True)
with ThreadPoolExecutor(4) as e: list(e.map(do,L))
os.makedirs('../src',exist_ok=True)
d={n:base64.b64encode(open(f'out/{n}.mp3','rb').read()).decode() for n,*_ in L}
open('../src/voices.js','w').write('// Voces sintetizadas (Piper TTS) en MP3 base64. Generado con tools/voces.py\nexport default {\n'+''.join(f'  {k}: "{v}",\n' for k,v in d.items())+'};\n')
