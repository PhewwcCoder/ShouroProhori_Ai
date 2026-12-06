"""Three 1280x720 thumbnail concepts from the same film assets."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import os
root=Path(__file__).resolve().parents[1]
dst=root/"output/thumbnails";dst.mkdir(parents=True,exist_ok=True)
fonts=Path(os.environ.get("WINDIR","C:/Windows"))/"Fonts"
bold=str(fonts/"segoeuib.ttf");regular=str(fonts/"segoeui.ttf")
def text(d,xy,s,size,col,heavy=True):
    if s.startswith("সৌরপ্রহরী"):
        import pymupdf
        with pymupdf.open() as doc:
            page=doc.new_page(width=180,height=60)
            css="@font-face{font-family:bn;src:url(NotoSansBengali.ttf)}*{margin:0;padding:0}span{font-family:bn;font-size:"+str(size)+"pt;color:"+col+"}"
            page.insert_htmlbox(page.rect,"<span>সৌরপ্রহরী</span>",css=css,archive=pymupdf.Archive(str(root/"public/brand")))
            px=page.get_pixmap(alpha=True)
            glyphs=Image.frombytes("RGBA",(px.width,px.height),px.samples).convert("RGBa").convert("RGBA")
            glyphs=glyphs.crop(glyphs.getbbox())
            d._image.paste(glyphs,(xy[0],xy[1]+4),glyphs)
            xy=(xy[0]+glyphs.width+1,xy[1])
            s=s[len("সৌরপ্রহরী"):]
    d.text(xy,s,font=ImageFont.truetype(bold if heavy else regular,size),fill=col,spacing=-7,stroke_width=0)
def grid(d,color):
    for x in range(0,1280,44):d.line((x,0,x,720),fill=color)
    for y in range(0,720,44):d.line((0,y,1280,y),fill=color)
im=Image.open(root/"public/brand/solar-field.webp").convert("RGB"); im=im.resize((2160,720),Image.Resampling.LANCZOS).crop((670,0,1950,720))
layer=Image.new("RGBA",im.size);ld=ImageDraw.Draw(layer)
for x in range(1280):ld.line((x,0,x,720),fill=(9,31,48,int(221-145*x/1280)))
im=Image.alpha_composite(im.convert("RGBA"),layer);d=ImageDraw.Draw(im)
text(d,(67,55),"সৌরপ্রহরী AI",26,"#dbeffa")
text(d,(58,179),"Where did the\nelectricity go?",94,"white")
text(d,(67,610),"Every watt matters.",32,"#ffb773")
text(d,(933,651),"AI-generated solar field",21,"white")
im.convert("RGB").save(dst/"01-hidden-loss.jpg",quality=94)
im=Image.new("RGB",(1280,720),"#142d43");d=ImageDraw.Draw(im);grid(d,"#1a384e")
text(d,(66,49),"সৌরপ্রহরী AI   /   DELTA CAMPUS REPLAY",23,"#a4d5eb")
text(d,(60,141),"72 kWh",122,"white");text(d,(68,312),"missing in one day.",58,"#ffb579")
x=[630+i*49 for i in range(12)]
a=[4,16,32,48,64,72,76,64,48,32,16,8];b=[4,16,31,47,62,52,48,52,41,31,16,8]
pa=[(xx,580-v*4) for xx,v in zip(x,a)];pb=[(xx,580-v*4) for xx,v in zip(x,b)]
d.polygon(pa+pb[::-1],fill="#945d3f");d.line(pa,fill="#64cdf7",width=6);d.line(pb,fill="#ffa366",width=6)
text(d,(67,620),"480 expected  /  408 delivered",27,"#d1e7f2",False)
im.save(dst/"02-generation-gap.jpg",quality=94)
im=Image.new("RGB",(1280,720),"#f4f8fc");d=ImageDraw.Draw(im);grid(d,"#e1edf3")
text(d,(66,46),"সৌরপ্রহরী AI   /   THE FRONTEND PROTOTYPE",24,"#0369a1")
text(d,(61,113),"Which array needs inspection?",69,"#142d43")
ui=Image.open(root/"public/ui/twin-east.png").convert("RGB");ui.thumbnail((1150,454));im.paste(ui,((1280-ui.width)//2,225))
d=ImageDraw.Draw(im);text(d,(67,653),"ILLUSTRATIVE DATA   /   DELTA CAMPUS",20,"#526b7f")
im.save(dst/"03-inspect-the-roof.jpg",quality=94)

