"""Capture the fixture-only UI from an already running local Vite server."""
import argparse, base64, json, os, shutil, subprocess, tempfile, time
from pathlib import Path
import requests, websocket

p=argparse.ArgumentParser()
p.add_argument("--url",default="http://localhost:4267")
p.add_argument("--chrome",default=os.environ.get("REMOTION_BROWSER",r"C:\Program Files\Google\Chrome\Application\chrome.exe"))
args=p.parse_args()
root=Path(__file__).resolve().parents[1]
profile=tempfile.mkdtemp(prefix="shouro-film-chrome-")
proc=subprocess.Popen([args.chrome,"--headless=new","--disable-gpu","--disable-background-networking","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(150):
        if (Path(profile)/"DevToolsActivePort").exists():break
        time.sleep(.1)
    port=(Path(profile)/"DevToolsActivePort").read_text().splitlines()[0]
    ws=websocket.create_connection(requests.get(f"http://127.0.0.1:{port}/json/list").json()[0]["webSocketDebuggerUrl"],timeout=30)
    ident=0
    def send(method,params=None):
        global ident
        ident+=1; ws.send(json.dumps(dict(id=ident,method=method,params=params or {})))
        while True:
            r=json.loads(ws.recv())
            if r.get("id")==ident:
                if "error" in r:raise RuntimeError(r["error"])
                return r.get("result",{})
    def js(expr):
        resp=send("Runtime.evaluate",dict(expression=expr,returnByValue=True,awaitPromise=True))
        if "exceptionDetails" in resp: raise RuntimeError(resp["exceptionDetails"])
        return resp["result"].get("value")
    send("Emulation.setDeviceMetricsOverride",dict(width=1450,height=960,deviceScaleFactor=1.5,mobile=False))
    send("Emulation.setEmulatedMedia",dict(features=[dict(name="prefers-reduced-motion",value="reduce")]))
    def goto(route):
        send("Page.navigate",dict(url=args.url+"/#/"+route))
        for _ in range(80):
            if js("!!document.querySelector('h1') && document.readyState==='complete'"): break
            time.sleep(.2)
        js("document.fonts.ready.then(()=>true)");time.sleep(.7)
    def capture(name,selector=None):
        if name in ("landing","overview"):
            font=base64.b64encode((root/"public/brand/NotoSansBengali.ttf").read_bytes()).decode()
            js("new FontFace('Noto Sans Bengali','url(data:font/ttf;base64,"+font+")',{weight:'100 900'}).load().then(f=>{document.fonts.add(f);return true})")
            js("""(()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const hits=[];while(n=w.nextNode()){if(n.nodeValue.includes('ShouroProhori'))hits.push(n)}for(const t of hits){const [a,b]=t.nodeValue.split('ShouroProhori');const sp=document.createElement('span');sp.style.fontFamily='Noto Sans Bengali';sp.style.letterSpacing='0';sp.textContent='সৌরপ্রহরী';t.replaceWith(document.createTextNode(a),sp,document.createTextNode(b))}return hits.length})()""")
        clip=dict(x=0,y=0,width=1450,height=960,scale=1)
        if selector:
            clip=js(f"(()=>{{const e={selector}; const b=e.getBoundingClientRect();return {{x:b.x+scrollX,y:b.y+scrollY,width:b.width,height:b.height,scale:1}}}})()")
        shot=send("Page.captureScreenshot",dict(format="png",captureBeyondViewport=True,clip=clip,fromSurface=True))
        (root/"public/ui"/(name+".png")).write_bytes(base64.b64decode(shot["data"]))
        print(name,clip,flush=True)
    goto(""); capture("landing")
    goto("overview");capture("overview")
    section="document.querySelector('.solar-map')"
    capture("twin-before",section)
    selector=".map-zone[aria-label^='DL-02']"
    js(f"document.querySelector(\"{selector}\").scrollIntoView({{block:'center'}})")
    point=js(f"(()=>{{let r=document.querySelector(\"{selector}\").getBoundingClientRect();return {{x:r.x+r.width/2,y:r.y+r.height/2}}}})()")
    send("Input.dispatchMouseEvent",dict(type="mousePressed",button="left",clickCount=1,**point))
    send("Input.dispatchMouseEvent",dict(type="mouseReleased",button="left",clickCount=1,**point))
    time.sleep(.35)
    assert "DL-02" in js("document.querySelector('.zone-readout').innerText")
    capture("twin-east",section)
    js("document.querySelector('.zone-readout a').click()");time.sleep(.8)
    assert "dust" in js("location.hash")
    capture("diagnosis","document.querySelector('.diagnostic-main')")
    js("document.querySelector('details.disclosure summary').click()");time.sleep(.7)
    capture("residual","document.querySelector('details .equal-grid')")
    goto("finance");capture("priorities","document.querySelector('.saving-list').parentElement")
    capture("finance","document.querySelector('.finance-lead')")
finally:
    proc.terminate();proc.wait();shutil.rmtree(profile,ignore_errors=True)

