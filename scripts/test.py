from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8042/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 ctx=b.new_context(has_touch=True)
 page=ctx.new_page()
 page.set_default_timeout(6000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 page.on('request',lambda r:errors.append(r.url) if not r.url.startswith(url) else None)
 page.goto(url)
 page.wait_for_function("navigator.serviceWorker.controller!==null",timeout=60000)
 page.wait_for_function("document.querySelector('#earth').width>300")
 click=lambda k:page.click('#'+k)
 txt=lambda k:page.inner_text('#'+k)
 assert page.inner_text('h1')=='Holocénico'
 for w,h in [(320,640),(390,844),(768,1024),(1024,768),(1440,900)]:
  page.set_viewport_size(dict(width=w,height=h))
  page.wait_for_timeout(300)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
 click('lang')
 assert page.inner_text('h1')=='Holocene'
 click('prev');assert '10,000' in txt('now')
 click('next');click('tour');click('play')
 assert 'Earth forms' in page.inner_text('h1')
 click('speed');click('speed');click('play');page.wait_for_timeout(2300)
 assert 'Traces' in page.inner_text('h1')
 click('free');click('now');page.fill('form input','150');page.click('form button')
 assert page.inner_text('h1')=='Jurassic'
 click('in');click('out');click('compare')
 click('caption2');page.fill('form input','300');page.click('form button')
 assert '300' in txt('caption2')
 click('flat');click('reset');click('plus');click('minus');click('flat');click('free')
 click('discover');page.click('#panel button');assert 'Mammals' in txt('panel');page.get_by_text('Arthropods',exact=True).click();assert page.is_visible('figure svg');click('close')
 click('graph');assert '°C' in txt('value');page.select_option('select','1');assert 'NO DATA' in txt('value')
 page.select_option('select','3');page.press('#panel input','End');page.press('#panel input','ArrowLeft');assert '2023' in txt('value')
 click('close');click('more');click('close')
 page.set_viewport_size(dict(width=390,height=844));page.wait_for_timeout(400)
 page.tap('#earth');assert page.is_visible('dialog');click('close')
 before=page.locator('#earth').screenshot()
 finger=ctx.new_cdp_session(page)
 for kind,x in [('touchStart',150),('touchMove',210),('touchEnd',0)]:
  finger.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=x,y=245)] if x else []))
 page.wait_for_timeout(300)
 assert before!=page.locator('#earth').screenshot()
 ctx.set_offline(True);page.reload();click('tour');click('next');click('compare');page.wait_for_timeout(800)
 assert not errors,errors
 print('PASS 5 viewports, languages, timeline, playback, comparison, 2D, tree, graphs, touch, offline, console and network')
