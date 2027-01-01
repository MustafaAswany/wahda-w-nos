import subprocess, time, json, re, os, urllib.request, websocket
os.makedirs('shots',exist_ok=True); L=open('log.txt','w')
def say(*a): print(*a,flush=True); print(*a,file=L,flush=True)
def sh(c,t=90):
    try: r=subprocess.run('adb '+c,shell=True,capture_output=True,text=True,timeout=t); return (r.stdout+r.stderr).strip()
    except Exception as e: return 'ERR '+str(e)[:80]
n=[0]
def shot(name): n[0]+=1; sh(f'exec-out screencap -p > shots/{n[0]:02d}-{name}.png')
ver=lambda: re.findall(r'versionCode=(\d+)',sh('shell dumpsys package eg.wahda.wnos'))[:1]
class Page:
    def __init__(s):
        pid=sh('shell pidof eg.wahda.wnos'); sh('forward tcp:9333 localabstract:webview_devtools_remote_'+pid); t=json.load(urllib.request.urlopen('http://127.0.0.1:9333/json')); s.w=websocket.create_connection(t[0]['webSocketDebuggerUrl'],suppress_origin=True,timeout=40); s.i=0
    def js(s,e):
        s.i+=1; s.w.send(json.dumps({'id':s.i,'method':'Runtime.evaluate','params':{'expression':e,'awaitPromise':True,'returnByValue':True,'userGesture':True}}))
        while True:
            m=json.loads(s.w.recv())
            if m.get('id')==s.i: r=m['result']; return r.get('result',{}).get('value',r.get('exceptionDetails'))
def page():
    for _ in range(30):
        try: return Page()
        except Exception as e: x=e; time.sleep(2)
    say('no page',x)
def press(*words): # a button on the phone's own screens
    for _ in range(8):
        sh('shell uiautomator dump /sdcard/u.xml'); x=sh('shell cat /sdcard/u.xml')
        for w in words:
            m=re.search(r'text="'+w+r'"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',x,re.I)
            if m: a,b,c,d=map(int,m.groups()); sh(f'shell input tap {(a+c)//2} {(b+d)//2}'); say('pressed',w); return True
        time.sleep(2)
    say('not found',words,re.findall(r'text="([^"]+)"',x)[:20]); return False
POP="document.querySelector('#pop').innerText.replace(/\\n+/g,' | ')"
say(sh('install old.apk')); say('installed',ver()); sh('shell am start -W -n eg.wahda.wnos/.Main'); p=page(); time.sleep(12); shot('boot')
say('go',p.js("document.querySelector('#go').hidden")); p.js("document.querySelector('#go').click()"); time.sleep(5); shot('card'); say('CARD',p.js(POP))
p.js("WN.store.d.coins=777;WN.store.save(true)")
p.js("document.querySelector('[data-a=uplate]').click()"); p.js("WN.dbg.play({song:WN.song('helwa'),lv:0,inst:'oud',mode:'solo',mods:[],practice:true})"); time.sleep(8); shot('ready'); say('state',p.js("WN.dbg.P&&WN.dbg.P.state"))
r=p.js("(()=>{const P=WN.dbg.P,b=P.b,x=b.tiles[0],q=devicePixelRatio;const[X,Y]=b.fx((x.ln+.5)*b.lw,b.hit);return [X*q,Y*q]})()"); say('tap',r); sh(f'shell input tap {int(r[0])} {int(r[1])}'); time.sleep(6); shot('play'); say('play',p.js("JSON.stringify([WN.dbg.P.state,WN.dbg.P.src.constructor.name,WN.dbg.P.abs,WN.audio.ctx.state,WN.audio.live.size,WN.dbg.P.b.cnt])"))
p.js("WN.dbg.DO.exit()"); time.sleep(3); shot('home'); p.js("WN.dbg.DO.upcard()"); p.js("WN.dbg.DO.upget()")
for _ in range(40):
    time.sleep(1.5); s=p.js(POP)
    if '٪' not in (s or ''): break
say('after download',s); shot('permission'); time.sleep(2)
x=sh('shell dumpsys window | grep mCurrentFocus'); say(x)
if 'Settings' in x or 'settings' in x:
    sh('shell uiautomator dump /sdcard/u.xml'); u=sh('shell cat /sdcard/u.xml'); m=re.search(r'class="android.widget.Switch"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',u)
    if m: a,b,c,d=map(int,m.groups()); sh(f'shell input tap {(a+c)//2} {(b+d)//2}'); time.sleep(2); shot('allowed')
    say('alive',sh('shell pidof eg.wahda.wnos')); sh('shell input keyevent BACK'); time.sleep(4)
shot('back'); w=sh('shell dumpsys window | grep mCurrentFocus'); say(w)
if 'PackageInstaller' not in w and 'packageinstaller' not in w: # the phone closed the app when the permission changed: open it again, as a player would
    say('opened again'); sh('shell am start -W -n eg.wahda.wnos/.Main'); time.sleep(3); p=page(); time.sleep(10); say('coins kept',p.js("WN.store.d.coins")); p.js("document.querySelector('#go').click()"); time.sleep(5); say('CARD',p.js(POP)[:40]); p.js("document.querySelector('[data-a=upget]').click()"); time.sleep(6)
shot('installer'); press('Cancel'); time.sleep(3); shot('cancelled'); say('after cancel',p.js(POP)[:60]); p.js("document.querySelector('[data-a=upin]').click()"); time.sleep(5); press('Update','Install'); time.sleep(15); shot('done'); say('VERSION',ver())
press('Open'); time.sleep(3); sh('shell am start -W -n eg.wahda.wnos/.Main'); time.sleep(14); shot('new-boot'); press('يلا نعزف'); time.sleep(5); shot('new-home'); say('crash',sh('logcat -d -b crash')[-1500:])
