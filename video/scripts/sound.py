"""Regenerate English narration, cue-accurate SRT and original instrumental bed."""
import argparse, hashlib, json, math, subprocess, tempfile, textwrap
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
import onnxruntime as ort
import imageio_ffmpeg
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("model", type=Path)
parser.add_argument("--prepare", nargs=2, type=int, metavar=("FIRST", "LAST"), help="Cache this inclusive range of takes without assembling the mix")
args = parser.parse_args()
# An explicit CPU session keeps resource use manageable on a laptop.
opt = ort.SessionOptions()
opt.intra_op_num_threads = 2 if args.prepare else 3
opt.inter_op_num_threads = 1
model = args.model / "kokoro-v1.0.int8.onnx"
voicefile = args.model / "voices-v1.0.bin"
engine = Kokoro.from_session(ort.InferenceSession(str(model), opt, providers=["CPUExecutionProvider"]), str(voicefile))
lines = json.loads((ROOT/"src/voice.json").read_text(encoding="utf8"))
rate = 48000
duration = 179
vox = np.zeros(rate*duration, dtype=np.float32)
cues = []
bounds = [12,30,48,74,102,126,145,165,176,179]
def stamp(sec):
    ms = round(1000*sec)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
for idx,(start,words) in enumerate(lines):
    if args.prepare and not args.prepare[0] <= idx+1 <= args.prepare[1]:
        continue
    spoken = words.replace("BracU_O(n!)","Brack You, Big O of n factorial").replace("LightGBM","Light G B M").replace(" DC ", " D C ").replace(" AC ", " A C ")
    limit = min(next(x for x in bounds if x>start), lines[idx+1][0] if idx+1<len(lines) else duration)-start-.14
    cache = Path(tempfile.gettempdir())/"shouro-speech-takes"
    cache.mkdir(exist_ok=True)
    key = hashlib.sha256(("kokoro-int8-v1-af_heart-1.04:"+spoken).encode()).hexdigest()[:20]
    take = cache/(key+".wav")
    if take.exists():
        sound, sr = sf.read(take, dtype="float32")
    else:
        if "সৌরপ্রহরী" in spoken:
            left,right = spoken.split("সৌরপ্রহরী")
            brand = engine.tokenizer.phonemize("সৌরপ্রহরী", lang="bn", norm=False)
            assert brand, "Bengali phonemization failed"
            phones = " ".join([engine.tokenizer.phonemize(left), brand, engine.tokenizer.phonemize(right)])
            sound,sr = engine.create(phones, voice="af_heart",speed=1.04,is_phonemes=True)
        else:
            sound, sr = engine.create(spoken, voice="af_heart", speed=1.04)
        with tempfile.NamedTemporaryFile(dir=cache,suffix=".wav",delete=False) as tmp:
            temp_take = Path(tmp.name)
        sf.write(temp_take,sound,sr,subtype="PCM_16")
        temp_take.replace(take)
    if args.prepare:
        print("Cached cue",idx+1,flush=True)
        continue
    if len(sound)/sr > limit:
        tempo = len(sound)/sr/(limit-.08)
        raw = subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(), "-v","error","-i",str(take),"-af",f"atempo={tempo:.6f}","-f","f32le","-"])
        sound = np.frombuffer(raw, dtype="<f4")
    clip = resample_poly(sound,rate//math.gcd(rate,sr),sr//math.gcd(rate,sr)).astype("float32")
    if len(clip)>int(rate*limit):
        # Account for the tempo filter's overlap window without truncating speech.
        clip = np.interp(np.linspace(0,len(clip)-1,int(rate*limit)),np.arange(len(clip)),clip)
    begin = round(start*rate)
    vox[begin:begin+len(clip)] = clip
    cues.append(dict(start=start,end=round(start+len(clip)/rate,3),text=words))
    print(idx+1, cues[-1]["end"],flush=True)
if args.prepare:
    raise SystemExit(0)
audio = ROOT/"public/audio"
vox *= .86/max(abs(vox).max(),.001)
sf.write(audio/"voice.wav",vox,rate,subtype="PCM_16")
(ROOT/"src/captions.json").write_text(json.dumps(cues,indent=2),encoding="utf8")
(ROOT/"output/ShouroProhori-AI.en.srt").write_text("\n\n".join(f"{i+1}\n{stamp(c['start'])} --> {stamp(c['end'])}\n"+textwrap.fill(c['text'],width=55,break_long_words=False) for i,c in enumerate(cues))+"\n",encoding="utf8")
# Slow electric-piano arpeggios, sustained open voicings and a rising harmonic accent.
mix = np.zeros((rate*duration,2),np.float32)
def note(start, length, midi, amp, pan, pad=False):
    off = round(start*rate)
    n = min(round(length*rate),len(mix)-off)
    if n<=0:return
    t = np.arange(n)/rate
    f = 440*2**((midi-69)/12)
    wave = np.sin(2*np.pi*f*t)+.23*np.sin(4*np.pi*f*t)+.09*np.sin(6*np.pi*f*t)
    if pad:
        env = np.minimum(t/1.6,1)*np.minimum((length-t)/1.9,1)
        wave = .7*wave+.3*np.sin(2*np.pi*(f+.23)*t)
    else: env = (1-np.exp(-t/.012))*np.exp(-t/1.05)*np.minimum((length-t)/.18,1)
    tone=wave*env*amp
    mix[off:off+n,0]+=tone*np.cos(pan*np.pi/2)
    mix[off:off+n,1]+=tone*np.sin(pan*np.pi/2)
chords = [(50,57,61,66),(47,54,57,62),(43,50,57,59),(45,52,59,62)]
for i,start in enumerate(np.arange(0,duration,4.8)):
    chord=chords[i%4]
    for j,n in enumerate(chord):note(start,6.4,n,.015,.2+j*.19,True)
    for j in range(4 if 102<=start<126 else 3):
        note(start+.6+j*.9,3.5,chord[(i+j)%4]+12,.029,.25+.16*j)
for sec in [12,30,48,74,102,126,145,165,176]:
    for j,pitch in enumerate([74,81]):note(sec+j*.13,1.7,pitch,.016,.35+.25*j)
fade = np.minimum(1,np.arange(len(mix))/rate/2)*np.minimum(1,np.arange(len(mix))[::-1]/rate/2.8)
sf.write(audio/"score.wav",mix*fade[:,None],rate,subtype="PCM_16")

