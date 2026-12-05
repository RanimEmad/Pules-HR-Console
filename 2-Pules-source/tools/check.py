import sys, json, hashlib, re
from playwright.sync_api import sync_playwright
base=sys.argv[1]; out=sys.argv[2]
res={'errors':[],'pages':{},'actions':{}}
def fp(pg):
    return pg.evaluate("""()=>{
      const c={}; document.querySelectorAll('body *').forEach(e=>{ if(['SCRIPT','STYLE'].includes(e.tagName)) return;
        const k=e.tagName+'.'+(typeof e.className==='string'?e.className.split(/\\s+/).filter(x=>!/^(on|active|show|open)$/.test(x)).sort().join('.'):''); c[k]=(c[k]||0)+1; });
      const keys=Object.keys(c).sort(); return keys.length+':'+keys.map(k=>k+'='+c[k]).join('|'); }""")
with sync_playwright() as p:
    b=p.chromium.launch()
    for tag,vp in [('desktop',{'width':1440,'height':900}),('mobile',{'width':390,'height':844})]:
        pg=b.new_page(viewport=vp)
        pg.on('pageerror',lambda e,t=tag:res['errors'].append(t+': '+str(e)))
        pg.on('console',lambda m,t=tag: res['errors'].append(t+' console: '+m.text) if m.type=='error' and 'ERR_NAME_NOT_RESOLVED' not in m.text and 'ERR_INTERNET' not in m.text else None)
        pg.goto(base+'/index.html'); pg.wait_for_timeout(800)
        pg.fill('#dEmail','a@b.co'); pg.fill('#dPass','123456'); pg.click('#dSubmit'); pg.wait_for_url('**/dashboard.html'); pg.wait_for_timeout(2000)
        pages=pg.evaluate("()=>[...document.querySelectorAll('.nav-item[data-page]')].map(b=>b.dataset.page)")
        res['pages'][tag+':home-initial']=hashlib.md5(fp(pg).encode()).hexdigest()
        for name in pages:
            try:
                pg.evaluate("n=>document.querySelector('.nav-item[data-page=\"'+n+'\"]').click()",name); pg.wait_for_timeout(500)
                res['pages'][f'{tag}:{name}']=hashlib.md5(fp(pg).encode()).hexdigest()
                pg.screenshot(path=f'{out}/{tag}_{name}.png')
            except Exception as e: res['errors'].append(f'{tag} nav {name}: {e}')
        if tag=='desktop':
            def act(name,fn):
                try: fn(); pg.wait_for_timeout(350); res['actions'][name]=hashlib.md5(fp(pg).encode()).hexdigest()
                except Exception as e: res['actions'][name]='ERR '+str(e)[:80]
            pg.evaluate("document.querySelector('.nav-item[data-page=home]').click()")
            act('cmd-palette',lambda:(pg.keyboard.press('Control+k'),pg.wait_for_timeout(300),pg.keyboard.press('Escape')))
            act('theme-dark',lambda:pg.evaluate("(document.getElementById('themeToggle')||document.querySelector('[id*=theme i]')).click()"))
            act('theme-light',lambda:pg.evaluate("(document.getElementById('themeToggle')||document.querySelector('[id*=theme i]')).click()"))
            act('notif-panel',lambda:(pg.click('#notifBtn'),pg.wait_for_timeout(200),pg.click('#notifBtn')))
            pg.evaluate("document.querySelector('.nav-item[data-page=employees]').click()")
            act('employee-card',lambda:pg.evaluate("(document.querySelector('.emp-card,.employee-card,[data-emp],.ec-card')||{click(){throw 'none'}}).click()"))
            pg.evaluate("document.querySelector('.nav-item[data-page=performance]').click()")
            act('perf-detail',lambda:pg.click('.perf-card'))
            pg.keyboard.press('Escape')
            pg.evaluate("document.querySelector('.nav-item[data-page=schedule]').click()")
            act('schedule-month',lambda:pg.evaluate("(document.querySelector('[data-view=month],#scMonth,[data-sv=month]')||{click(){throw 'none'}}).click()"))
            pg.evaluate("document.querySelector('.nav-item[data-page=leave]').click()")
            act('leave-filter',lambda:pg.evaluate("(document.querySelector('.leave-card,[data-lf],.lv-card,.leave-sum')||{click(){throw 'none'}}).click()"))
        pg.close()
    b.close()
json.dump(res,open(out+'/result.json','w'),indent=1)
print('pages',len(res['pages']),'errors',len(res['errors']))
for e in res['errors'][:6]: print(' ',e[:160])
print('actions',{k:('ERR' if v.startswith('ERR') else 'ok') for k,v in res['actions'].items()})
