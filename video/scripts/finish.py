"""Finish an already rendered 5370-frame silent picture with narration and burned English captions."""
from pathlib import Path
import argparse, json, subprocess, tempfile, textwrap
import imageio_ffmpeg
from PIL import ImageFont
p=argparse.ArgumentParser()
p.add_argument("picture",type=Path)
p.add_argument("output",type=Path)
args=p.parse_args()
root=Path(__file__).resolve().parents[1]
picture=args.picture.resolve()
output=args.output.resolve()
if output.exists():raise FileExistsError(output)
cues=json.loads((root/"src/captions.json").read_text(encoding="utf8"))
assert len(cues)==len(json.loads((root/"src/voice.json").read_text(encoding="utf8")))
def stamp(sec):
    n=round(sec*100)
    return f"{n//360000}.{n//6000%60:02}.{n//100%60:02}.{n%100:02}".replace(".",":",2)
def wrap(text):
    if len(text)<=68:return text
    words=text.split()
    candidates=[(" ".join(words[:i])," ".join(words[i:])) for i in range(1,len(words))]
    left,right=min(candidates,key=lambda pair: abs(len(pair[0])-len(pair[1]))-9*pair[0].endswith((".",",","?")))
    return left+r"\N"+right
header="""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: English,Segoe UI Semibold,42,&H00FFFFFF,&H00FFFFFF,&H152B1D10,&H152B1D10,0,0,0,0,100,100,0,0,3,7,0,2,115,115,41,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
def brand_font(text):
    return wrap(text).replace("সৌরপ্রহরী", r"{\fnNoto Sans Bengali}সৌরপ্রহরী{\rEnglish}")
events=[f"Dialogue: 0,{stamp(c['start'])},{stamp(c['end'])},English,,0,0,0,,{brand_font(c['text'])}" for c in cues]
with tempfile.TemporaryDirectory(prefix="shouro-subtitles-") as temp:
    import shutil
    shutil.copy(root/"public/brand/NotoSansBengali.ttf",temp)
    (Path(temp)/"captions.ass").write_text(header+"\n".join(events),encoding="utf-8-sig")
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),"-hide_banner","-loglevel","warning","-n","-i",str(picture),"-i",str(root/"public/audio/voice.wav"),"-i",str(root/"public/audio/score.wav"),"-filter_complex","[0:v]ass=captions.ass:fontsdir=.[v];[2:a]volume=0.72[bed];[1:a][bed]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[a]","-map","[v]","-map","[a]","-c:v","libx264","-preset","veryfast","-crf","17","-threads","3","-pix_fmt","yuv420p","-c:a","aac","-b:a","256k","-ar","48000","-ac","2","-metadata:s:a:0","language=eng","-metadata","title=সৌরপ্রহরী AI | Every watt matters.","-movflags","+faststart",str(output)],cwd=temp,check=True)

