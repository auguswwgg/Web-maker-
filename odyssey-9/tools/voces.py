import subprocess,wave,base64,os
from concurrent.futures import ThreadPoolExecutor
from piper_tts import PiperVoice, SynthesisConfig
V={'les':'en_US-lessac-medium','rya':'en_US-ryan-medium'}
FX={'tape':'highpass=f=260,lowpass=f=3400,acompressor=threshold=-22dB:ratio=6:makeup=6,vibrato=f=1.3:d=0.18,volume=1.1',
'pa':'highpass=f=350,lowpass=f=3400,aecho=0.8:0.6:60|110:0.35|0.2,acompressor=threshold=-20dB:ratio=5:makeup=4',
'mim':'asetrate=22050*0.82,aresample=22050,lowpass=f=2800,vibrato=f=4.5:d=0.35,aecho=0.8:0.7:90|230:0.4|0.3',
'fed':'asetrate=22050*0.8,aresample=22050,atempo=1.1,lowpass=f=2600,aecho=0.8:0.6:40:0.4,acompressor=threshold=-20dB:ratio=6:makeup=5'}
L=[('intro','les','pa',1.1,"Odyssey nine. Zero three, seventeen, U T C. Orbit stable. Captain Case Owen Baker on the bridge."),
('signal','les','pa',1.1,"Attention. Unidentified frequency. Origin: inside Jupiter."),
('black','les','pa',1.15,"Total power failure. Bulkheads sealed. Crew members alive: one. Correction. Five."),
('m_dear','les','mim',1.35,"CaseOh, my dear. Look at me."),
('feds','rya','fed',1.05,"This tape was recovered in twenty eleven. It was ordered covered up. Fifteen years later, the crew of Odyssey nine came home. None of them had a pulse."),
('secret','rya','tape',1.2,"There were never five crew members, captain. There were four. And one key. Thank you for not opening the door to Earth.")]
W={k:PiperVoice.load(v+'.onnx') for k,v in V.items()}
os.makedirs('oe',exist_ok=True)
def do(l):
    n,v,fx,ls,t=l
    with wave.open(f'oe/{n}.wav','wb') as w: W[v].synthesize_wav(t,w,syn_config=SynthesisConfig(length_scale=ls))
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'oe/{n}.wav','-ac','1','-ar','22050','-af',FX[fx]+',alimiter=limit=0.9','-c:a','pcm_s16le',f'oe/{n}_fx.wav'],check=True)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'oe/{n}_fx.wav','-b:a','40k',f'oe/{n}.mp3'],check=True)
with ThreadPoolExecutor(4) as e: list(e.map(do,L))
R='/home/user/Web-maker-/odyssey-9/'
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
open(R+'src/voices.js','w').write('// Voces de la nave (Piper TTS, inglés) en MP3 base64. Generado con tools/voces.py\nexport default {\n'+''.join(f'  {n}: "{b(f"oe/{n}.mp3")}",\n' for n,*_ in L)+'};\n')
M='../vid/m/'
open(R+'src/media.js','w').write('// Grabaciones y fotos aportadas por el usuario, en base64 para que el juego funcione sin servidor.\nexport const REC = {\n'+''.join(f'  {n}: "{b(M+n+".mp3")}",\n' for n in ('box','j67'))+'};\nexport const IMG = {\n'+''.join(f'  {n}: "data:image/jpeg;base64,{b(M+n+".jpg")}",\n' for n in ('algo','case','joe','speed','kreek','crew','j67'))+'};\n')
