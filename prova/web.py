import asyncio,datetime,json,sys,os
from playwright.async_api import async_playwright
URL=os.environ.get("URL_PROVA","https://luiginegro-lang.github.io/cafausica/")
d=datetime.date.today(); oggi=f"{d.year}-{d.month}-{d.day}"
OUT="esiti"; os.makedirs(OUT,exist_ok=True)
A="chromium";W="webkit";F="firefox"
DISP=[("android_piccolo",A,360,740,1),("android_pixel",A,412,915,1),("android_orizzontale",A,915,412,1),
("pieghevole_chiuso",A,344,882,1),("pieghevole_aperto",A,768,840,1),("surface_duo_uno",A,540,720,1),("surface_duo_aperto",A,1114,720,1),("tablet_android",A,800,1280,1),
("iphone_safari",W,390,844,1),("iphone_max_orizz",W,956,440,1),("iphone_duo_chiuso",W,382,580,1),("iphone_duo_chiuso_orizz",W,594,368,1),("iphone_duo_aperto",W,669,867,1),("iphone_duo_aperto_orizz",W,951,585,1),
("ipad_verticale",W,820,1180,1),("ipad_orizzontale",W,1180,820,1),("ipad13",W,1032,1376,1),("ipad_mezzo_schermo",W,507,1180,1),
("mac_safari",W,1440,820,0),("mac_safari_finestra_bassa",W,1280,620,0),("mac_safari_grande",W,2560,1300,0),
("mac_chrome",A,1440,820,0),("windows_portatile",A,1366,650,0),("windows_grande",A,1920,970,0),("computer_firefox",F,1440,820,0)]
SEED=f"""localStorage.setItem('caf-benv','1');localStorage.setItem('caf-soglia',JSON.stringify('{oggi}'));localStorage.setItem('cafausica-lang','it');localStorage.setItem('cafausica-theme','TEMA');if(!localStorage.getItem('brew_history'))localStorage.setItem('brew_history',JSON.stringify([{{id:1,recipeName:'Hoffmann Better 1 Cup V60',method:'v60',rating:4,date:'20/12/2026',time:'09:10',notes:'Dolce, frutta rossa.',parolaMia:'ciliegia'}}]));"""
MIS="""()=>{const w=innerWidth,o=[];
const scr=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll|hidden/.test(s.overflowX)&&p!==document.documentElement)return true}return false};
for(const e of document.querySelectorAll('#root *')){const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity===0)continue;
if((r.right>w+1.5||r.left<-1.5)&&!scr(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))o.push(e.textContent.trim().slice(0,40)+' '+Math.round(r.left)+'-'+Math.round(r.right));}
document.scrollingElement.scrollLeft=200;const mosso=document.scrollingElement.scrollLeft;document.scrollingElement.scrollLeft=0;
const vb=s=>{const x=document.querySelector(s);return x&&x.getBoundingClientRect()};const pa=[...document.querySelectorAll("button")].find(b=>/Pausa/.test(b.innerText)),ml=vb("[data-ml]"),co=vb("[data-comincia]"),av=vb("[data-avanti]"),fi=vb("[data-fiore]");if(pa&&ml&&ml.bottom>pa.getBoundingClientRect().top)o.push("ML COPERTI");if(co&&co.bottom>innerHeight)o.push("COMINCIA SOTTO");if(av&&fi&&!(av.right<=fi.left||av.left>=fi.right||av.top>=fi.bottom))o.push("SOVRAPPOSTI");const rotte=[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src.split('/').pop());
return {w,doc:document.documentElement.scrollWidth,mosso,fuori:o.slice(0,4),rotte,testo:document.body.innerText.length}}"""
async def dispositivo(b,nome,mot,w,h,tocco,tema,sem,ris):
  async with sem:
    k=dict(viewport={"width":w,"height":h},device_scale_factor=1)
    if tocco and mot!=F: k.update(is_mobile=True,has_touch=True)
    ctx=await b.new_context(**k); await ctx.add_init_script("try{"+SEED.replace('TEMA',tema)+"}catch(e){}")
    pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
    R=[]
    async def mis(s):
        await pg.wait_for_timeout(700); m=await pg.evaluate(MIS); m["s"]=s; m["male"]=bool(m["doc"]>m["w"]+1 or m["mosso"]>0 or m["fuori"] or m["rotte"] or m["testo"]<20); R.append(m)
        await pg.screenshot(path=f"{OUT}/{nome}_{tema}_{s}.jpg",type="jpeg",quality=70)
    async def js(sel):
        ok=await pg.evaluate("s=>{const b=document.querySelector(s);if(b){b.click();return true}return false}",sel)
        if not ok: R.append(dict(s="manca "+sel,male=True))
        await pg.wait_for_timeout(500)
    async def txt(t):
        try: await pg.get_by_text(t,exact=False).first.click(timeout=4000)
        except Exception: R.append(dict(s="manca "+t,male=True))
        await pg.wait_for_timeout(500)
    async def home(): await pg.goto(URL,wait_until="load"); await pg.wait_for_selector("[data-metodo]",timeout=20000); await pg.wait_for_timeout(700)
    try:
        await home(); await mis("home")
        for i in range(3):
            n=pg.get_by_role("button",name="Successivo").first
            if await n.count(): await n.click(); await pg.wait_for_timeout(600)
        await mis("carosello")
        car=await pg.evaluate("(()=>{const c=document.querySelector('.caf-car');const L=c.getBoundingClientRect();return [...c.children].map(x=>x.getBoundingClientRect()).filter(r=>r.right>L.left+3&&r.left<L.right-3).map(r=>Math.round(r.left-L.left)+':'+Math.round(r.width)+'x'+Math.round(r.height)).join(' ')})()")
        await home(); await js("[data-che-cos-e]"); await mis("checose")
        await home(); await js("[data-metodo=v60]"); await mis("metodo")
        await js("[data-comincia-qui]"); await mis("ricetta")
        await txt("Inizia"); await pg.wait_for_timeout(1500); await mis("preparazione")
        await home(); await js("[data-metodo=__assaggio]"); await mis("contemplare"); await js("[data-comincia]"); await mis("respiro")
        for a,b2 in [("macinatura","La macinatura"),("acqua","L'acqua"),("crea","Crea la tua ricetta")]:
            await home(); await txt("Laboratorio")
            if a=="macinatura": await mis("laboratorio")
            await txt(b2); await mis(a)
        await home(); await txt("Il tuo caffè"); await mis("tuocaffe")
        await home(); await txt("Il tuo diario"); await mis("diario")
        piega=[]
        if nome in("iphone_duo_chiuso","pieghevole_chiuso"):
            G=[(669,867),(951,585),(382,580)] if mot==W else [(768,840),(344,882)]
            await home()
            for a,c in G:
                await pg.set_viewport_size({"width":a,"height":c}); await mis(f"piega_home_{a}"); piega.append(await pg.evaluate("(()=>{const c=document.querySelector('.caf-car');const L=c.getBoundingClientRect();return [innerWidth,...[...c.children].map(x=>x.getBoundingClientRect()).filter(r=>r.right>L.left+3&&r.left<L.right-3).map(r=>Math.round(r.left-L.left)+':'+Math.round(r.width)+'x'+Math.round(r.height))].join(' ')})()"))
            await js("[data-metodo=v60]"); await js("[data-comincia-qui]"); await txt("Inizia"); await pg.wait_for_timeout(1000)
            for a,c in G:
                await pg.set_viewport_size({"width":a,"height":c}); await mis(f"piega_prep_{a}"); piega.append("timer "+str(await pg.evaluate("/Passo \\d+ di/.test(document.body.innerText)")))
        aud=await pg.evaluate("""async()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return 'niente AudioContext';const c=new A();const o=[];for(const k of ['legno1','legno2','legno3','colpo','avviso','gong','gonglungo']){try{const b=await fetch('suoni/'+k+'.m4a').then(r=>r.arrayBuffer());const x=await new Promise((ok,ko)=>c.decodeAudioData(b,ok,ko));o.push(x.duration>0.05?1:0)}catch(e){o.push(k+' '+e)}}return o.join(',')}""")
        off="-"
        if mot==A:
            await pg.wait_for_timeout(2500); await ctx.set_offline(True)
            try: await pg.reload(wait_until="load",timeout=10000); await pg.wait_for_selector("[data-metodo]",timeout=6000); off="ok"
            except Exception as e: off="non parte"
        ris.append(dict(nome=nome,motore=mot,misura=f"{w}x{h}",tema=tema,carosello=car,errori=errs,audio=aud,senza_rete=off,piega=piega,schermate=R))
    except Exception as e: ris.append(dict(nome=nome,motore=mot,misura=f"{w}x{h}",tema=tema,errori=errs+["INTERROTTA "+str(e)[:300]],schermate=R))
    await ctx.close()
async def main():
    ris=[]; sem=asyncio.Semaphore(4)
    async with async_playwright() as p:
        B={m:await getattr(p,m).launch() for m in (A,W,F)}
        await asyncio.gather(*[dispositivo(B[x[1]],*x,"dark" if i%2 else "light",sem,ris) for i,x in enumerate(DISP)])
        V={m:B[m].version for m in B}
    json.dump(dict(versioni=V,ris=ris),open(OUT+"/ris.json","w"),ensure_ascii=False,indent=1)
asyncio.run(main())
