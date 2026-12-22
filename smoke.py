"""Local browser acceptance; install playwright and chromium to reproduce."""
import os,tempfile,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from server import create_server
with tempfile.TemporaryDirectory() as d:
 server,keys=create_server(Path(d)/'demo.sqlite')
 threading.Thread(target=server.serve_forever,daemon=True).start()
 token=next(k for k,(_,r) in keys.items() if r=='owner')
 try:
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
   for width in [390,1440]:
    # Distinct data for each width, so the same journey is repeatable.
    from carry import Book
    book=Book(Path(d)/'demo.sqlite')
    for f,record in book.state('demo')['facts'].items():book.change('demo','forget',f,record['rev'])
    p=b.new_page(viewport={'width':width,'height':900})
    errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(f'http://127.0.0.1:{server.server_port}/#{token}')
    p.get_by_text('No saved facts yet.',exact=False).wait_for()
    p.click('#sample');p.click('#review');p.wait_for_selector('.proposal')
    for _ in range(3):p.get_by_role('button',name='Approve',exact=True).first.click()
    assert p.locator('.fact').count()==3
    p.get_by_role('button',name='Share AVL rotations tutor',exact=True).click()
    p.get_by_role('button',name='Share AVL rotations planner',exact=True).click()
    p.get_by_role('button',name='Share Language tutor',exact=True).click()
    p.get_by_role('button',name='Share Goal planner',exact=True).click()
    p.click('[data-tab=handoff]');p.locator('.app').last.wait_for()
    assert 'Hindi' in p.locator('.app').first.inner_text()
    assert 'Hindi' not in p.locator('.app').last.inner_text()
    p.select_option('#once','Marathi');p.click('#compare');p.get_by_text('"language": "Marathi"',exact=False).wait_for()
    p.locator('.app').first.get_by_text('Run fresh request').click()
    p.get_by_text('Next activity: guided example',exact=True).wait_for()
    p.click('#compare');p.get_by_text('"language": "Hindi"',exact=False).wait_for()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    if os.environ.get('SHOTS'):p.screenshot(path=f"{os.environ['SHOTS']}/handoff-{width}.png",full_page=True)
    p.reload();p.locator('.fact').last.wait_for()
    if os.environ.get('SHOTS'):p.screenshot(path=f"{os.environ['SHOTS']}/memory-{width}.png",full_page=True)
    p.get_by_role('button',name='Revoke AVL rotations planner').click()
    p.get_by_role('button',name='Revoke Goal planner').click()
    p.click('[data-tab=handoff]');p.locator('.app').last.wait_for()
    assert p.locator('.app').last.locator('pre').inner_text()=='{}'
    p.click('[data-tab=log]');p.locator('.event').first.wait_for()
    assert not errors,errors
    p.close();print('PASS responsive owner journey',width,flush=True)
   b.close()
 finally:server.shutdown();server.server_close()
