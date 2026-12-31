import subprocess,wave,base64,os
from concurrent.futures import ThreadPoolExecutor
from piper_tts import PiperVoice, SynthesisConfig
V={'les':'en_US-lessac-medium','rya':'en_US-ryan-medium',**{v:f'en_US-{v}-medium' for v in ('john','norman','bryce','hfc_male')}}
FX={'tape':'highpass=f=260,lowpass=f=3400,acompressor=threshold=-22dB:ratio=6:makeup=6,vibrato=f=1.3:d=0.18,volume=1.1',
'near':'highpass=f=90,acompressor=threshold=-20dB:ratio=4:makeup=4,aecho=0.8:0.5:38:0.18',
'radio':'highpass=f=420,lowpass=f=2900,acompressor=threshold=-26dB:ratio=9:makeup=8,acrusher=bits=9:mix=0.35',
'pa':'highpass=f=350,lowpass=f=3400,aecho=0.8:0.6:60|110:0.35|0.2,acompressor=threshold=-20dB:ratio=5:makeup=4',
'mim':'asetrate=22050*0.82,aresample=22050,lowpass=f=2800,vibrato=f=4.5:d=0.35,aecho=0.8:0.7:90|230:0.4|0.3',
'joe':'asetrate=22050*0.86,aresample=22050,lowpass=f=3400,aecho=0.8:0.6:70|160:0.28|0.18,acompressor=threshold=-20dB:ratio=5:makeup=5',
'fed':'asetrate=22050*0.8,aresample=22050,atempo=1.1,lowpass=f=2600,aecho=0.8:0.6:40:0.4,acompressor=threshold=-20dB:ratio=6:makeup=5'}
L=[('intro','les','pa',1.1,"Odyssey nine. Zero two, forty, U T C. Orbit stable. All five crew members on board."),
('signal','les','pa',1.1,"Attention. Unidentified frequency. Origin: inside Jupiter."),
('black','les','pa',1.15,"Total power failure. Bulkheads sealed. Crew members alive: one. Correction. Five."),
('m_dear','les','mim',1.35,"CaseOh, my dear. Look at me."),
('feds','rya','fed',1.05,"This tape was recovered in twenty eleven. It was ordered covered up. Fifteen years later, the crew of Odyssey nine came home. None of them had a pulse."),
('secret','rya','tape',1.2,"There were never five crew members, captain. There were four. And one key. Thank you for not opening the door to Earth.")]
C=[
('f1','john','near',1.0,"Morning, Captain. Jupiter looks angry today."),
('f2','john','near',1.0,"Everybody is in the mess hall. They won't take the photo without you."),
('d1','bryce','near',.92,"Yo, Captain! Get over here! First humans to see Jupiter this close, bro!"),
('m1','norman','near',1.0,"I already practiced my smile. O Algo."),
('j1','hfc_male','near',1.0,"Hurry up, I left the radio on. I keep hearing something in there."),
('p1','hfc_male','near',1.0,"Captain, come with me to comms. You need to hear this."),
('j2','hfc_male','near',1.08,"Listen. It comes from inside the planet. It's a song."),
('j3','hfc_male','near',1.2,"And it knows your name."),
('m2','norman','radio',1.0,"Captain? I'm in the cargo bay. Something was floating outside, so I brought it in."),
('m3','norman','near',1.0,"It's just a key. A really big key."),
('m4','norman','near',1.12,"Captain, it wasn't looking at you a second ago."),
('k3','john','radio',.95,"Captain, all the instruments just died. Come back to the bridge. Now."),
('k4','john','radio',.95,"I'm going to medical. Stay out of the dark, Captain. There's something on the ship."),
('s1','bryce','radio',.88,"Captain, it's Darren! They took Mateo! I'm trapped in the reactor, shut the steam valve!"),
('s2','bryce','near',.98,"Thank you, bro. There's something in the pipes. It was whispering with Mateo's voice."),
('s3','bryce','near',.95,"Hit the breaker. Joe is alone in comms."),
('k5','john','radio',1.12,"Captain. Joe is calling me from the hallway. But you said Joe is dead."),
('s4','bryce','radio',1.0,"Captain, it's only you and me now. I'm in the mess hall. Please hurry."),
('s5','bryce','near',1.12,"Captain? Is that really you?"),
('w1','john','mim',1.3,"Captain. We are all here."),
('w2','bryce','mim',1.3,"We are waiting for you."),
('w3','norman','mim',1.35,"Why did you leave us?"),
('g1','norman','near',1.0,"Captain, wake up! It's me."),
('g2','norman','near',.98,"They only took the suit. I was hiding in the vents the whole time."),
('g3','norman','near',.82,"They're coming! Run, Captain! Run!"),
('g4','norman','near',.85,"Jump! Don't look down!"),
('g5','norman','near',.9,"There's an escape pod past the canyon! Hold on!"),
('g6','norman','near',.98,"It's too far for both of us. Somebody has to hold them back."),
('g7','norman','near',1.05,"Jump, Captain. That's an order. Or something."),
('g8','norman','radio',1.12,"Tell them my name, Captain. Mateo. O Algo."),
('h1','norman','near',.85,"Get in the rover! I drive, you shoot!"),
('g9','les','pa',1.1,"Escape pod ready. Crew members on board: one."),
('z1','les','pa',1.08,"Odyssey nine, this is Houston. Automatic message. There is nobody left to answer."),
('z2','hfc_male','joe',1.12,"Welcome home, Captain. You are one hundred and fifty six years late."),
('z3','hfc_male','joe',1.25,"Your crew came home before you, Captain. They are waiting."),
('z4','hfc_male','joe',1.25,"My antenna! Keys, bring me the captain."),
('z5','bryce','near',1.12,"Captain? Is that you? I am so cold. Come closer."),
('z6','john','near',1.08,"Darren was a key, Captain. Trust me. I am the real one."),
('z7','norman','radio',1.0,"Captain, it's me. Mateo. Only Mateo."),
('z8','norman','near',1.0,"Don't shoot, Captain. It's really me. I'm Mateo. Or something."),
('z9','hfc_male','joe',1.15,"Joe died in twenty eleven. They all did. We only kept the voices."),
('kc','john','radio',1.08,"Captain, I locked myself in. There is a spare key card in the crew quarters."),
('sf','bryce','radio',1.02,"Captain, the doors have no power here. Get a fuse from the storage bay. Please hurry."),
('an','les','pa',1.12,"Antenna offline. Manual start required. Observatory."),
('cr','les','pa',1.2,"Tube one. Commander Baker. Status, deceased. Status, replaced."),
('n1','norman','near',1.22,"Captain, it's me, Mateo. Wake up."),
('n2','norman','near',1.2,"The others are waiting for us. On the other side."),
('n3','norman','near',1.2,"Take the radio. Then get in. I will drive."),
('n4','norman','near',1.2,"Don't look at the walls, Captain. They are only keys."),
('r1','norman','radio',1.0,"Captain? This is Mateo. Can you hear me?"),
('r2','norman','radio',1.0,"I'm at the escape pod. I have been alone here since the crash."),
('r3','norman','radio',1.15,"Captain. Then who is driving?"),
('n5','norman','near',1.35,"Turn off the radio, Captain."),
('r4','norman','radio',1.0,"Ask him for his full name."),
('n6','norman','near',1.45,"Mateo. Only Mateo."),
('r5','norman','radio',.95,"That is not me. When you reach the cliff, jump. I'm on the other side."),
('n7','norman','mim',1.35,"You were not supposed to know."),
('r6','norman','near',.88,"Captain, over here, jump!"),
('r7','norman','near',1.0,"I got you, Captain. It's really me."),
('u1','norman','near',.9,"Captain, shoot him! He is the fake one!"),
('u2','norman','near',.9,"No! It's me, Captain! Shoot him!"),
('u3','norman','near',1.0,"I'm Mateo! Or something!"),
('u4','norman','near',1.0,"I am Mateo. Only Mateo."),
('r8','norman','near',1.0,"There is only one seat. I will hold them back. Go, Captain. That's an order. Or something."),
('za','norman','near',1.0,"I'm holding him, Captain! Shoot him now!"),
('zb','norman','near',1.05,"We did it, Captain. Or something."),
('zd','norman','mim',1.4,"Only one, Captain."),
('ze','bryce','mim',1.25,"Darren died on the ship, Captain. We just liked his voice."),
('zc','les','pa',1.15,"Human life signs in Houston. One."),
('q1','norman','radio',1.0,"Captain, get to the top of the hill. They are all coming."),
('q2','norman','radio',1.0,"Here comes another wave. Do not let them reach you."),
('q3','norman','radio',1.15,"The lights are going out, Captain. Look around you."),
('q4','norman','radio',.95,"It's the big one! Shoot it in the eye!"),
('q5','norman','radio',1.15,"No one is coming to get us, Captain. Hold on. Or something."),
]
L+=[(n,v,fx,ls,t) for n,v,fx,ls,t in C]
W={k:PiperVoice.load(v+'.onnx') for k,v in V.items()}
os.makedirs('oe',exist_ok=True)
def do(l):
    n,v,fx,ls,t=l
    if os.path.exists(f'oe/{n}.mp3'): return  # borra el mp3 para regenerarlo
    with wave.open(f'oe/{n}.wav','wb') as w: W[v].synthesize_wav(t,w,syn_config=SynthesisConfig(length_scale=ls))
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'oe/{n}.wav','-ac','1','-ar','22050','-af',FX[fx]+',alimiter=limit=0.9','-c:a','pcm_s16le',f'oe/{n}_fx.wav'],check=True)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'oe/{n}_fx.wav','-b:a','40k',f'oe/{n}.mp3'],check=True)
with ThreadPoolExecutor(4) as e: list(e.map(do,L))
R='/home/user/Web-maker-/odyssey-9/'
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
open(R+'src/voices.js','w').write('// Voces de la nave (Piper TTS, inglés) en MP3 base64. Generado con tools/voces.py\nexport default {\n'+''.join(f'  {n}: "{b(f"oe/{n}.mp3")}",\n' for n,*_ in L)+'};\n')
M='../vid/m/'
open(R+'src/media.js','w').write('// Grabaciones y fotos aportadas por el usuario, en base64 para que el juego funcione sin servidor.\nexport const REC = {\n'+''.join(f'  {n}: "{b(M+n+".mp3")}",\n' for n in ('box','j67'))+'};\nexport const IMG = {\n'+''.join(f'  {n}: "data:image/jpeg;base64,{b(M+n+".jpg")}",\n' for n in ('algo','case','joe','speed','kreek','crew','j67'))+'};\n')
