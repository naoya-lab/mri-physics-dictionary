from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
def serve(route):
 path=urlparse(route.request.url)
 f=Path(path.path.lstrip('/') or 'index.html')
 if path.hostname=='dictionary.test' and f.is_file() and '..' not in f.parts:
  route.fulfill(path=f)
 else: route.abort()

with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page()
 page.set_default_timeout(5000)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route('**/*',serve)
 for w in [375,390,430]:
  page.set_viewport_size(dict(width=w,height=820))
  page.goto('http://dictionary.test/')
  page.wait_for_selector('#cats button')
  page.fill('#q','N/2')
  page.click('#mri-30 summary')
  page.click('#mri-30 [data-level=advanced]')
  page.locator('#mri-30 details details summary').click()
  page.evaluate("document.querySelector('#mri-30 details details').scrollIntoView()")
  y=page.evaluate('scrollY')
  page.locator('#mri-30 button',has_text='オイラーの公式').first.evaluate('b=>b.click()')
  page.wait_for_selector('#mri-135 .levels')
  page.click('#returnlesson')
  page.wait_for_timeout(150)
  assert abs(page.evaluate('scrollY')-y)<3
  assert page.locator('#mri-30 details details[open]').count()==1
  page.locator('#mri-30 input').fill('90')
  lab=page.locator('#mri-30 section').filter(has_text='EPIの往復').last
  lab.evaluate('e=>e.scrollIntoView()')
  page.screenshot(path=f'/tmp/ghost-{w}.png')
  assert '1.000' in lab.inner_text()
  page.evaluate('''()=>{cat='すべて';$('q').value='';render()}''')
  for level in ['basic','middle','advanced']:
   result=page.evaluate('''async level=>{
    const bad=[]
    for(const d of data){
     const det=$(d.id).firstChild
     det.open=true
     if(!det.querySelector('.levels'))await new Promise(r=>det.addEventListener('toggle',r,{once:true}))
     det.querySelector('[data-level='+level+']').click()
     await document.fonts.ready
     if(document.documentElement.scrollWidth>innerWidth)bad.push(d.id+'page')
     for(const f of det.querySelectorAll('.formula'))if(f.clientWidth&&f.scrollWidth>f.clientWidth+1)bad.push(d.id+' '+f.querySelector('annotation')?.textContent)
     det.open=false
    }
    return bad
   }''',level)
   print(w,level,len(result),result[:10],flush=True)
   Path(f'/tmp/{level}-{w}.txt').write_text('\n'.join(result))
   assert not result,result
  page.evaluate("""()=>{cat="シミュレーター";render();for(let i=0;i<10;i++){mriChooseSim(i);const slider=document.querySelector("#simlab input");slider.value=slider.max;slider.dispatchEvent(new Event("input"));if(/NaN|undefined/.test($("simlab").innerText))throw Error(i)}}""")
  assert not errors,errors
 b.close()
