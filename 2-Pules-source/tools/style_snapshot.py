import sys, json, time
from playwright.sync_api import sync_playwright
base=sys.argv[1]; out=sys.argv[2]
PROPS="display position top right bottom left width height min-width max-width min-height max-height margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left border-top-width border-right-width border-bottom-width border-left-width border-top-color border-top-style border-radius background-color background-image background-size background-position background-repeat color font-size font-weight font-family font-style line-height letter-spacing text-align text-transform text-decoration-line white-space opacity overflow-x overflow-y z-index transform flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items align-self justify-content gap grid-template-columns grid-template-rows grid-column-start grid-row-start box-shadow filter backdrop-filter visibility cursor pointer-events content mask-image -webkit-mask-image object-fit stroke fill stroke-width animation-name transition-property list-style-type text-overflow box-sizing float clear order".split()
JS="""(props)=>{
  const out=[]; const els=document.querySelectorAll('body, body *');
  let h=0;
  for(const el of els){
    if(el.tagName==='SCRIPT'||el.tagName==='STYLE') continue;
    const cs=getComputedStyle(el); let s=''; const anim=cs.animationName!=='none';
    for(const p of props){ let v=cs.getPropertyValue(p); if(anim&&(p==='opacity'||p==='transform'||p==='filter')) v='~'; s+=v.replace(/https?:\/\/localhost:\d+\//g,'/')+'|'; }
    for(const ps of ['::before','::after']){ const c=getComputedStyle(el,ps); const ct=c.getPropertyValue('content'); if(ct&&ct!=='none'&&ct!=='normal'){ s+=ps; for(const p of props) s+=c.getPropertyValue(p).replace(/https?:\/\/localhost:\d+\//g,'/')+'|'; } }
    let x=5381; for(let i=0;i<s.length;i++) x=((x<<5)+x+s.charCodeAt(i))|0;
    out.push(x);
  }
  return out;
}"""
def label(pg):
    return pg.evaluate("()=>[...document.querySelectorAll('body, body *')].filter(e=>!['SCRIPT','STYLE'].includes(e.tagName)).map(e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\\s+/).slice(0,3).join('.'):''))")
res={}
with sync_playwright() as p:
    b=p.chromium.launch()
    def run(tag,vp,theme,lang,pages,extra=False):
        pg=b.new_page(viewport=vp)
        pg.goto(base+'/index.html'); pg.fill('#dEmail','ranim.emad@x.com'); pg.fill('#dPass','123456'); pg.click('#dSubmit'); pg.wait_for_url('**/dashboard.html'); pg.wait_for_timeout(1500)
        if theme=='dark': pg.evaluate("(document.getElementById('themeToggle')||document.querySelector('[id*=theme i]')).click()")
        if lang=='ar': pg.evaluate("document.getElementById('langBtn').click()")
        pg.wait_for_timeout(300)
        navs=pg.evaluate("()=>[...document.querySelectorAll('.nav-item[data-page]')].map(b=>b.dataset.page)")
        for n in (navs if pages=='all' else [x for x in navs if x in pages]):
            pg.evaluate("n=>document.querySelector('.nav-item[data-page=\"'+n+'\"]').click()",n); pg.wait_for_timeout(400)
            res[f'{tag}:{n}']=pg.evaluate(JS,PROPS); res[f'{tag}:{n}:labels']=label(pg)
            if extra and n=='performance':
                pg.click('.perf-card'); pg.wait_for_timeout(500); res[f'{tag}:perf-detail']=pg.evaluate(JS,PROPS); res[f'{tag}:perf-detail:labels']=label(pg); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            if extra and n=='employees':
                try:
                    pg.evaluate("(document.querySelector('.emp-card,.employee-card,[data-emp],.ec-card,#empTable tr[data-id],#empTable tbody tr')||{click(){}}).click()"); pg.wait_for_timeout(500)
                    res[f'{tag}:emp-open']=pg.evaluate(JS,PROPS); res[f'{tag}:emp-open:labels']=label(pg); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
                except Exception as e: pass
        if extra:
            pg.evaluate("document.querySelector('.nav-item[data-page=home]').click()"); pg.wait_for_timeout(300)
            pg.keyboard.press('Control+k'); pg.wait_for_timeout(400); res[f'{tag}:cmdk']=pg.evaluate(JS,PROPS); res[f'{tag}:cmdk:labels']=label(pg); pg.keyboard.press('Escape')
            try:
                pg.click('#notifBtn'); pg.wait_for_timeout(400); res[f'{tag}:notif']=pg.evaluate(JS,PROPS); res[f'{tag}:notif:labels']=label(pg)
            except Exception: pass
        pg.close()
    t=time.time()
    run('d-light-en',{'width':1440,'height':900},'light','en','all',extra=True)
    run('d-dark-en',{'width':1440,'height':900},'dark','en',['home','employees','schedule','performance','reports','settings','documents'])
    run('d-light-ar',{'width':1440,'height':900},'light','ar',['home','employees','schedule','leave'])
    run('m-light-en',{'width':390,'height':844},'light','en',['home','employees','projects','schedule','performance','settings'])
    run('t-light-en',{'width':1024,'height':768},'light','en',['home','schedule','documents'])
    b.close()
json.dump(res,open(out,'w'))
print('states',len([k for k in res if not k.endswith(':labels')]),'secs',round(time.time()-t))
