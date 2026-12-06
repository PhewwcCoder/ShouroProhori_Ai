"""Check the delivered file, caption alignment and evidence before making a contact sheet."""
import argparse, json, math, re, shutil, subprocess
from pathlib import Path
from fractions import Fraction
import imageio_ffmpeg
import numpy as np
import soundfile as sf
from PIL import Image,ImageDraw,ImageFont

root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument("file",type=Path)
args=p.parse_args()
file=args.file.resolve()
ff=imageio_ffmpeg.get_ffmpeg_exe()
probe=shutil.which("ffprobe") or str(next((root/"node_modules/@remotion").glob("compositor-*/ffprobe.exe")))
res=subprocess.check_output([probe,"-v","error","-show_streams","-show_format","-of","json",str(file)])
info=json.loads(res)
v=next(s for s in info["streams"] if s["codec_type"]=="video")
a=next(s for s in info["streams"] if s["codec_type"]=="audio")
assert (v["width"],v["height"],v["codec_name"],v["pix_fmt"] in ("yuv420p","yuvj420p"))==(1920,1080,"h264",True)
assert Fraction(v["avg_frame_rate"])==30 and int(v["nb_frames"])==5370
assert a["codec_name"]=="aac" and a["sample_rate"]=="48000" and a["channels"]==2
assert abs(float(info["format"]["duration"])-179)<.04
cues=json.loads((root/"src/captions.json").read_text(encoding="utf8"))
srt=(root/"output/ShouroProhori-AI.en.srt").read_text(encoding="utf8").strip().split("\n\n")
script=json.loads((root/"src/voice.json").read_text(encoding="utf8"))
assert len(srt)==len(cues)==len(script)
def tosec(tc):
    h,m,s,ms=map(int,re.split(r'[:,]',tc))
    return h*3600+m*60+s+ms/1000
voice,sr=sf.read(root/"public/audio/voice.wav",dtype="float32")
assert len(voice)==sr*179
last=0
for cue,block,(start,words) in zip(cues,srt,script):
    lines=block.splitlines()
    assert " ".join(lines[2:])==words==cue["text"]
    st,en=map(tosec,lines[1].split(" --> "))
    assert abs(st-start)<.001 and abs(en-cue["end"])<.0011 and last<=st<en<=179
    assert np.max(np.abs(voice[round(st*sr):round(en*sr)]))>.035
    if st-last>.05:assert np.max(np.abs(voice[round((last+.002)*sr):round((st-.002)*sr)]))<.01
    last=en
# Decode both tracks from beginning to end and measure loudness of the delivered mix.
subprocess.run([ff,"-v","error","-xerror","-i",str(file),"-map","0:v","-map","0:a","-f","null","-"],check=True)
audio=subprocess.run([ff,"-hide_banner","-nostats","-i",str(file),"-vn","-af","loudnorm=print_format=json","-f","null","-"],capture_output=True,text=True,check=True).stderr
levels=json.loads(audio[audio.rfind("{"):audio.rfind("}")+1])
assert -21<float(levels["input_i"])<-12 and float(levels["input_tp"])<0
shots=[(3,"Solar field"),(25,"Generation gap"),(43,"Value of recovery"),(61,"Select an array"),(68,"Dust hypothesis"),(96,"Physics baseline"),(116,"Proposed ML"),(134,"Inspection priorities"),(141,"Field validation"),(162,"SDG 7.3"),(173,"Market launch"),(178,"Closing mark")]
sheet=Image.new("RGB",(1440,4*305),(241,246,249))
draw=ImageDraw.Draw(sheet)
for i,(sec,name) in enumerate(shots):
    raw=subprocess.check_output([ff,"-v","error","-ss",str(sec),"-i",str(file),"-frames:v","1","-vf","scale=472:266","-pix_fmt","rgb24","-f","rawvideo","-"])
    im=Image.frombytes("RGB",(472,266),raw)
    x,y=(i%3)*480,(i//3)*305
    sheet.paste(im,(x+4,y+4));draw.text((x+9,y+275),f"{sec//60}:{sec%60:02}   {name}",fill="#294761",font=ImageFont.load_default(size=18))
sheet.save(root/"output/storyboard.jpg",quality=91)
report=dict(filename=file.name,bytes=file.stat().st_size,frames=5370,fps=30,duration_seconds=float(info["format"]["duration"]),video="1920x1080 H.264 "+v["pix_fmt"],audio="48 kHz stereo AAC",integrated_lufs=float(levels["input_i"]),true_peak_dbtp=float(levels["input_tp"]),english_cues=len(cues),full_decode="passed",voice_to_srt="passed")
print(json.dumps(report,indent=2))
(root/"docs/verification.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")

