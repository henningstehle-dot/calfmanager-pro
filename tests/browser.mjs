import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  archivedCalf, boxes, calf, dateOffset, employee, farm, fixturePassword, initialDate, isMockApi,
  legacyTemplate, makeFixture, mockApi, owner, recurringTemplate, secondCalf, unboxedCalf,
} from './browser-fixtures.mjs';

// Set CALFMANAGER_PLAYWRIGHT to a path such as /opt/local-tests/node_modules/playwright-core
// if playwright-core is installed separately from this repository.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.CALFMANAGER_PLAYWRIGHT || 'playwright-core');
const repo = fileURLToPath(new URL('..', import.meta.url));
const base = '/calfmanager-pro/';
const switchingDay = dateOffset(initialDate, 1);
const futureDay = dateOffset(initialDate, 28);
const mimeTypes = {
  '.svg':'image/svg+xml',
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json',
};

const output = await mkdtemp(join(tmpdir(), 'calfmanager-browser-'));
let state;
const server = createServer((request, response) => {
  serve(request, response).catch(error => {
    console.error(error);
    response.writeHead(500).end();
  });
});
let browser;
try {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  execFileSync(process.execPath, [join(repo, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', output, '--emptyOutDir'], {
    cwd: repo, stdio: 'inherit', env: {
      ...process.env,
      GITHUB_REPOSITORY: 'fixture/calfmanager-pro',
      VITE_SUPABASE_URL: origin,
      VITE_SUPABASE_ANON_KEY: 'local-fixture-only',
    },
  });
  browser = await chromium.launch({
    executablePath: process.env.CALFMANAGER_CHROMIUM || '/usr/bin/chromium',
    args: ['--host-resolver-rules=EXCLUDE 127.0.0.1, MAP * ~NOTFOUND', '--no-proxy-server'],
  });
  const app = `${origin}${base}`;
  const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
  const desktop = { viewport: { width: 1366, height: 900 } };

  if(process.env.CM_TEAM34_ONLY){
   state=makeFixture()
   await withPage(browser,{...mobile,viewport:{width:320,height:820}},async page=>{
    page.setDefaultTimeout(6000)
    await login(page,app,employee)
    await page.locator('.mobile-nav button').last().click()
    const f=page.locator('.sheet34')
    await f.getByText('Neue Notiz').click()
    await f.locator('textarea').fill('Übergabe')
    await f.getByText('Speichern').click()
    await f.locator('article p').getByText('Übergabe').waitFor()
    await f.getByLabel('Schließen').click()
    await navigate(page,'Aufgaben')
    await page.locator('.planning32 button').click()
    const b=page.locator('.book24')
    await b.getByText('Impfung',{exact:true}).click()
    await b.getByText('Ohne Tierbezug').click()
    assert.equal(await b.locator('.animals27,[name=dose]').count(),0)
    await b.locator('[name=name]').fill('Termin')
    await b.getByText('In 2 Wochen').click()
    await b.getByText('Speichern').click()
    await b.waitFor({state:'detached'})
    assert.equal(state.lastBooking34.kind,'farm')
    assert.deepEqual(state.lastBooking34.ids,[])
    await navigate(page,'Fütterung')
    await page.locator('.boxHead24 .toggle381').filter({hasText:'Box Nord'}).click()
    await page.getByRole('button',{name:calf.ear_tag,exact:true}).first().click()
    await page.locator('.vet34>button').click()
    await f.getByText('Weiteres Medikament').click()
    for(const i of [0,1]){
     await f.locator('[name=med'+i+']').fill('Test '+i)
     await f.locator('[name=dose'+i+']').fill('1')
     await f.locator('[name=unit'+i+']').selectOption('g')
    }
    await verifyFits(page)
    await f.locator('[name=days1]').fill('3')
    await f.locator('[name=runs1]').fill('2')
    await f.getByLabel('Nachkontrolle planen').check()
    await f.getByText('Behandlung speichern').click()
    await page.locator('.vet34 summary').click()
    await page.locator('.vet34').getByText('Test 1 · 1 g').waitFor()
    const visit=state.tables.vet_visits_3834[0]
    assert.equal(visit.meds.length,2)
    assert.deepEqual(visit.meds.map(m=>[m.start,m.days,m.runs]),[[initialDate,1,1],[initialDate,3,2]])
    assert.equal(visit.review_on,switchingDay)
    await page.locator('.vet34').getByText(/3 Tage · 2× täglich/).waitFor()
    assert.equal(state.requests.filter(r=>r.route.endsWith('/book_3824')).length,1)
   })
  }else if(process.env.CM_COMBO33_ONLY){
   state=makeFixture()
   const case33=crypto.randomUUID()
   state.tables.calf_events=['Test A','Test B'].map(name=>({...state.tables.calf_events[0],kind:'task',task_status:'open',calf_id:calf.id,id:crypto.randomUUID(),group_id:crypto.randomUUID(),case33,diagnosis33:'Testfall',due_date:initialDate,details:'[BEHANDLUNG:'+legacyTemplate.id+'] '+name}))
   await withPage(browser,{...mobile,viewport:{width:360,height:850}},async page=>{
    page.setDefaultTimeout(7500)
    await login(page,app,employee)
    await page.locator('.combo33 summary').click()
    assert.equal(await page.locator('.combo33 .tick388').count(),2)
    await navigate(page,'Einstellungen')
    await page.getByText('Wiederkehrende Aufgaben',{exact:true}).click()
    await page.locator('.options31 button').first().click()
    const step=page.locator('.step31')
    await step.locator('input').first().fill('1.5')
    await step.locator('select').selectOption('g')
    await step.locator('input').nth(2).fill('4')
    await step.getByText('Vorgabe speichern').click()
    await page.getByText('Halocur gespeichert.').waitFor()
    await dashboard(page)
    await page.getByRole('button',{name:'Kalb anlegen',exact:true}).first().click()
    await page.locator('.choose31').click()
    await page.locator('.options31 button').first().click()
    const r=JSON.parse(await page.locator('[name=routines31]').inputValue())[0]
    assert.equal(r.dose,'1.5');assert.equal(r.days,'4')
    await page.locator('.routine31 .head31 button').click()
    await step.locator('input').first().fill('2')
    assert.equal(state.tables.routine_defaults_3833[0].dose,1.5)
    await verifyFits(page)
   })
   await withPage(browser,mobile,async page=>{
    await login(page,app,employee)
    await navigate(page,'Einstellungen')
    await page.getByText('Behandlungspläne',{exact:true}).click()
    await page.locator('.entry3821').filter({hasText:'Kälbergrippe'}).click()
    for(const n of [1,2]){
     await page.locator('.med33').click()
     const block=page.locator('.step3821').last()
     await block.getByLabel('Medikament').fill('Test '+n)
     await block.getByLabel('Menge pro Gabe').fill(String(n))
     await block.getByLabel('Einheit').selectOption('ml')
     await block.getByLabel('Dauer (Tage)').fill(String(n+2))
    }
    await page.locator('.plans3821 .primary').click()
    await page.getByText('Kälbergrippe gespeichert.').waitFor()
    assert.deepEqual(state.catalog.find(r=>r.label==='Kälbergrippe').steps.map(s=>s.days),[3,4])
   })
  }else if(process.env.CM_PLAN32_ONLY){
   state=makeFixture()
   await withPage(browser,{...mobile,viewport:{width:360,height:850}},async page=>{
    await login(page,app,employee)
    assert.equal(await page.locator('.planning32').count(),0)
    await navigate(page,'Aufgaben')
    await page.getByRole('button',{name:'Geplante oder wiederkehrende Aufgaben',exact:true}).click()
    const f=page.locator('.book24')
    await f.getByText('Aufgabe für Kälber').click()
    await f.locator('.group34 summary').first().click()
    await f.locator('.animals27 label').filter({hasText:calf.ear_tag}).first().click()
    await f.locator('[name=name]').fill('Terminprüfung')
    for(const n of [2,3,4]){
     await f.getByText('In '+n+' Wochen').click()
     assert.equal(await f.locator('[name=day]').inputValue(),dateOffset(initialDate,n*7))
    }
    await verifyFits(page)
    await f.getByText('Speichern',{exact:true}).click()
    await page.locator('.more32').click()
    await page.getByText('Terminprüfung',{exact:true}).first().waitFor()
    assert.ok(state.assignments.some(a=>a.calf_id===calf.id&&a.start_date===dateOffset(initialDate,28)&&!a.recurring))
    await page.getByRole('button',{name:'Geplante oder wiederkehrende Aufgaben',exact:true}).click()
    await f.getByText('Betriebsaufgabe').click()
    await f.getByText('Serie',{exact:true}).click()
    assert.equal(await f.getByText('Serie',{exact:true}).getAttribute('aria-pressed'),'true')
   })
  }else if(process.env.CM_ROUTINE31_ONLY){
   state=makeFixture()
   await withPage(browser,{...mobile,viewport:{width:360,height:850}},async page=>{
    await login(page,app,employee)
    await navigate(page,'Einstellungen')
    await page.getByText('Wiederkehrende Aufgaben',{exact:true}).click()
    await page.locator('.options31 button').waitFor()
    await page.locator('.routine31 input').fill('Milchpulver')
    await page.getByRole('button',{name:'Maßnahme anlegen'}).click()
    await page.locator('.options31').getByText('Milchpulver').waitFor()
    await dashboard(page)
    await page.getByRole('button',{name:'Kalb anlegen',exact:true}).first().click()
    const f=page.locator('.calf-entry-dialog')
    assert.equal(await f.locator('[name=status]').count(),0)
    await f.locator('[name=ear_tag]').fill('778831')
    await f.locator('.choose31').click()
    await f.locator('.options31 button').filter({hasText:'Halocur'}).click()
    await f.locator('.options31 button').filter({hasText:'Milchpulver'}).click()
    await f.locator('.stop31').first().click()
    await f.locator('.step31 input').first().fill('2')
    await f.locator('.step31 select').selectOption('g')
    await f.locator('.step31 input').nth(2).fill('4')
    await verifyFits(page)
    await f.evaluate(el=>el.requestSubmit())
    await f.waitFor({state:'hidden'})
    await page.locator('.today24').getByText(/Milchpulver/).first().waitFor()
    await page.locator('.today24').getByText('778831').first().click()
    await page.locator('.routine31 .stop31').click()
    await page.locator('.confirm18 .yes18').click()
    await page.locator('.routine31 .stop31').waitFor({state:'hidden'})
   })
  }else if(process.env.CM_REVIEW29_ONLY){
   for(const [action,outcome,width] of [['Genesen','well',320],['Weitere Nachkontrolle','check',390],['Weitere Behandlung erforderlich','treat',820]]){
    state=makeFixture()
    state.tables.calf_events=[]
    state.assignments=[{id:crypto.randomUUID(),group_id:crypto.randomUUID(),calf_id:calf.id,name:'Nachkontrolle · Test',recurring:false,times_per_day:1,start_date:initialDate}]
    await withPage(browser,{...mobile,viewport:{width,height:900}},async page=>{
     await login(page,app,employee)
     const tick=page.locator('.today24 .tick388')
     await tick.click()
     const dlg=page.locator('.result29')
     await dlg.getByText('Abbrechen').click()
     assert.equal(state.requests.filter(r=>r.route.endsWith('/review_3829')).length,0)
     await tick.click()
     await dlg.getByText(action,{exact:true}).click()
     if(outcome==='check')await dlg.getByText('Termin speichern').click()
     await tick.waitFor({state:'detached'})
     const [item]=state.requests.find(r=>r.route.endsWith('/review_3829')).body.p_items
     assert.equal(item.outcome,outcome)
     assert.equal(item.next,outcome==='check'?dateOffset(initialDate,1):null)
     await navigate(page,'Kälber')
     await page.getByRole('button',{name:calf.ear_tag,exact:true}).click()
     const profile=page.getByRole('dialog',{name:'Kalb '+calf.ear_tag})
     await profile.getByRole('button',{name:'Historie',exact:true}).click()
     await profile.locator('.history30 summary').click()
     const record=profile.locator('.history30 article')
     await record.getByText(/Toni Test/).waitFor()
     assert.ok((await record.locator('span').innerText()).includes(action))
     if(item.next)assert.ok((await record.innerText()).includes(item.next.split('-').reverse().join('.')))
     await verifyFits(page)
    })
   }
  }else if(process.env.CM_MENU27_ONLY){
    state=makeFixture()
    await withPage(browser,{...mobile,viewport:{width:320,height:900}},async page=>{
      await login(page,app,owner)
      assert.equal(await page.locator('.farmPlus24').count(),0)
      await navigate(page,'Fütterung')
      assert.equal(await page.locator('.farmPlus24').count(),0)
      const group=page.getByRole('button',{name:'Gruppenaufgabe Box Nord'})
      const dialog=page.locator('.book24'), x=dialog.getByLabel('Schließen')
      await group.click()
      assert.deepEqual(await dialog.locator('.choices27 span').allTextContents(),['Boxenarbeit ohne Tierbezug','Nachkontrolle','Behandlung','Impfung'])
      await verifyFits(page)
      await x.click()
      await dialog.waitFor({state:'detached'})
      for(const name of ['Boxenarbeit ohne Tierbezug','Nachkontrolle','Behandlung','Impfung']){
        await group.click()
        await dialog.getByRole('button',{name,exact:true}).click()
        await dialog.locator('form').waitFor()
        assert.equal(await dialog.locator('.animals27').count(),name.startsWith('Box')?0:1)
        await x.click()
        await dialog.waitFor({state:'detached'})
      }
      await group.click()
      await dialog.getByText('Boxenarbeit ohne Tierbezug').click()
      await dialog.getByLabel('Bezeichnung').fill('Reinigen')
      await x.click()
      await dialog.getByText('Verwerfen').waitFor()
      await x.click()
      await dialog.waitFor({state:'detached'})
      assert.equal(state.requests.filter(r=>r.route.endsWith('/book_3824')).length,0)
      await navigate(page,'Aufgaben')
      await page.locator('.planning32 button').last().click();await page.getByRole('button',{name:'Betriebsaufgabe'}).click()
      await dialog.getByRole('heading',{name:'Betriebsaufgabe'}).waitFor()
    })
  }else if(process.env.CM_BOX26_ONLY){
    state=makeFixture()
    state.assignments=[0,0,13,14].map((n,i)=>({id:crypto.randomUUID(),group_id:crypto.randomUUID(),calf_id:i===1?secondCalf.id:calf.id,name:'Box prüfen '+i,recurring:false,times_per_day:1,start_date:dateOffset(initialDate,n)}))
    await withPage(browser,{...mobile,viewport:{width:320,height:900}},async page=>{
      await login(page,app,owner)
      await page.locator('.dashboard-primary-grid button').filter({hasText:'Aufgaben'}).click()
      await page.locator('.boxTick26').waitFor()
      await page.locator('.box25 summary').click()
      await page.getByText('Box prüfen 2',{exact:true}).first().waitFor()
      assert.equal(await page.getByText('Box prüfen 3',{exact:true}).count(),0)
      await verifyFits(page)
      await page.screenshot({path:'/tmp/box26.png'})
      await page.locator('.boxTick26').click()
      await page.locator('.confirm18 .yes18').click()
      await page.locator('.boxTick26').waitFor({state:'detached'})
      assert.equal(state.completions.size,2)
      assert.ok(await page.getByText('Box prüfen 2',{exact:true}).first().isVisible())
    })
  }else if(process.env.CM_RECOVER3823_ONLY){
    for(const width of [320,390,820]){
      state=makeFixture()
      const entry={id:crypto.randomUUID(),farm_id:farm.id,calf_id:calf.id,status:'in_treatment',onset_date:dateOffset(initialDate,-3),diagnosis:'Testfall',notes:'Notiz bleibt'}
      state.tables.calf_health_cases.push(entry,{...entry,id:crypto.randomUUID(),diagnosis:'Anderer Fall',status:'open'})
      state.tables.calf_followups.push({id:crypto.randomUUID(),farm_id:farm.id,calf_id:calf.id,health_case_id:entry.id,due_on:dateOffset(initialDate,1),status:'open',title:'Testkontrolle'})
      await withPage(browser,{...mobile,viewport:{width,height:900}},async page=>{
        page.setDefaultTimeout(6000)
        await login(page,app,owner)
        await navigate(page,'Kälber')
        await page.getByRole('button',{name:calf.ear_tag,exact:true}).first().click()
        await page.locator('.calf-profile-tabs').getByText('Gesundheit',{exact:true}).click()
        const row=page.locator('.health-row').filter({hasText:'Testfall'})
        const action=row.getByText('Gesund melden',{exact:true})
        await action.click()
        const modal=page.locator('dialog.recover3823')
        await modal.getByText('Abbrechen').click()
        assert.equal(entry.status,'in_treatment')
        await action.click()
        const submit=modal.getByRole('button',{name:'Gesund melden'})
        for(const offset of [-4,1]){
          await modal.locator('input').fill(dateOffset(initialDate,offset))
          assert.ok(await submit.isDisabled())
        }
        await modal.locator('input').fill(dateOffset(initialDate,-1))
        await verifyFits(page)
        await submit.click()
        await row.getByText(/Genesen am/).waitFor()
        await row.locator('summary').click()
        await row.getByText(/Testkontrolle/).waitFor()
        await verifyFits(page)
        assert.equal(state.tables.calf_health_cases[0].resolved_on,dateOffset(initialDate,-1))
        assert.equal(state.tables.calf_health_cases[0].notes,'Notiz bleibt')
        assert.equal(state.tables.calf_health_cases[1].status,'open')
        assert.equal(state.tables.calf_followups[0].status,'open')
        assert.equal(await action.count(),0)
        console.log('Gesundmeldung OK',width)
      })
    }
  }else if(process.env.CM_BOOK3824_ONLY){
    for(const width of [320,390,820]){
      state=makeFixture()
      state.tables.calf_events=[]
      await withPage(browser,{...mobile,viewport:{width,height:900}},async page=>{
        page.setDefaultTimeout(7000)
        await login(page,app,employee)
        const title=width===320?'Behandlung festlegen · Kälbergrippe':'Kontrolle bei der nächsten Fütterung mit einer besonders langen Aufgabenbezeichnung'
        await navigate(page,'Einstellungen')
        await page.getByText('Behandlungspläne',{exact:true}).click()
        await page.locator('.entry3821').last().waitFor()
        assert.equal(await page.locator('.entry3821').count(),13)
        if(width!==320){
          await page.locator('.entry3821').filter({hasText:'Kälbergrippe'}).click()
          await page.getByText('Maßnahme hinzufügen').click()
          await page.locator('.step3821 select').first().selectOption('task')
          await page.getByLabel('Maßnahmenbezeichnung').fill(title)
          await page.locator('.plans3821 .primary').click()
          await page.getByText('Kälbergrippe gespeichert.').waitFor()
        }
        await navigate(page,'Fütterung')
        await page.locator('.boxHead24 .toggle381').filter({hasText:'Box Nord'}).click()
        await page.getByLabel('Aktion für '+calf.ear_tag,{exact:true}).click()
        const dialog=page.locator('dialog.book24')
        await dialog.getByRole('button',{name:'Krankheit',exact:true}).click()
        await dialog.locator('.catalog24 button').filter({hasText:'Kälbergrippe'}).click()
        await dialog.waitFor({state:'detached'})
        await page.locator('.feeding-status.red').first().waitFor()
        assert.equal(state.requests.filter(r=>r.route.endsWith('/report_illness_3828')).length,1)
        await dashboard(page)
        const panel=page.locator('.today24')
        const line=panel.locator('.title24').filter({hasText:title})
        await line.waitFor()
        assert.equal(await line.evaluate(el=>getComputedStyle(el).whiteSpace),"nowrap")
        if(width<400)assert.ok(await line.evaluate(el=>el.scrollWidth>el.clientWidth))
        await line.click()
        const toggle=panel.locator('.expand25').filter({hasText:title})
        assert.equal(await toggle.getAttribute('aria-expanded'),'true')
        await panel.locator('.body25 strong').getByText(title,{exact:true}).or(panel.locator('.body25 strong').filter({hasText:title})).first().waitFor()
        await toggle.press('Enter')
        assert.equal(await toggle.getAttribute('aria-expanded'),'false')
        await toggle.press('Space')
        assert.equal(await toggle.getAttribute('aria-expanded'),'true')
        assert.equal(await panel.locator('.short25').innerText(),'Heute')
        assert.equal(await panel.locator('[aria-label=Serie]').count(),0)
        await page.waitForTimeout(300)
        await page.screenshot({path:'/tmp/open25-'+width+'.png'})
        await verifyFits(page)
        await panel.getByText(calf.ear_tag,{exact:true}).click()
        const profile=page.getByRole('dialog',{name:'Kalb '+calf.ear_tag})
        await profile.getByRole('button',{name:'Schließen',exact:true}).click()
        await toggle.click()
        await page.screenshot({path:'/tmp/closed25-'+width+'.png'})
        await panel.locator('.tick388').click()
        await line.waitFor({state:'detached'})
        assert.equal(state.completions.size,1)
        console.log('Fütterung bis Erledigung OK',width)
      })
    }
  }else if(process.env.CM_LAYOUT3816_ONLY){
    for(const width of [320,390,820]){
      state=makeFixture()
      await withPage(browser,{...mobile,viewport:{width,height:920}},async page=>{
        await login(page,app,owner)
        await navigate(page,'Kälber')
        const tabs=await page.locator('.calf-work-tabs button').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().width))
        assert.ok(tabs.length===2&&Math.abs(tabs[0]-tabs[1])<1)
        await dashboard(page)
        await page.getByRole('button',{name:'Kalb anlegen',exact:true}).click()
        const form=page.locator('.calf-entry-dialog')
        const fields=await form.locator('.birth3816 input').evaluateAll(nodes=>nodes.map(n=>[n.getBoundingClientRect().top,n.required]))
        assert.equal(fields.length,2)
        assert.deepEqual(fields[0],fields[1])
        assert.equal(fields[0][1],false)
        assert.equal(await form.locator('.treatment-birth359').count(),0)
        await verifyFits(page)
      })
    }
  }else if(process.env.CM_FUTURE3819_ONLY){
    for(const width of [390,820]){
      state=makeFixture()
      const group_id=crypto.randomUUID(),next=dateOffset(initialDate,1)
      state.assignments=[calf,secondCalf,unboxedCalf].map(c=>({id:crypto.randomUUID(),group_id,calf_id:c.id,name:'Zweite Impfung',recurring:true,times_per_day:1,start_date:next,end_date:dateOffset(next,3)}))
      state.tables.calf_followups=Array.from({length:35},(_,i)=>({id:crypto.randomUUID(),farm_id:farm.id,calf_id:calf.id,status:'open',title:'Kontrolle '+i,due_on:initialDate}))
      await withPage(browser,{...mobile,viewport:{width,height:844}},async page=>{
        await login(page,app,owner)
        await page.locator('.links3815 [aria-expanded]').click({timeout:5000})
        await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
        const top=page.locator('.top19')
        await top.waitFor({timeout:5000})
        const r=await top.boundingBox()
        assert.ok(Math.abs(r.x+r.width/2-width/2)<2)
        const less=page.getByText('Weniger',{exact:true})
        assert.ok(await less.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}))
        await less.click({timeout:3000})
        await page.locator('.dashboard-primary-grid button').filter({hasText:'Aufgaben'}).click()
        const g=page.locator('.group3810')
        await g.locator('[aria-expanded]').click({timeout:5000})
        await g.locator('.tick388').first().click()
        await page.locator('.future3819').getByText('Abbrechen').click()
        assert.equal(await g.locator('.tick388').count(),3)
        await g.locator('.tick388').first().click()
        await page.locator('.future3819').getByText('Entfällt',{exact:true}).click()
        await g.getByText('Alle bearbeiten (2)').click({timeout:4000})
        assert.equal(state.completions.size,0)
        await page.locator('.future3819').getByText('Vorzeitig erledigt').click()
        await g.waitFor({state:'detached',timeout:5000})
        assert.equal(state.completions.size,2)
        assert.equal(state.skipped.size,1)
        console.log('Future OK',width)
      })
    }
  }else if(process.env.CM_PLAN3818_ONLY){
    for(const width of [320,390,820]){
      state=makeFixture()
      const batch=crypto.randomUUID()
      for(const c of [calf,secondCalf,unboxedCalf]){
        state.tables.calf_events.push({...state.tables.calf_events[0],id:crypto.randomUUID(),calf_id:c.id,batch,details:'[BEHANDLUNG:test] Testgruppe',priority:null,due_date:initialDate})
      }
      await withPage(browser,{...mobile,viewport:{width,height:925}},async page=>{
        await login(page,app,owner)
        await page.locator('.dashboard-primary-grid button').filter({hasText:'Aufgaben'}).click()
        const g=page.locator('.plan3818')
        await g.waitFor({timeout:5000})
        assert.equal(await g.locator('article').count(),0)
        await g.locator('[aria-expanded]').click()
        assert.equal(await g.locator('article').count(),3)
        await verifyFits(page)
        await g.locator('.tick388').first().click()
        await page.locator('.confirm18 .yes18').click()
        await g.getByText('Alle erledigen (2)').click({timeout:5000})
        await page.locator('.confirm18 .yes18').click()
        await g.waitFor({state:'detached',timeout:5000})
        assert.equal(state.completions.size,3)
        await dashboard(page)
        await page.locator('.dashboard-primary-grid button').filter({hasText:'Behandlung planen'}).click()
        const planner=page.locator('#treatment-planner-320')
        const box=planner.getByLabel('Alle auswählen Box Nord')
        await box.check({timeout:5000})
        await planner.locator('.toggle381').filter({hasText:'Box Nord'}).click()
        await planner.getByLabel(calf.ear_tag,{exact:true}).uncheck()
        assert.ok(await box.evaluate(e=>e.indeterminate))
        await planner.getByLabel('Behandlungsvorlage').selectOption(legacyTemplate.id)
        const days=planner.locator('[name=treatment_days]')
        await days.fill('')
        assert.equal(await days.inputValue(),'')
        await days.pressSequentially('04')
        assert.equal(await days.inputValue(),'4')
        await verifyFits(page)
        await page.screenshot({path:'/tmp/plan18'+width+'.png'})
        console.log('Plan und Gruppe OK',width)
      })
    }
  }else if(process.env.CM_AGENDA_ONLY){
    for(const width of [390,820]){
      state=makeFixture()
      const next=dateOffset(initialDate,1)
      const later=dateOffset(initialDate,3)
      state.tables.calf_followups=[{id:crypto.randomUUID(),farm_id:farm.id,calf_id:calf.id,status:'open',title:'Kontrolle',due_on:initialDate}]
      state.tables.calf_vaccinations=[{id:crypto.randomUUID(),farm_id:farm.id,calf_id:calf.id,vaccine_name:'Mira',next_due_on:initialDate}]
      state.tables.calf_events.push({...state.tables.calf_events[0],id:crypto.randomUUID(),details:'[BEHANDLUNG:test] Testbehandlung',priority:null,due_date:next})
      const group_id=crypto.randomUUID()
      state.assignments=[calf,secondCalf].map(c=>({id:crypto.randomUUID(),group_id,calf_id:c.id,name:'Tränkeeimer reinigen',recurring:true,times_per_day:1,start_date:initialDate,end_date:later}))
      await withPage(browser,{...mobile,viewport:{width,height:925}},async page=>{
        await login(page,app,owner)
        const panel=page.locator('.today24')
        await panel.getByText(/Mira/).first().waitFor({state:'attached'})
        assert.ok(await panel.locator('.short25.overdue').count())
        assert.equal(await panel.locator('.expand25 [aria-label=Serie]').count(),1)
        await page.screenshot({path:'/tmp/agenda25-'+width+'.png'})
        assert.equal(await panel.locator('time').evaluateAll((nodes,today)=>nodes.some(n=>n.dateTime>today),initialDate),false)
        await page.locator('.dashboard-primary-grid button').filter({hasText:'Aufgaben'}).click()
        const agenda=page.locator('.agenda3815')
        await agenda.locator('.dayBox24 summary').first().waitFor()
        for(const toggle of await agenda.locator('.dayBox24 summary').all())await toggle.click()
        const vaccine=agenda.locator('.entry25').filter({hasText:'Folgeimpfung: Mira'}).locator('..')
        await vaccine.locator('.task-calf-link').waitFor({timeout:4000})
        assert.equal(await vaccine.getByText('Kalb öffnen').count(),0)
        await vaccine.locator('.tick388').click()
        await agenda.getByText(/Aufgabe abgehakt/).waitFor({timeout:4000})
        await vaccine.waitFor({state:'detached',timeout:4000})
        assert.equal(state.tables.calf_vaccinations[0].next_due_on,null)
        const dates=await agenda.locator('time').evaluateAll(nodes=>nodes.map(n=>n.dateTime))
        assert.deepEqual(dates,[...dates].sort())
        assert.deepEqual([...new Set(dates)],[dateOffset(initialDate,-1),initialDate,next])
        assert.ok(await agenda.locator('.mint3816').count()>0&&await agenda.locator('.white3816').count()>0)
        assert.equal(await agenda.locator('.group3810 time').count(),2)
        assert.equal(await agenda.locator('.group3810 [aria-label=Serie]').count(),2)
        assert.equal(await agenda.locator('.overdue [aria-label=Serie]').count(),0)
        assert.equal(await agenda.locator('.group3810').last().locator('.all3814').count(),1)
        assert.equal(await agenda.locator('.tick388:disabled').count(),0)
        await verifyFits(page)
        await page.screenshot({path:'/tmp/agenda'+width+'.png'})
        await agenda.locator('.task-calf-link').first().click()
        const note=page.locator('.calf-inline-notes textarea')
        const before=await note.evaluate(el=>(el.clientHeight-parseFloat(getComputedStyle(el).paddingTop)-parseFloat(getComputedStyle(el).paddingBottom))/parseFloat(getComputedStyle(el).lineHeight))
        assert.ok(Math.abs(before-3)<0.1,String(before))
        await note.fill('Test\n'.repeat(7))
        assert.ok(await note.evaluate(el=>el.clientHeight>=el.scrollHeight&&el.clientHeight>140))
        await note.fill('')
        await page.locator('.calf-profile-tabs').getByText('Gesundheit',{exact:true}).click()
        const health=page.locator('.health-workspace')
        await health.getByText('Nachkontrollen',{exact:true}).click()
        await health.getByText('Eintrag erfassen',{exact:false}).first().click()
        const form=page.locator('.health-modal')
        assert.equal(await form.getByLabel('Status').count(),0)
        assert.equal(await health.locator('input[placeholder="Einträge oder Ohrmarke suchen"]').count(),0)
        await form.getByLabel(/Anlass/).fill('Neue Kontrolle')
        await form.getByRole('button',{name:/Speichern/i}).click()
        await form.waitFor({state:'detached',timeout:4000})
        assert.equal(state.tables.calf_followups.find(x=>x.title==='Neue Kontrolle').status,'open')
        console.log('Agenda und Nachkontrollen OK',width)
      })
    }
  }else if(process.env.CM_GROUP3810_ONLY){
    state=makeFixture()
    await withPage(browser,mobile,async page=>{
      await login(page,app,owner)
      await navigate(page,'Aufgaben')
      await groupAssignment(page,'Gruppentest',initialDate)
      await dashboard(page)
      await page.locator('.dashboard-primary-grid button').filter({hasText:'Aufgaben'}).click()
      const group=page.locator('.group3810')
      await group.getByText('Alle erledigen (2)').waitFor()
      assert.equal(await group.locator('.member25').count(),2)
      await group.locator('.expand25').click()
      await group.locator('.tick388').first().click()
      await group.waitFor({state:'detached'})
      assert.equal(state.completions.size,1)
      await groupAssignment(page,'Sammeltest',initialDate)
      await dashboard(page)
      await page.locator('.box25 summary').first().click()
      const card25=page.locator('.entry25').filter({hasText:'Sammeltest'})
      await card25.locator('.expand25').click()
      assert.equal(await card25.locator('.member25').count(),2)
      await card25.getByRole('button',{name:/Alle erledigen/}).click()
      await page.locator('.confirm18 .yes18').click()
      await card25.waitFor({state:'detached'})
      assert.equal(state.completions.size,3)
      const batch=state.requests.filter(x=>x.route.endsWith('/complete_farm_tasks_322')).at(-1).body
      assert.equal(batch.p_tasks.length,2)
      console.log('Gruppenfortschritt OK')
    })
    state=makeFixture()
    state.tables.farm_boxes=boxes.map((b,i)=>({...b,name:'Gruppenbox '+(i+1),sort_order:i}))
    state.tables.calves=state.tables.calves.map(c=>c.id===secondCalf.id?{...c,box_id:boxes[1].id}:c)
    await withPage(browser,mobile,async page=>{
      await login(page,app,owner)
      await navigate(page,'Kälber')
      await page.screenshot({path:'/tmp/order3810.png'})
      assert.equal(await page.locator('.herd386 .box-drag343').count(),0)
      await page.getByText('Älteste',{exact:true}).click()
      await page.getByText('Jüngste',{exact:true}).click()
      await dashboard(page); await page.getByRole('button',{name:'Kalb anlegen',exact:true}).first().click()
      await page.locator('.calf-entry-dialog input[name=ear_tag]').waitFor()
      assert.equal(await page.locator('.calf-entry-dialog input[type=file]').count(),0)
      const entry=page.locator('.calf-entry-dialog')
      const order=await entry.locator('select[name=milk_curve_id],.treatment-birth359 summary,input[name=routines31],textarea[name=notes]').evaluateAll(nodes=>nodes.map(el=>el.name||el.innerText))
      assert.deepEqual(order,['milk_curve_id','routines31','notes'])
      console.log('Alterssortierung und Kalb anlegen OK')
    })
  }else if(process.env.CM_DAY_ONLY){
    for(const width of [320,390,820,1024,1366]){
      state=makeFixture()
      if(width===320)state.tables.farm_treatment_templates_320=[]
      await withPage(browser,{...mobile,viewport:{width,height:844}},async page=>{
        await login(page,app,owner)
        assert.equal(await page.locator('.mobile-nav button:visible').count(),6)
        assert.equal(await page.locator(".mobile-nav button:visible").evaluateAll(nodes=>new Set(nodes.map(n=>n.offsetTop)).size),1)
        assert.deepEqual(await page.locator('.dashboard-primary-grid .navigation-tile-name').allTextContents(),['Fütterung','Aufgaben','Kalb anlegen'])
        await page.screenshot({path:'/tmp/home389-'+width+'.png'})
        await page.locator('.dashboard-primary-grid button').filter({hasText:'Aufgaben'}).click()
        await page.locator('.day388').waitFor()
        await verifyFits(page)
        await page.locator('.day388 .tick388').first().waitFor()
        await page.screenshot({path:'/tmp/day'+width+'.png'})
        if(width===390){
          await page.locator('.day388 .tick388').first().click()
          await page.locator('.day388 .tick388').first().waitFor({state:'detached'})
          assert.equal(await page.locator('.day388 .tick388').count(),0)
        }
        await navigate(page,'Aufgaben')
        await page.locator('.day388').waitFor()
        assert.equal(await page.locator('.hub3812').count(),0)
        assert.equal(await page.getByRole('button',{name:'Aufgabe anlegen'}).count(),0)
        await page.locator('.planning32 button').first().click();await page.getByRole('button',{name:'Betriebsaufgabe',exact:true}).click()
        const form=page.locator('.book24')
        await form.getByText('Serie',{exact:true}).click()
        await form.getByText('7 Tage',{exact:true}).click()
        assert.equal(await form.getByLabel('Dauer in Tagen').inputValue(),'7')
        await form.getByText('Einmalig').click()
        assert.equal(await form.getByLabel('Pro Tag').count(),0)
        await verifyFits(page)
        console.log('OK',width)
      })
    }
  }else if(process.env.CM_MOVE_ONLY){
    for(const device of [mobile,{...mobile,viewport:{width:320,height:740}},{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture()
      state.tables.calf_events=[]
      const pens=[1,2,3].map(n=>({...boxes[0],name:n+' Iglu',id:crypto.randomUUID(),kind:'single'}))
      state.tables.farm_boxes=[...pens,...boxes]
      state.tables.calves=[...pens.map(p=>p.id),boxes[0].id,boxes[0].id,boxes[0].id,boxes[1].id].map((box_id,i)=>({...calf,id:crypto.randomUUID(),box_id,ear_tag:'De09623083'+String(7+i).padStart(2,'0'),mother_reference:String(901+i),health_status:i===1?'yellow':'green'}))
      await withPage(browser,device,async page=>{
        await login(page,app,owner)
        await navigate(page,'Stallübersicht')
        await page.getByRole('button',{name:'Boxen verwalten',exact:true}).click()
        if(process.env.CM_MANAGE){
          const m=page.locator('.manager384'), rows=m.locator('.item384'), width=device.viewport.width
          await m.getByText('Box Nord').waitFor()
          await m.locator('.toggle384').first().click()
          await verifyFits(page)
          await page.screenshot({path:'/tmp/list384-'+width+'.png'})
          await m.getByLabel('Bearbeiten 2 Iglu').click()
          const edit=rows.nth(1).locator('form')
          assert.ok(await edit.getByText('Löschen',{exact:true}).isDisabled())
          await page.screenshot({path:'/tmp/edit384-'+width+'.png'})
          await edit.locator('input').fill('Iglu 2')
          await edit.getByText('Speichern').click()
          await m.getByLabel('Bearbeiten Iglu 2').waitFor()
          await page.getByText('+ Neu anlegen').click()
          await m.locator('form input').fill('4 Iglu')
          await m.getByText('Anlegen',{exact:true}).click()
          await m.getByLabel('Bearbeiten 4 Iglu').click()
          await m.getByText('Löschen',{exact:true}).click()
          await page.getByRole('button',{name:'Bestätigen',exact:true}).click()
          await m.getByLabel('Bearbeiten 4 Iglu').waitFor({state:'detached'})
          const from=await rows.first().locator('.name384').boundingBox(),to=await rows.nth(1).boundingBox()
          const x=from.x+15,y=from.y+18,end=to.y+18
          if(width<400){
            const client=await page.context().newCDPSession(page)
            const touch=(type,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
            await touch('touchStart',y);await page.waitForTimeout(450);await touch('touchMove',end);await touch('touchEnd',end)
          }else{
            await page.mouse.move(x,y);await page.mouse.down();await page.waitForTimeout(420);await page.mouse.move(x,end);await page.mouse.up()
          }
          await rows.nth(1).getByText('1 Iglu',{exact:true}).waitFor({timeout:4000})
          await verifyFits(page)
          console.log('Verwaltung OK',width)
          return
        }
        await page.getByText('← Zurück zum Stall').click()
        const panel=page.locator('.move382')
        const boxesCheck=panel.getByLabel('Alle auswählen Box Nord')
        await boxesCheck.check()
        await panel.getByRole('button',{name:/^Box Nord/}).click()
        const checks=panel.getByRole('checkbox',{name:/Kalb auswählen/})
        assert.equal(await checks.count(),6)
        await checks.nth(4).uncheck()
        assert.ok(await boxesCheck.evaluate(el=>el.indeterminate))
        await checks.nth(0).check();await checks.nth(2).check()
        await panel.getByText('4 gewählt').waitFor()
        assert.equal(await panel.getByText('Abtränken',{exact:true}).count(),0)
        await verifyFits(page)
        await page.screenshot({path:'/tmp/neu385'+device.viewport.width+'.png'})
        await panel.locator('.bar382 button').last().click()
        const dialog=page.getByRole('dialog',{name:'Zielbox wählen'})
        const target=dialog.getByRole('button',{name:'Box Süd',exact:true});await target.waitFor()
        await page.screenshot({path:'/tmp/ziel385'+device.viewport.width+'.png'})
        assert.ok(await dialog.getByRole('button',{name:'2 Iglu',exact:true}).isDisabled())
        assert.equal(await dialog.locator('.targets383 button').count(),7)
        assert.equal(await dialog.locator('.targets383 button').last().innerText(),'Abgang')
        if(process.env.CM_EXIT){
          await dialog.getByText('Abgang',{exact:true}).click()
          const review=page.getByRole('dialog',{name:'Abgang dokumentieren'})
          assert.equal(await review.locator('li').count(),4)
          assert.deepEqual(await review.locator('option:not([disabled])').allTextContents(),['Verkauf','Tod','Anderer Stall','Sonstiger Abgang'])
          assert.ok(await review.getByText('Abgang bestätigen (4)').isDisabled())
          await review.getByText('Abbrechen').click()
          assert.equal(state.tables.calves.filter(c=>c.status==='left').length,0)
          await dashboard(page)
          await navigate(page,'Fütterung')
          await page.getByRole('button',{name:'Abtränken',exact:true}).click()
          await page.getByLabel('Alle auswählen Box Nord').check()
          await page.locator('.bar382 button').last().click()
          const wean=page.getByRole('dialog',{name:'Abtränken',exact:true})
          await wean.getByText('Abtränken vorbereiten').waitFor()
          await wean.getByText('Abtränken starten').click()
          await page.getByRole('button',{name:'Bestätigen',exact:true}).click()
          await page.locator('.milk-planner .down386').first().waitFor()
          await dashboard(page)
          await navigate(page,'Stallübersicht')







          await panel.getByLabel('Alle auswählen Box Nord').check()
          await panel.locator('.bar382 button').last().click()
          await dialog.getByText('Abgang',{exact:true}).click()
          await review.locator('select').selectOption({label:'Verkauf'})
          await page.screenshot({path:'/tmp/review385-'+device.viewport.width+'.png'})
          await review.getByText('Abgang bestätigen (3)').click()
          await panel.getByText('3 Abgänge gespeichert.').waitFor()
          assert.equal(state.tables.calves.filter(c=>c.status==='left').length,3)
          assert.equal(state.tables.calves.length,7)
          assert.equal(state.reason,'Verkauf')
          console.log('Abgang OK',device.viewport.width)
          return
        }
        assert.equal(state.tables.calf_box_moves.length,0)
        await dialog.getByText('Abbrechen').click()
        assert.equal(state.tables.calf_box_moves.length,0)
        await panel.locator('.arrow382').first().click()
        await target.click()

        await panel.getByText(/Boxenzuordnung gespeichert/).waitFor()
        assert.equal(state.tables.calf_box_moves.length,4)
        assert.equal(state.tables.calves[1].box_id,pens[1].id)
        assert.equal(state.tables.calves[4].box_id,boxes[0].id)
        assert.equal(state.tables.calves[1].health_status,'yellow')
        await panel.getByRole('button',{name:/^Box Süd 5/}).waitFor()
        console.log('Move OK',device.viewport.width)
      })
    }
  }else if(process.env.CM_FEED_ONLY){
    for(const device of [{...mobile,viewport:{width:320,height:740}},mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture()
      state.tables.calf_events=[]
      const pens=[1,2].map(n=>({...boxes[0],name:n+' Iglu',id:crypto.randomUUID(),kind:'single'}))
      state.tables.farm_boxes=[...pens,...boxes]
      state.tables.calves=[...pens.map(p=>p.id),boxes[0].id,boxes[0].id,boxes[0].id,boxes[1].id].map((box_id,i)=>({...calf,id:[calf.id,secondCalf.id,unboxedCalf.id][i]||crypto.randomUUID(),box_id,ear_tag:'De09623083'+String(7+i).padStart(2,'0'),mother_reference:String(901+i)}))
      await withPage(browser,device,async page=>{
        await login(page,app,owner)
        const w=device.viewport.width
        await page.locator('.dashboard-metrics').first().waitFor()
        assert.equal(await page.locator('.dashboard-more').count(),0)
        await page.screenshot({path:'/tmp/dashboard'+w+'.png'})
        console.log('Dashboard',w,await page.locator('.dashboard-reminders').evaluate(el=>el.getBoundingClientRect().bottom),await page.locator('.mobile-nav').evaluate(el=>el.getBoundingClientRect().top))
        await navigate(page,'Kälber')
        await page.locator('.herd386').waitFor()
        assert.equal(await page.locator('.herd386').getByText('Bearbeiten').count(),0)
        await verifyFits(page)
        await page.screenshot({path:'/tmp/herd'+w+'.png'})
        await navigate(page,'Stallübersicht')
        await page.locator('.move382 .single381 .place381 svg').first().waitFor()
        await verifyFits(page)
        const xs=await page.locator('.move382 .single381 .place381>svg:first-child,.move382 .head382 .toggle381>svg:first-child').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().left))
        await page.screenshot({path:'/tmp/stall'+w+'.png'})
        assert.ok(xs.length>=4&&Math.max(...xs)-Math.min(...xs)<=1,JSON.stringify(xs))
        await page.getByRole('button',{name:'Boxen verwalten',exact:true}).first().click()
        await page.locator('.manager384 .line384').first().waitFor()
        await verifyFits(page)
        await page.screenshot({path:'/tmp/manage'+w+'.png'})
        await dashboard(page)
        await navigate(page,'Fütterung')
        await page.getByRole('button',{name:'Abtränken',exact:true}).click()
        const selection=page.locator('.wean386')
        await selection.getByLabel('Alle auswählen Box Nord').check()
        await selection.getByRole('checkbox',{name:/Kalb auswählen/}).first().check()
        await selection.getByText('4 gewählt').waitFor()
        await page.screenshot({path:'/tmp/select'+w+'.png'})
        await selection.getByText('Weiter →').click()
        const preview=page.getByRole('dialog',{name:'Abtränken'})
        await preview.getByText('Abtränken vorbereiten').waitFor()
        assert.equal(await preview.locator('input:checked').count(),4)
        await preview.getByText('Abtränken starten').click()
        await page.getByRole('button',{name:'Bestätigen',exact:true}).click()
        await page.locator('.milk-planner .down386').first().waitFor({timeout:5000})
        assert.equal(await page.locator('.milk-planner .down386').count(),2)
        assert.equal(state.weaned.length,4)
        const group=page.getByRole('button',{name:/^Box Nord/})
        await group.click()
        const rows=page.locator('.box381 .row381')
        await rows.first().waitFor()
        assert.equal(await rows.count(),3)
        assert.equal(await page.locator('.milk-planner .down386').count(),5)
        assert.match(await group.innerText(),/9 l/)
        await verifyFits(page)
        const appearance=await page.locator('.milk-planner .single381 .place381, .milk-planner .toggle381>strong:first-of-type').evaluateAll(nodes=>nodes.map(el=>{
          const icon=el.matches('.place381')?el.querySelector('svg'):el.parentElement.querySelector('svg')
          return [getComputedStyle(el).fontSize,getComputedStyle(el).fontWeight,icon.getBoundingClientRect().width,icon.getBoundingClientRect().height]
        }))
        assert.ok(appearance.length>=3&&new Set(appearance.map(x=>JSON.stringify(x))).size===1,JSON.stringify(appearance))
        await page.screenshot({path:'/tmp/feed'+device.viewport.width+'.png'})
        console.log(device.viewport.width,await page.locator('.row381').first().boundingBox())
        assert.equal(await page.locator('.feed381 .mint381').count(),2)
        assert.ok(await page.locator('.feed381 .row381,.feed381 .toggle381').evaluateAll(nodes=>nodes.every(x=>x.scrollWidth<=x.clientWidth+1)))
        await group.click()
        assert.equal(await rows.count(),0)
        await page.locator('.animal381').first().click()
        const actions=page.locator('.pair3812 button')
        await actions.first().waitFor({state:'attached',timeout:4500})
        assert.equal(await actions.count(),2)
        assert.ok(await actions.evaluateAll(els=>Math.abs(els[0].getBoundingClientRect().top-els[1].getBoundingClientRect().top)<2))
        await page.locator('.calf-profile-tabs:visible').first().waitFor({timeout:4000})
        assert.equal(await page.locator('.calf-profile-tabs').getByText('Fütterung',{exact:true}).count(),0)
      })
    }
  }else if(process.env.CM_CARE_ONLY){
    for(const device of [mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture();state.root362=true;state.test362=[]
      await withPage(browser,device,async page=>{
        await page.goto(app)
        assert.ok(await page.evaluate(async()=>{const img=new Image();img.src=document.querySelector('link[rel=icon]').href;await img.decode();return img.src.endsWith('/calfmanager-pro/cmp-3610.svg')}))
        await page.locator('input[type=email]').fill(owner.email)
        await page.locator('input[type=password]').fill(fixturePassword)
        await page.getByRole('button',{name:'Anmelden',exact:true}).click()
        const panel=page.locator('.care3610')
        await panel.getByText('Noch kein Messwert').waitFor()
        await panel.getByText(/Vertragsende ·/).waitFor()
        await panel.getByText('Testphasenerinnerungen · Vorschau').click()
        await panel.getByText('Aktuell keine Erinnerung fällig.').waitFor()
        await panel.locator('.careFilters button').nth(1).click()
        await panel.getByText('Keine Betriebe für diese Auswahl.').waitFor()
        await panel.getByText('Einrichtung offen',{exact:false}).first().click()
        await panel.getByText('Fristen und Erfassung').click()
        await panel.locator('input[name=inactive]').fill('21')
        await panel.getByText('Fristen speichern').click()
        await panel.getByText('Fristen gespeichert.').waitFor()
        assert.equal(state.config3610.inactive,'21')
        await verifyFits(page)
        await panel.locator('.careRows button').first().click()
        await page.locator('.farm369').waitFor()
        console.log('Care OK',device.viewport.width)
      })
    }
  }else   if(process.env.CM_DETAILS_ONLY){
    for(const device of [mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture();state.root362=true;state.test362=[]
      await withPage(browser,device,async page=>{
        await page.goto(app)
        await page.locator('input[type=email]').fill(owner.email)
        await page.locator('input[type=password]').fill(fixturePassword)
        await page.getByRole('button',{name:'Anmelden',exact:true}).click()
        const tab=word=>page.locator('.wide367 button:visible, .admin-tabs button:visible').filter({hasText:word}).click()
        await tab('Nutzer')
        await page.locator('.users369 tbody tr').first().waitFor()
        await verifyFits(page)
        await page.getByLabel('Kontostatus',{exact:true}).selectOption('blocked')
        assert.equal(await page.locator('.users369 tbody tr').count(),0)
        await tab('Betrieb')
        await page.locator('table .tag-link').filter({hasText:farm.name}).first().click()
        await page.locator('.ex369 summary').click()
        await page.locator('.ex369 input').fill('2032-05-04T11:00')
        await page.locator('.ex369 textarea').fill('Testzugang')
        page.once('dialog',d=>d.accept())
        await page.getByText('Freigabe speichern').click()
        await page.getByText('Änderung protokolliert.').waitFor()
        await verifyFits(page)
        console.log('Details OK',device.viewport.width)
      })
    }
  }else   if(process.env.CM_DIGEST_ONLY){
    for(const device of [mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture();state.root362=true;state.test362=[];state.board367=true
      await withPage(browser,device,async page=>{
        await page.goto(app)
        await page.locator('input[type=email]').fill(owner.email)
        await page.locator('input[type=password]').fill(fixturePassword)
        await page.getByRole('button',{name:'Anmelden',exact:true}).click()
        await page.locator(".welcome367").waitFor()
        await page.locator('.admin349-rings').getByText('50%').waitFor()
        await verifyFits(page)
        if(device.viewport.width<761){
          for(const width of [320,360,390,430]){
            await page.setViewportSize({width,height:844})
            const buttons=await page.locator('.compact367 button').evaluateAll(bs=>bs.map(b=>[b.offsetTop,b.scrollWidth<=b.clientWidth]))
            assert.equal(buttons.length,5)
            assert.equal(new Set(buttons.map(b=>b[0])).size,2)
            assert.ok(buttons.every(b=>b[1]))
          }
          await page.setViewportSize(device.viewport)
        }
        if(process.env.CM_SHOTS){await page.waitForTimeout(900);await page.screenshot({path:process.env.CM_SHOTS+device.viewport.width+".png",fullPage:true})}
        await page.locator('.wide367 button:visible, .admin-tabs button:visible').filter({hasText:'System'}).click()
        const panel=page.locator('.digest366')
        await panel.locator('[type=time]').fill('09:15')
        await panel.getByRole('checkbox').check()
        await panel.getByText('Zeitplan speichern').click()
        await page.getByRole('dialog').getByRole('button',{name:'Bestätigen',exact:true}).click()
        await panel.getByText('Aktiv · 09:15 Uhr').waitFor()
        await panel.getByText('Tagesübersicht testen').click()
        await page.getByRole('dialog').getByRole('button',{name:'Test anfordern'}).click()
        await panel.getByText(/Letzter Test/).waitFor()
        await verifyFits(page)
        console.log('Digest OK',device.viewport.width)
      })
    }
  }else   if(process.env.CM_FINANCE_ONLY){
    for(const device of [mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture();state.root362=true;state.test362=[]
      await withPage(browser,device,async page=>{
        await page.goto(app)
        await page.locator('input[type=email]').fill(owner.email)
        await page.locator('input[type=password]').fill(fixturePassword)
        await page.getByRole('button',{name:'Anmelden',exact:true}).click()
        await page.locator('.wide367 button:visible, .admin-tabs button:visible').filter({hasText:'Finanzen'}).click()
        const panel=page.getByRole('region',{name:'Finanzübersicht'})
        await panel.getByText('Noch keine Finanzdaten verfügbar.',{exact:false}).waitFor()
        assert.equal(await panel.getByText('Nicht verbunden').count(),2)
        assert.equal(await panel.getByText('Wiederholung vorgesehen').count(),2)
        await panel.getByText('Wie werden Zahlungen gezählt?').click()
        assert.equal(await panel.locator('.cards365 strong').first().innerText(),'–')
        await verifyFits(page)
        const aligned=async()=>{
          const boxes=await panel.locator('.period365 :is(input,button)').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.y,r.height]}))
          console.log('Finance layout',device.viewport.width,boxes)
          if(device.viewport.width>950)assert.ok(boxes.every(([y,h])=>Math.abs(y-boxes[0][0])<1&&h===boxes[0][1]))
        }
        await aligned()
        state.money365=true
        await panel.getByRole('button',{name:'Jahr',exact:true}).click()
        await panel.getByText('Fehlbetrag',{exact:true}).waitFor()
        await aligned()
        assert.ok(state.period365.from.endsWith('-01-01'))
        assert.ok(state.period365.to.endsWith('-12-31'))
        await panel.getByText('Freie Auswahl').click()
        await aligned()
        await panel.getByLabel('Von',{exact:true}).fill('2026-03-01')
        await panel.getByLabel('Bis',{exact:true}).fill('2026-02-01')
        await panel.getByRole('alert').waitFor()
        await panel.getByLabel('Bis',{exact:true}).fill('2026-03-31')
        await panel.getByText(/Testbeleg/).waitFor()
        assert.equal(state.period365.from,'2026-03-01')
        await panel.getByText('Zusammensetzung des Saldos').click()
        await panel.getByText('Zahlungsgebühren',{exact:true}).waitFor()
        await verifyFits(page)
        const reads=state.reads15
        state.denied15=true
        await page.evaluate(()=>{for(let i=0;i<5;i++)document.dispatchEvent(new Event('visibilitychange'))})
        await panel.getByText(/Finanzrecht und zweiten Faktor/).waitFor()
        assert.equal(await panel.locator('.cards365').count(),0)
        assert.equal(state.reads15,reads+1)
        console.log('Finanzen OK',device.viewport.width)
      })
    }
  }else if(process.env.CM_TARIFF_ONLY){
    for(const device of [mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture();state.root362=true;state.test362=[]
      await withPage(browser,device,async page=>{
        await page.goto(app)
        await page.locator('input[type=email]').fill(owner.email)
        await page.locator('input[type=password]').fill(fixturePassword)
        await page.getByRole('button',{name:'Anmelden',exact:true}).click()
        await page.locator('.tiles364 button').filter({hasText:'Zahlungsprobleme'}).click()
        const filter=page.locator('.filter364 select')
        assert.equal(await filter.inputValue(),'problem')
        await page.locator('table .sign364 .A.ring').waitFor()
        await filter.selectOption('trial')
        await page.locator('table .sign364').waitFor({state:'detached'})
        await page.locator('.wide367 button:visible, .admin-tabs button:visible').filter({hasText:'System'}).click()
        await page.locator('summary').filter({hasText:'Tarif & Preise'}).click()
        await page.getByText('Preise bearbeiten').click()
        await page.getByLabel('Monatspreis in Euro').fill('12,50')
        await page.getByLabel('Jahrespreis in Euro').fill('120')
        await page.getByLabel('Änderungsgrund').fill('Lokaler Test')
        await verifyFits(page)
        await page.getByText('Entwurf prüfen').click()
        await page.getByRole('dialog').getByRole('button',{name:'Entwurf speichern'}).click()
        await page.getByText(/Entwurf gespeichert/).waitFor()
        assert.equal(state.price.monthly,1250)
        assert.equal(state.price.annual,12000)
        console.log('Tarif OK',device.viewport.width)
      })
    }
  }else if(process.env.CM_PORTAL_ONLY){
    for(const device of [mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture()
      await withPage(browser,device,async page=>{
        await login(page,app,owner)
        await page.getByRole("region",{name:"Testphase"}).getByText("Noch 30 Tage").waitFor()
        await navigate(page,'Einstellungen')
        await page.getByRole('button',{name:'Vertrag & Rechnungen'}).click()
        const panel=page.getByRole('region',{name:'Kundenportal'})
        await panel.getByText('Noch 30 Tage').waitFor()
        await panel.getByText('Kein Abo abgeschlossen').waitFor()
        assert.equal(await panel.getByText('Kündigung prüfen').count(),0)
        state.sub13=true
        await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
        const contract=panel.getByRole('region',{name:'Mein Vertrag'})
        await contract.getByText('Lastschrift läuft').waitFor()
        await contract.getByText('Kündigung prüfen').click()
        await contract.getByText(/Voraussichtliches Ende/).waitFor()
        await verifyFits(page)
        await panel.getByText('Angaben hinterlegen').click()
        await panel.getByText('Betriebsadresse übernehmen').click()
        assert.equal(await panel.getByLabel('Postleitzahl').inputValue(),farm.postal_code)
        await panel.getByLabel('E-Mail für Rechnungen').fill('bill@example.test')
        await panel.getByRole('button',{name:'Jährlich',exact:true}).click()
        await panel.getByRole('checkbox').check()
        await verifyFits(page)
        await panel.getByText('Angaben speichern').click()
        await panel.getByText(/Angaben gespeichert/).waitFor()
        assert.equal(state.portal.preference,'year')
        await panel.getByText('Angaben bearbeiten').click()
        await panel.getByRole('button',{name:'Monatlich',exact:true}).click()
        await panel.getByRole('checkbox').check()
        await panel.getByText('Angaben speichern').click()
        await panel.getByText('Angaben entfernen').waitFor()
        assert.equal(state.portal.preference,'month')
        await panel.getByText('Angaben entfernen').click()
        await page.getByRole('dialog').getByRole('button',{name:'Entfernen',exact:true}).click()
        await panel.getByText('Angaben hinterlegen').waitFor()
        assert.equal(state.portal,null)
        state.denied15=true
        await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
        await panel.getByText('Nur Betriebsinhaber haben Zugriff.').waitFor()
        assert.equal(await panel.getByText('Angaben hinterlegen').count(),0)
        console.log('Portal OK',device.viewport.width)
      })
    }
    await withPage(browser,mobile,async page=>{
      await login(page,app,employee)
      await navigate(page,'Einstellungen')
      await page.getByRole('button',{name:'Betriebsdaten',exact:true}).waitFor()
      assert.equal(await page.getByRole('button',{name:'Vertrag & Rechnungen'}).count(),0)
      console.log('Mitarbeiter OK')
    })
  }else if(process.env.CM_ROOT_ONLY){
    state=makeFixture();state.root362=true;state.test362=[]
    await withPage(browser,desktop,async page=>{
      await page.goto(app)
      await page.locator('input[type=email]').fill(owner.email)
      await page.locator('input[type=password]').fill(fixturePassword)
      await page.getByRole('button',{name:'Anmelden',exact:true}).click()
      await page.locator('.wide367 button:visible, .admin-tabs button:visible').filter({hasText:'System'}).click()
      await page.getByText('Persönliche Admin-Rechte',{exact:true}).click()
      await page.getByLabel('Persönliches Konto').selectOption(employee.id)
      await page.getByRole('checkbox',{name:'Technik',exact:true}).check()
      await page.getByLabel('Begründung',{exact:true}).fill('Technik testen')
      page.once('dialog',d=>d.accept())
      await page.getByText('Rechte speichern').click()
      await page.getByText('Rechte speichern').waitFor({state:'detached'})
      assert.deepEqual(state.assigned.rights,['tech'])
      assert.equal(state.assigned.uid,employee.id)
      await page.locator('.wide367 button:visible, .admin-tabs button:visible').filter({hasText:'Betrieb'}).click()
      await page.locator('table .tag-link').filter({hasText:farm.name}).first().click()
      await page.getByText('Notiz oder Supporthinweis hinzufügen').waitFor()
      await page.getByText('Vertragsübersicht',{exact:true}).waitFor()
      console.log('Plattformadmin OK')
    })
  }else if(process.env.CM_ADMIN_ONLY){
    for(const device of [mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture();state.test362=[]
      await withPage(browser,device,async page=>{
        await login(page,app,owner)
        await page.locator('summary').filter({hasText:'Administration · Betriebsbetreuung'}).click()
        await page.getByText('Rückruf erbeten').waitFor()
        await page.locator('.a362 article .tag-link').click()
        await page.getByText('Notiz oder Supporthinweis hinzufügen').click()
        await page.locator('.a362 textarea:visible').fill('Telefontermin vereinbart')
        await page.getByText('Notiz speichern').click()
        await page.getByText(/Betriebshistorie · letzte/).click()
        await page.locator('.a362log').getByText('Telefontermin vereinbart').waitFor()
        await verifyFits(page)
        console.log('Betreuung OK',device.viewport.width)
      })
    }
  }else if(process.env.CM_SESSION_ONLY){
    for(const device of [mobile,{viewport:{width:820,height:1180}},desktop]){
      state=makeFixture();
      const other={...farm,id:crypto.randomUUID(),name:'Zusatzbetrieb'};
      state.tables.farms.push(other);
      state.tables.calves.push({...calf,id:crypto.randomUUID(),farm_id:other.id,ear_tag:'NUR-LEITUNG'});
      state.farmIdsByUser={[owner.id]:[farm.id,other.id],[employee.id]:[farm.id]};
      await withPage(browser,device,async(page,context)=>{
        await login(page,app,owner);
        await page.locator('.sync13').getByText('Online',{exact:true}).waitFor();
        const picker=page.getByRole('combobox',{name:'Betrieb auswählen'}).filter({visible:true}).first();
        await picker.selectOption(other.id);
        await navigate(page,'Kälber');
        await page.getByRole('button',{name:'NUR-LEITUNG',exact:true}).waitFor();
        await verifyFits(page);
        await page.getByRole('button',{name:'Mein Konto öffnen'}).click();
        const account=page.locator('.account-dialog');
        const logout=account.getByRole('button',{name:'Abmelden'});
        await context.setOffline(true);
        await logout.click();
        await account.getByText(/Abmeldung nicht bestätigt/).waitFor();
        await context.setOffline(false);
        await logout.click();
        const mail=page.locator('.auth-page input[type=email]');
        await mail.waitFor();
        assert.equal(await mail.inputValue(),'');
        assert.equal(await page.locator('input[type=password]').inputValue(),'');
        assert.equal(await page.evaluate(()=>localStorage.getItem('calfmanager-offline-identity-v2')),null);
        await mail.fill(employee.email);
        await page.locator('input[type=password]').fill(fixturePassword);
        await page.getByRole('button',{name:'Anmelden',exact:true}).click();
        await page.locator('.sync13').getByText('Online',{exact:true}).waitFor();
        await navigate(page,'Kälber');
        await page.getByRole('button',{name:calf.ear_tag,exact:true}).waitFor();
        assert.equal(await page.locator('option[value="'+other.id+'"]').count(),0);
        assert.equal(await page.getByText('NUR-LEITUNG').count(),0);
        await verifyFits(page);
        console.log('Kontowechsel OK',device.viewport.width);
      });
    }
  }else if(process.env.CM_LOAD_ONLY){
    state=makeFixture();
    for(let i=0;i<500;i++){
      const c={...calf,id:crypto.randomUUID(),ear_tag:'LOAD-'+(1000+i),name:'Test '+i};
      state.tables.calves.push(c);
      for(let j=0;j<10;j++)state.tables.calf_events.push({id:crypto.randomUUID(),farm_id:farm.id,calf_id:c.id,event_date:'2026-01-'+(10+j),kind:j%2?'feeding':'health',milk_liters:j,details:'Test'});
    }
    const measure=async(device,user,rounds)=>withPage(browser,device,async page=>{
      const start=performance.now();
      await login(page,app,user);
      await page.locator('.sync13').getByText('Online',{exact:true}).waitFor();
      const loginMs=Math.round(performance.now()-start);
      const samples=[];
      for(let n=0;n<rounds;n++){
        const ms=await page.evaluate(async()=>{
          const button=Array.from(document.querySelectorAll('nav button')).find(el=>el.offsetWidth&&el.textContent.trim().startsWith('Kälber'));
          const start=performance.now();
          button.click();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          return Math.round(performance.now()-start);
        });
        const rows=page.locator('.calf-desktop-table:visible, .calf-mobile-list:visible').locator('[data-calf23]');
        assert.equal(await rows.count(),503);
        const nodes=await page.locator('.calf-mobile-list *, .calf-desktop-table *').count();
        samples.push({ms,nodes});
        await page.getByPlaceholder('Kälber suchen').fill('LOAD-1499');
        await page.getByRole('button',{name:'LOAD-1499',exact:true}).waitFor();
        assert.equal(await rows.count(),1);
        if(device===desktop)assert.match(await page.locator('.calf-desktop-table').innerText(),/9 l/);
        await page.getByRole('button',{name:'Filter zurücksetzen'}).click();
        await dashboard(page);
      }
      if(state.delay28)await page.waitForTimeout(1200);
      console.log('LOAD28',device.viewport.width,state.delay28||0,loginMs,JSON.stringify(samples));
    });
    await measure(mobile,owner,5);
    await measure(desktop,owner,5);
    state.delay28=450;
    await Promise.all([measure(mobile,employee,1),measure(desktop,owner,1)]);
    assert.deepEqual(state.unexpected,[]);
  }else if(process.env.CM_DATA_ONLY){
    state=makeFixture();
    const other=crypto.randomUUID();
    state.farmIdsByUser={[owner.id]:[farm.id,other]};
    state.tables.calves.push({...calf,id:crypto.randomUUID(),ear_tag:' test-001 ',box_id:crypto.randomUUID()},
      {...calf,id:crypto.randomUUID(),farm_id:other,ear_tag:'FREMD-27'});
    state.tables.calf_events.push({...state.tables.calf_events[0],kind:'feeding',id:crypto.randomUUID(),calf_id:crypto.randomUUID()});
    await withPage(browser,mobile,async page=>{
      await login(page,app,owner);
      await navigate(page,'Kälber');
      const panel=page.locator('.audit27');
      await panel.locator('summary').click();
      await panel.getByText(/Zugeordnete Box fehlt/).waitFor();
      assert.equal(await panel.locator('button').count(),2);
      await panel.getByText(/Ereignisse ohne passendes Kalb.*1/).waitFor();
      assert.equal(await page.getByText('FREMD-27').count(),0);
      assert(state.requests.some(r=>r.route==='GET /rest/v1/calves'&&r.query.farm_id==='eq.'+farm.id));
      await verifyFits(page);
      await dashboard(page); await page.getByRole('button',{name:'Kalb anlegen',exact:true}).first().click();
      const f=page.locator('.calf-entry-dialog');
      await f.locator('[name=ear_tag]').fill('778899');
      await f.locator('[name=birth_date]').fill('2099-12-01');
      await f.evaluate(el=>el.requestSubmit());
      await f.getByText(/Geburtsdatum liegt in der Zukunft/).waitFor();
      assert(!state.requests.some(r=>r.route==='POST /rest/v1/calves'));
    });
  }else if(process.env.CM_UPDATE_ONLY){
    state=makeFixture();
    await withPage(browser,mobile,async(page,context)=>{
      await login(page,app,owner);
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
      const history=()=>page.evaluate(()=>window.dispatchEvent(new Event('cm-history')));
      const dialog=page.locator('dialog[aria-labelledby=history-title]');
      await history();
      await context.setOffline(true);
      await dialog.getByText('Nach Updates suchen',{exact:true}).click();
      await dialog.getByText(/Offline. Bitte stelle/).waitFor();
      await context.setOffline(false);
      await dialog.locator('.close12').click();
      await navigate(page,'Kälber');
      await dashboard(page); await page.getByRole('button',{name:'Kalb anlegen',exact:true}).first().click();
      const ear=page.locator('.calf-entry-dialog input[name=ear_tag]');
      await ear.fill('97531');
      state.upgrade26=true;
      await history();
      await dialog.getByText('Nach Updates suchen',{exact:true}).click();
      await dialog.getByText('Jetzt aktualisieren').click();
      await dialog.getByText(/Bitte offene Eingaben/).waitFor();
      await dialog.getByRole('button',{name:'Später',exact:true}).click();
      assert.equal(await ear.inputValue(),'97531');
      await page.locator('.calf-entry-dialog').getByText('Abbrechen').click();
      await page.locator('.confirm18 .yes18').click();
      await history();
      await dialog.getByText('Jetzt aktualisieren').click();
      await page.locator('.confirm18 .stay18').click();
      await dialog.getByText('Jetzt aktualisieren').click();
      await Promise.all([page.waitForEvent('domcontentloaded'),page.locator('.confirm18 .yes18').click()]);
      await page.waitForFunction(async()=> (await caches.keys()).includes('calfmanager-shell-test26'));
      await context.setOffline(true);
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('.sync13').getByText('Offline',{exact:true}).waitFor();
      console.log('Update mit offenen Eingaben, Abbruch, Aktivierung und Offline-Start OK');
    });
  }else if(process.env.CM_STATUS_ONLY){
    for(const device of [{...mobile,viewport:{width:320,height:640}},mobile,...[[768,1024],[820,1180],[1024,768],[1180,820],[1280,800],[1366,1024]].map(([width,height])=>({...mobile,viewport:{width,height}})),desktop]){
      state=makeFixture();
      await withPage(browser,device,async(page,context)=>{
        await login(page,app,owner);
        assert.equal(await page.locator('.farm-chip .farm-avatar').count(),0);
        assert.equal(await page.locator('.farm-chip select').inputValue(),farm.id);
        const trigger=page.locator('.sync13');
        await trigger.getByText('Online',{exact:true}).waitFor();
        assert.equal(await trigger.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
        await trigger.click();
        const dialog=page.getByRole('dialog',{name:'Datenstatus'});
        const retry=dialog.getByRole('button',{name:'Erneut abgleichen'});
        await retry.waitFor();
        assert.equal(await dialog.locator('.queue25 dd').innerText(),'0');
        assert(await dialog.evaluate(el=>{
          const rect=q=>el.querySelector(q).getBoundingClientRect();
          return el.scrollWidth<=el.clientWidth+1&&rect('.info25').top>=rect('strong').bottom+10&&
            rect('button.primary').width>=rect('.info25').width-1&&rect('button.primary').top>rect('.info25').bottom;
        }));
        if(process.env.CM_PREVIEW&&device.viewport.width===390)await page.screenshot({path:process.env.CM_PREVIEW});
        const reads=()=>state.requests.filter(r=>r.route==='GET /rest/v1/calves').length;
        const before=reads();
        await retry.click();
        for(let i=0;i<50&&reads()===before;i++)await page.waitForTimeout(100);
        assert(reads()>before);
        await context.setOffline(true);
        await dialog.getByText('Offline · keine Verbindung',{exact:true}).waitFor();
        assert(await retry.isDisabled());
        await dialog.locator('.close12').click();
        await dialog.waitFor({state:'hidden'});
        console.log('Datenstatus OK',device.viewport.width);
      });
    }
  }else if(process.env.CM_ACCESS_ONLY){
    for(const device of [{...mobile,viewport:{width:320,height:640}},mobile,{viewport:{width:768,height:1024}},desktop]){
      state=makeFixture();
      await withPage(browser,device,async page=>{
        await login(page,app,owner);
        assert.doesNotMatch(await page.locator('meta[name=viewport]').getAttribute('content'),/maximum-scale|user-scalable=no/);
        await page.addStyleTag({content:'html{font-size:200%!important}'});
        const check=async label=>{
          const bad=await page.evaluate(()=>[...document.querySelectorAll('.task-count-tabs342 button,.calf-profile-tabs button,.calf-status-tabs button,.calf-card-status,.navigation-tile,.mobile-nav button,.header-status356,.calf-detail-modal,.topbar,.calf-work-tabs button')].filter(el=>el.clientWidth&&(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2&&!el.matches('.calf-detail-modal'))).map(el=>[el.className,el.textContent.slice(0,20),el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]));
          console.log(label,device.viewport.width,JSON.stringify(bad));
          await verifyFits(page);
          assert.deepEqual(bad,[]);
        };
        await check('Dashboard');
        await navigate(page,'Aufgaben');
        await check('Aufgabenauswahl');
        await page.locator('.planning32').waitFor()
        await check('Aufgaben');
        await dashboard(page);
        await page.locator('.skip24').focus();
        await page.keyboard.press('Enter');
        assert(await page.locator('#content24').evaluate(el=>el===document.activeElement));
        await navigate(page,'Kälber');
        const row=page.getByRole('button',{name:calf.ear_tag,exact:true});
        await row.waitFor();
        await check('Liste');
        await row.focus();
        await page.keyboard.press('Enter');
        const profile=page.locator('.calf-detail-modal');
        await profile.waitFor();
        assert(await profile.getByRole('button',{name:'Schließen',exact:true}).evaluate(el=>el===document.activeElement));
        await check('Profil');
        const tabs=profile.locator('.calf-profile-tabs button');
        await tabs.first().focus();
        await page.keyboard.press('ArrowRight');
        assert(await tabs.nth(1).evaluate(el=>el===document.activeElement&&getComputedStyle(el).outlineStyle==='solid'));
        await page.keyboard.press('Enter');
        assert.equal(await tabs.nth(1).getAttribute('aria-pressed'),'true');
        await page.keyboard.press('Escape');
        await profile.waitFor({state:'detached'});
        assert(await row.evaluate(el=>el===document.activeElement));
      });
    }
  }else if(process.env.CM_LIST_ONLY){
    for(const device of [mobile,{viewport:{width:768,height:1024}},desktop]){
      state=makeFixture();
      for(let i=100;i<150;i++)state.tables.calves.push({...calf,id:crypto.randomUUID(),ear_tag:'LIST-'+i,name:'Test '+i});
      await withPage(browser,device,async page=>{
        await login(page,app,owner);
        await navigate(page,'Kälber');
        const search=page.getByPlaceholder('Kälber suchen');
        const sort=page.getByLabel('Sortierung',{exact:true});
        await sort.getByRole('button',{name:'Älteste'}).click();
        assert.equal(await page.locator('.filters23').count(),0);
        await sort.getByRole('button',{name:'Jüngste'}).click();
        await search.fill('LIST-');
        assert.equal(await sort.getByRole('button').count(),2);
        await sort.getByRole('button',{name:'Älteste'}).click();
        assert.equal(await page.locator('.calf-status-tabs').count(),0)
        await verifyFits(page);
        if(device===mobile){
          await page.setViewportSize({width:900,height:460});
          await page.locator('.calf-desktop-table').waitFor();
          assert.equal(await page.locator('.calf-mobile-list').count(),0);
          await page.setViewportSize(device.viewport);
          await page.locator('.calf-mobile-list').waitFor();
          assert.equal(await page.locator('.calf-desktop-table').count(),0);
          assert.equal(await search.inputValue(),'LIST-');
        }
        const row=page.getByRole('button',{name:'LIST-125',exact:true});
        await row.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        const before=await row.evaluate(el=>el.getBoundingClientRect().top);
        await row.click();
        const profile=page.getByRole('dialog',{name:'Kalb LIST-125'});
        await profile.waitFor();
        await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        await profile.getByRole('button',{name:'Schließen',exact:true}).click();
        await profile.waitFor({state:'detached'});
        assert.ok(await row.evaluate(el=>document.activeElement===el));
        const after=await row.evaluate(el=>el.getBoundingClientRect().top);
        assert.ok(Math.abs(before-after)<4,'Scrollposition '+before+' / '+after);
        await page.keyboard.press('ArrowDown');
        assert.equal(await page.getByRole('button',{name:'LIST-126',exact:true}).evaluate(el=>document.activeElement===el),true);
        await page.getByRole('button',{name:'Zur Suche',exact:true}).click();
        assert.equal(await search.evaluate(el=>document.activeElement===el),true);
        await page.getByRole('button',{name:'Archiv und Abgänge'}).click();
        assert.equal(await search.inputValue(),'');
        await search.fill('Archiv');
        await page.getByRole('button',{name:'Aktive Kälber',exact:true}).first().click();
        assert.equal(await search.inputValue(),'LIST-');
        assert.equal(await sort.locator('[aria-pressed=true]').innerText(),'Älteste');
        assert.equal(await page.locator('.calf-status-tabs').count(),0)
        await page.getByRole('button',{name:'Filter zurücksetzen'}).click();
        assert.equal(await search.inputValue(),'');
        assert.equal(await sort.locator('[aria-pressed=true]').innerText(),'Älteste');
        await page.getByRole('button',{name:'Archiv und Abgänge'}).click();
        assert.equal(await search.inputValue(),'Archiv');
        console.log('Listenrückkehr und Filter OK',device.viewport.width);
      });
    }
  }else if(process.env.CM_SAVE_ONLY){
    for(const device of [mobile,{viewport:{width:768,height:1024}},desktop]){
      state=makeFixture();
      await withPage(browser,device,async(page,context)=>{
        await login(page,app,owner);
        await navigate(page,'Kälber');
        await dashboard(page); await page.getByRole('button',{name:'Kalb anlegen',exact:true}).first().click();
        const form=page.locator('.calf-entry-dialog');
        const ear=form.locator('input[name=ear_tag]');
        await ear.fill(' test-001 ');
        await form.evaluate(f=>f.requestSubmit());
        await form.getByText(/Ohrmarkennummer ist im Betrieb bereits vorhanden/).waitFor();
        await ear.fill('123456');
        const original=await ear.inputValue();
        const save=form.getByRole('button',{name:'Kalb speichern'});
        const writes=()=>state.requests.filter(r=>r.route==='POST /rest/v1/calves');
        await context.setOffline(true);
        await page.waitForFunction(()=>!navigator.onLine);
        await save.click();
        await form.getByText(/Offline. Deine Eingaben/).waitFor();
        assert.equal(await ear.inputValue(),original);
        assert.equal(writes().length,0);
        await context.setOffline(false);
        await page.waitForFunction(()=>navigator.onLine);
        state.failCalf22=true;
        const twice=()=>form.evaluate(f=>{f.requestSubmit();f.requestSubmit()});
        await twice();
        await form.getByText('Speichern …',{exact:true}).waitFor();
        assert(await ear.evaluate(el=>!!el.closest('[inert]')));
        await form.getByText(/Keine Bestätigung/).waitFor();
        assert.equal(await ear.inputValue(),original);
        assert.equal(writes().length,1);
        assert(await ear.isEditable());
        await twice();
        await form.waitFor({state:'detached'});
        assert.equal(writes().length,2);
        assert.equal(state.tables.calves.filter(c=>c.ear_tag===original).length,1);
        console.log('Offline, Serverfehler, Doppelversand OK',device.viewport.width);
      });
    }
  }else if(process.env.CM_COMFORT_ONLY){
    for(const device of [mobile,{viewport:{width:768,height:1024}},desktop]){
      state=makeFixture();
      await withPage(browser, device, async page=>{
        await login(page,app,owner);
        assert(!state.requests.some(r=>/farm_milk_curves|farm_growth_settings|list_farm_invitations|calf_box_moves/.test(r.route)));
        await navigate(page,'Kälber');
        await dashboard(page); await page.getByRole('button',{name:'Kalb anlegen',exact:true}).first().click();
        const form=page.locator('.calf-entry-dialog');
        const ear=form.locator('input[name=ear_tag]');
        await ear.fill('');
        await ear.evaluate(e=>e.reportValidity());
        assert.ok(await ear.evaluate(e=>e.classList.contains('check19')));
        await ear.fill('123456');
        assert.equal(await ear.evaluate(e=>e.classList.contains('check19')),false);
        const val=await ear.inputValue();
        assert.ok(val.length);
        const close=form.getByRole('button',{name:'Abbrechen'});
        await close.click();
        await page.locator('.confirm18').waitFor();
        assert.equal(await page.locator('.stay18').evaluate(x=>x===document.activeElement),true);
        assert.equal(await page.locator('.confirm18').evaluate(x=>x.scrollWidth<=x.clientWidth),true);
        await page.keyboard.press('Escape');
        await page.locator('.confirm18').waitFor({state:'detached'});
        assert.equal(await ear.inputValue(),val);
        await close.click();
        await page.locator('.stay18').click();
        assert.equal(await ear.inputValue(),val);
        await close.click();
        await page.locator('.yes18').click();
        await form.waitFor({state:'detached'});
        await navigate(page,'Kälber');
        await page.getByRole('button',{name:calf.ear_tag,exact:true}).first().click();
        await page.getByText('Geburt: 01.01.2026',{exact:true}).waitFor();
        assert(state.requests.some(r=>r.route.endsWith('/farm_milk_curves')));
        assert(!state.requests.some(r=>r.route.endsWith('/calf_box_moves')));
        assert.equal(await page.locator('.desktop-brand-version').count(),0);
        const tabs=page.locator('.calf-profile-tabs button');
        assert.equal(await tabs.count(),4);
        for(const diff of await tabs.evaluateAll(items=>items.map(el=>{
          const r=document.createRange();r.selectNodeContents(el);
          const t=r.getBoundingClientRect(),b=el.getBoundingClientRect();
          return [Math.abs(t.left+t.right-b.left-b.right)/2,Math.abs(t.top+t.bottom-b.top-b.bottom)/2]
        })))assert.ok(diff[0]<2&&diff[1]<3,JSON.stringify(diff));
        assert.equal(await page.locator('.health-choice.selected').evaluate(e=>getComputedStyle(e).opacity),'1');
        await page.getByRole("dialog").getByRole("button",{name:"Schließen",exact:true}).first().click()
        await navigate(page,'Aufgaben')
        await page.locator('.planning32 button').last().click();await page.getByRole('button',{name:'Betriebsaufgabe'}).click()
        const task=page.locator('.book24')
        await task.getByLabel('Bemerkung').fill('Kontrolle')
        await task.getByLabel('Schließen').click()
        await task.getByText('Weiter bearbeiten').click()
        assert.equal(await task.getByLabel('Bemerkung').inputValue(),'Kontrolle')
        await task.getByLabel('Schließen').click()
        await task.getByText('Verwerfen').click()
        await task.waitFor({state:'detached'})
        assert.equal(state.assignments.length,0);
        console.log('Eingabeschutz OK',device.viewport.width);
      });
    }
  }else{
  state = makeFixture();
  await withPage(browser, mobile, async (page, context) => {
    await verifyMobile(page, context, app);
  });
  assert.deepEqual(state.unexpected, []);
  console.log('Chromium (390 × 844) prüfte Anmeldung, Kälbersuche und -profil, Aufgaben, Gruppenablauf, Dashboard, Behandlung, MAT, Fütterung, PWA, Offline-Wiegeablauf und Historie nach Abgang.');

  state = makeFixture();
  await withPage(browser, desktop, async (ownerPage) => {
    await login(ownerPage, app, owner);
    await templates(ownerPage);
    await matSettings(ownerPage);
    await dashboard(ownerPage);
    await navigate(ownerPage, 'Aufgaben');
    await withPage(browser, desktop, async (employeePage) => {
      await login(employeePage, app, employee);
      await navigate(employeePage, 'Einstellungen');
      await employeePage.getByRole('heading', { name: 'Einstellungen', exact: true }).waitFor();
      assert.equal(await employeePage.getByRole('button', { name: 'Vorlage anlegen', exact: true }).isVisible(), false);
      await dashboard(employeePage);
      await assertDueCount(employeePage, 1);
      await navigate(employeePage, 'Aufgaben');
      let releaseOwner;
      state.delayOwnerCompletion = new Promise(resolve => { releaseOwner = resolve; });
      try {
        const pending = ownerPage.waitForRequest(request => request.url().endsWith('/complete_farm_tasks_322'));
        await completeCalfTask(ownerPage, 'Ältere Bestandsaufgabe', calf);
        await pending;
        await completeCalfTask(employeePage, 'Ältere Bestandsaufgabe', calf);
        await completionButton(employeePage, 'Ältere Bestandsaufgabe', calf).waitFor({ state: 'detached' });
      } finally {
        releaseOwner();
      }
      await completionButton(ownerPage, 'Ältere Bestandsaufgabe', calf).waitFor({ state: 'detached' });
      await dashboard(employeePage);
      await assertDueCount(employeePage, 0);
      assert.equal(state.completions.size, 1);
      assert.equal([...state.completions.values()][0].completed_by, employee.id);
      await navigate(employeePage, 'Aufgaben');
      await employeePage.locator('.day388').waitFor()
      assert.equal(await employeePage.locator('.task-count-tabs342').count(),0)
    });
  });
  assert.deepEqual(state.unexpected, []);
  console.log('Chromium (1366 × 900) prüfte Vorlagen, MAT-Einstellungen, Mitarbeiterrechte und konkurrierende Bestätigungen gegen den Mock einschließlich Erledigungsprotokoll.');

  state = makeFixture();
  await verifyFeedingStatus(browser, mobile, app);
  assert.deepEqual(state.unexpected, []);
  console.log('Chromium (390 × 844) prüfte die Fütterungsampel über Runden und Tageswechsel, Bestätigungen, Historie, Mitarbeiterrechte und Betriebswechsel.');
  }
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  await rm(output, { recursive: true, force: true });
}

async function serve(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (isMockApi(pathname)) return mockApi(request, response, state);
  if (pathname === '/browser-test-blank') {
    response.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><title>Browser fixture</title>');
    return;
  }
  const relativePath = pathname === base ? 'index.html' : pathname.startsWith(base) ? pathname.slice(base.length) : '';
  if (!/^(?:assets\/)?[\w-][\w.-]*$/.test(relativePath)) {
    response.writeHead(404).end();
    return;
  }
  const data = await readFile(join(output, relativePath)).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if(relativePath==='sw.js'&&state.upgrade26&&data){
    response.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'}).end(data.toString().replace(/const CACHE='[^']+';/,"const CACHE='calfmanager-shell-test26';"));
    return;
  }
  if (data === null) response.writeHead(404).end();
  else response.writeHead(200, { 'Content-Type': mimeTypes[extname(relativePath)] ?? 'application/octet-stream' }).end(data);
}

async function withPage(browser, device, action) {
  const context = await browser.newContext({ ...device, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // Die Anwendung und der Server verwenden beim Fälligkeitswechsel dieselbe lokale Zeit.
  await page.clock.setFixedTime(new Date(`${initialDate}T10:00:00Z`));
  try {
    await action(page, context);
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error((await page.locator('body').innerText().catch(() => '')).slice(-5000));
    throw error;
  } finally {
    await context.close();
  }
}

async function login(page, app, user, invalidAttempt = false) {
  await page.goto(app);
  await page.locator('input[type=email]').fill(user.email);
  const password = page.locator('input[type=password]');
  const loginButton = page.getByRole('button', { name: 'Anmelden', exact: true });
  if (invalidAttempt) {
    await password.fill('incorrect-fixture-password');
    await loginButton.click();
    await page.getByText('E-Mail-Adresse oder Passwort ist nicht korrekt.', { exact: true }).waitFor();
  }
  await password.fill(fixturePassword);
  await loginButton.click();
  await page.locator('select[aria-label="Betrieb auswählen"] option:checked')
    .filter({ hasText: farm.name }).first().waitFor({ state: 'attached' });
}

async function dashboard(page) {
  await page.getByRole('button', { name: /^(Übersicht|Dashboard)$/ }).filter({ visible: true }).first().click();
  await page.getByRole('region', { name: 'Hauptarbeitsbereiche' }).waitFor();
}

async function navigate(page, name) {
  const title=({Stallübersicht:'Stall',Einstellungen:'Betrieb'})[name]||name
  const nav=name==='Einstellungen'?page.locator('.gear388'):page.locator('nav button:visible').filter({hasText:new RegExp('^('+name+'|'+title+')(?:$|\\s)')})
  await nav.first().click()

  await page.getByRole('heading', { name:name==='Kälber'?/^Kälber\s*\d+/ : name, exact: true }).first().waitFor();
}

async function assertDueCount(page, count) {
  const badge = page.locator('.task-count-badge');
  if (count === 0) await badge.waitFor({ state: 'detached' });
  else await badge.getByText(String(count), { exact: true }).or(badge.filter({ hasText: new RegExp(`^${count}$`) })).first().waitFor();
}

async function openBoxes27(page){
 await page.locator('.entry25').first().waitFor({state:'attached'})
 for(const box of await page.locator('.box25').all())if(!await box.evaluate(el=>el.open))await box.locator('summary').click()
}
function taskSection(page, heading) {
  return page.locator('.entry25:has(.short25.'+(heading==='Heute'?'today':'overdue')+')')
}
function completionButton(page, task, target) {
  return page.locator('.entry25:not(:has(.short25.planned))').getByRole('button', { name: new RegExp(`${task}.*${target.ear_tag}.*erledigen`, 'i') });
}

async function completeCalfTask(page, task, target) {
  await completionButton(page, task, target).first().click();
}

async function verifyFits(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true,
    'Seite erzeugt keinen horizontalen Überlauf');
}

async function verifyMobile(page, context, app) {
  await page.goto(new URL('/browser-test-blank', app).href);
  await page.evaluate(() => caches.open('calfmanager-shell-v3-2-1'));
  await login(page, app, owner, true);
  await assertDueCount(page, 1);
  await verifyFits(page);
  await navigate(page, 'Kälber');
  const earTag = page.getByRole('button', { name: calf.ear_tag, exact: true });
  await earTag.waitFor();
  const search = page.getByPlaceholder('Kälber suchen');
  await search.fill('keine passende Ohrmarke');
  await earTag.waitFor({ state: 'hidden' });
  await search.fill(calf.ear_tag);
  await earTag.click();
  const profile = page.getByRole('dialog', { name: `Kalb ${calf.ear_tag}` });
  await profile.getByRole('button', { name: '🟢 Grün', exact: true }).waitFor();
  await profile.getByRole('button',{name:'Schließen',exact:true}).click()
  const form=await animalForm24(page,calf)
  await form.getByLabel('Bezeichnung').fill(recurringTemplate.name)
  await form.getByText('Serie',{exact:true}).click()
  await form.getByLabel('Pro Tag').fill('2')
  await form.getByLabel('Bemerkung').fill('Testnotiz zur Durchführung')
  await form.getByText('Speichern').click()
  await form.waitFor({state:'detached'})
  assert.equal(state.assignments.length, 1);
  assert.equal(state.assignments[0].end_date, dateOffset(initialDate, 2));
  assert.equal(state.assignments[0].notes, 'Testnotiz zur Durchführung');

  await dashboard(page);
  await assertDueCount(page, 3);

  await navigate(page, 'Aufgaben');
  await page.locator('.short25.overdue').first().waitFor()
  await openBoxes27(page)
  assert.equal(await page.getByText('Archivierte Aufgabe', { exact: true }).count(), 0);
  await taskSection(page,'Heute').first().waitFor();
  await verifyFits(page);
  await page.locator('.run30').filter({hasText:'Durchführung 2/2'}).first().waitFor()
  await completeCalfTask(page, recurringTemplate.name, calf);
  await completionButton(page, recurringTemplate.name, calf).nth(1).waitFor({ state: 'detached' });
  assert.equal(await completionButton(page, recurringTemplate.name, calf).count(), 1);
  assert.equal([...state.completions.values()][0].completed_by,owner.id)
  assert.equal(state.completions.size, 1);
  await dashboard(page);
  await assertDueCount(page, 2);

  await navigate(page, 'Aufgaben');
  await groupAssignment(page, 'Gruppenmessung', initialDate, true);
  await openBoxes27(page)
  await taskSection(page, 'Heute').getByText('Gruppenmessung', { exact: true }).first().waitFor();
  await taskSection(page, 'Heute').getByRole('button', { name: /Alle erledigen .*2/ }).click();
  await page.locator('.confirm18 .yes18').click();
  await completionButton(page, 'Gruppenmessung', secondCalf).waitFor({ state: 'detached' });
  await completionButton(page, 'Gruppenmessung', unboxedCalf).waitFor();
  assert.equal(state.completions.size, 3);
  const bulk = state.requests.filter(request => request.route.endsWith('/complete_farm_tasks_322')).at(-1).body;
  assert.equal(bulk.p_tasks.length, 2);
  await groupAssignment(page, 'Kontrolle in vier Wochen', futureDay);
  await page.locator('.day388').waitFor()
  assert.equal(await page.getByText('Kontrolle in vier Wochen',{exact:true}).count(),0)
  assert.ok(state.assignments.some(a=>a.start_date===futureDay))

  await dashboard(page);
  await navigate(page, 'Stallübersicht');

  await page.getByRole('button',{name:'Umstallen '+unboxedCalf.ear_tag,exact:true}).click()
  const moveDialog=page.getByRole('dialog',{name:'Zielbox wählen'})
  await moveDialog.getByRole('button',{name:'Box Süd',exact:true}).click()

  await page.getByText(/Boxenzuordnung gespeichert\./).waitFor();
  await dashboard(page);
  await assertDueCount(page, 3);
  await navigate(page, 'Aufgaben');
  await page.locator('.tags26').getByText(unboxedCalf.ear_tag,{exact:true}).first().waitFor()
  assert.equal(state.tables.calves.find(c=>c.id===unboxedCalf.id).box_id,boxes[1].id)

  state.today = switchingDay;
  await page.clock.setFixedTime(new Date(`${switchingDay}T10:00:00Z`));
  await page.reload();
  await assertDueCount(page, 5);
  await navigate(page, 'Aufgaben');
  await openBoxes27(page)
  const current=taskSection(page,'Heute').filter({hasText:recurringTemplate.name})
  assert.equal(await current.count(),2)
  await current.first().locator('.expand25').click()
  await current.first().getByText(/Tag 2\/3/).waitFor()
  await taskSection(page,'Überfällig').getByText('Gruppenmessung',{exact:true}).first().waitFor()
  await current.first().getByRole('button',{name:/Aufgabe beenden/}).click()
  await page.locator('.confirm18 .yes18').click();
  await completionButton(page, recurringTemplate.name, calf).first().waitFor({ state: 'detached' });
  await dashboard(page);
  await assertDueCount(page, 2);
  await navigate(page, 'Kälber');
  await page.getByRole('button', { name: calf.ear_tag, exact: true }).click();
  await profile.getByRole('button', { name: 'Historie', exact: true }).click();
  await profile.getByText(recurringTemplate.name, { exact: false }).first().waitFor();
  await profile.getByRole('button', { name: 'Schließen', exact: true }).click();
  await dashboard(page);

  await treatmentFlow(page);
  await feedingAndMat(page);
  await offlineWeight(page, context);
  await departedCalfHistory(page);
}

async function groupAssignment(page, title, start, failFirst = false) {
  await navigate(page,'Fütterung')
  await page.getByRole('button',{name:'Gruppenaufgabe Box Nord'}).click()
  const form=page.locator('.book24')
  await form.getByRole('button',{name:'Nachkontrolle'}).click()
  await form.locator('.picker34 details summary').filter({hasText:'Box Nord'}).click()
  const individual=form.getByLabel(secondCalf.ear_tag)
  assert.ok(await individual.isChecked())
  await individual.uncheck()
  assert.equal(await form.getByLabel('Alle auswählen').isChecked(),false)
  await individual.check()
  assert.equal(await form.getByLabel(archivedCalf.ear_tag).count(),0)
  await form.getByLabel('Bezeichnung').fill(title)
  await form.getByLabel('Beginn').fill(start)
  if(failFirst){
    state.failNextGroup=true
    await form.getByText('Speichern').click()
    await form.getByRole('alert').waitFor()
    assert.equal(state.assignments.filter(a=>a.name===title).length,0)
  }
  await form.getByText('Speichern').click()
  await form.waitFor({state:'detached'})
  assert.deepEqual(state.assignments.filter(a=>a.name===title).map(a=>a.calf_id).sort(),[calf.id,secondCalf.id].sort())
  if(failFirst){
    const req=state.requests.filter(x=>x.route.endsWith('/book_3824')&&x.body.p_data.name===title)
    assert.equal(req.length,2)
    assert.equal(req[0].body.p_request,req[1].body.p_request)
    const single=await animalForm24(page,unboxedCalf)
    await single.getByLabel('Bezeichnung').fill(title)
    await single.getByText('Speichern').click()
    await single.waitFor({state:'detached'})
  }
  await navigate(page,'Aufgaben')
}
async function animalForm24(page,animal,action='Nachkontrolle'){
  await navigate(page,'Fütterung')
  const add=page.getByLabel('Aktion für '+animal.ear_tag,{exact:true})
  if(!await add.isVisible())await page.locator('.boxHead24 .toggle381').filter({hasText:animal.box_id?'Box Nord':'Ohne Box'}).click()
  await add.click()
  const form=page.locator('.book24')
  await form.getByRole('button',{name:action,exact:true}).click()
  return form
}

async function treatmentFlow(page) {
  const treatment=await animalForm24(page,calf,'Behandlung')
  await treatment.getByLabel('Medikament / Impfstoff').fill(legacyTemplate.name)
  await treatment.getByLabel('Menge pro Gabe').fill('1')
  await treatment.getByLabel('Einheit').selectOption('ml')
  await treatment.getByText('Serie',{exact:true}).click()
  await treatment.getByLabel('Dauer in Tagen').fill('2')
  await treatment.getByLabel('Beginn').fill(state.today)
  await treatment.getByText('Speichern').click()
  await treatment.waitFor({state:'detached'})
  await dashboard(page);
  await assertDueCount(page, 3);
  await navigate(page, 'Aufgaben');
  await openBoxes27(page)
  await taskSection(page,'Heute').filter({hasText:legacyTemplate.name}).locator('.expand25').first().click()
  await completeCalfTask(page, legacyTemplate.name, calf);
  await page.locator('.confirm18 .yes18').click();
  await completionButton(page, legacyTemplate.name, calf).first().waitFor({ state: 'detached' });
  assert.equal(state.tables.calf_events.filter(event => event.details.includes(legacyTemplate.id) && event.task_status === 'done').length, 1);
  await dashboard(page);
  await assertDueCount(page, 2);
}

async function verifyFeedingStatus(browser, mobile, app) {
  const otherFarm = { ...farm, id: '22222222-2222-4222-8222-333333333333', name: 'Zweiter Betrieb' };
  const otherCalf = { ...calf, id: '33333333-3333-4333-8333-555555555555',
    farm_id: otherFarm.id, box_id: null, health_status: 'red' };
  const singleBox = { ...boxes[0], id: '55555555-5555-4555-8555-333333333333', kind: 'single', name: 'Iglu' };
  state.farmIdsByUser = { [owner.id]: [farm.id, otherFarm.id], [employee.id]: [farm.id] };
  state.tables.farms = [...state.tables.farms, otherFarm];
  state.tables.calves.push(otherCalf);
  state.tables.farm_boxes = [...state.tables.farm_boxes, singleBox];
  const grouped = state.tables.calves.find(row => row.id === calf.id);
  const single = state.tables.calves.find(row => row.id === secondCalf.id);
  single.box_id = singleBox.id;
  state.tables.farm_milk_curves[0].feedings_per_day = 3;
  const historicalRound = { farm_id: farm.id, calf_id: calf.id, round: 'morning', status: 'green',
    feeding_date: dateOffset(initialDate, -1), updated_at: `${dateOffset(initialDate, -1)}T06:30:00Z` };
  const documentedEvening = { ...historicalRound, calf_id: secondCalf.id, round: 'evening', feeding_date: initialDate };
  const historicalEvent = { id: '66666666-6666-4666-8666-111111111111', farm_id: farm.id,
    calf_id: calf.id, kind: 'feeding', event_date: historicalRound.feeding_date, details: 'Bestandstränke', milk_liters: 3.5 };
  state.tables.calf_feeding_rounds.push(structuredClone(historicalRound), structuredClone(documentedEvening));
  state.tables.calf_events.push(structuredClone(historicalEvent));

  async function openFeeding(page) {
    await navigate(page, 'Fütterung');
    await page.getByRole('button', { name: /^Box Nord/ }).click();
  }
  const picker = (page, animal) => page.getByLabel(`Tränkestatus ${animal.ear_tag}`);
  async function expectStatus(page, animal, status) {
    await page.locator(`select.feeding-status.${status}:not([disabled])`).and(picker(page, animal)).waitFor();
    assert.equal(await picker(page, animal).inputValue(), status);
  }
  const round = (page, name) => page.getByRole('group', { name: 'Fütterungsrunde' }).getByRole('button', { name, exact: true }).click();
  const statusWrites = () => state.requests.filter(request => request.route === 'PATCH /rest/v1/calves' && request.body.health_status);
  const healthHistory = id => state.tables.calf_events.filter(event => event.kind === 'health' && event.calf_id === id);

  await withPage(browser, mobile, async page => {
    await login(page, app, owner);
    await page.getByText('VERSION 3.8.35', { exact: true }).waitFor({state:'attached'});
    await openFeeding(page);
    await picker(page, calf).selectOption('yellow');
    await expectStatus(page, calf, 'yellow');
    await picker(page, secondCalf).selectOption('red');
    await expectStatus(page, secondCalf, 'red');
    for (const name of ['Mittag', 'Abend', 'Früh']) {
      await round(page, name);
      await expectStatus(page, calf, 'yellow');
      await expectStatus(page, secondCalf, 'red');
    }
    assert.equal(state.tables.calf_feeding_rounds.length, 4);
    assert.equal(statusWrites().length, 2);
    assert.equal(healthHistory(calf.id).length, 1);
    assert.equal(healthHistory(secondCalf.id).length, 1);
    const firstRedRound = structuredClone(state.tables.calf_feeding_rounds.find(row =>
      row.calf_id === secondCalf.id && row.round === 'morning'));
    assert.equal(firstRedRound.status, 'red');

    // A cancelled red → green change leaves current and historical data intact.
    const prompts = [];
    await picker(page, secondCalf).selectOption('green');
    prompts.push(await page.locator('#body18').innerText());
    await page.locator('.confirm18 .stay18').click();
    await expectStatus(page, secondCalf, 'red');
    assert.match(prompts[0], /Kalb auf Grün setzen/);
    assert.equal(statusWrites().length, 2);

    await dashboard(page);
    await navigate(page, 'Kälber');
        assert.equal(await page.locator('.calf-status-tabs').count(),0)
    await page.locator('.calf-desktop-table:visible, .calf-mobile-list:visible').getByRole('button', { name: calf.ear_tag, exact: true }).waitFor();
        assert.equal(await page.locator('.calf-status-tabs').count(),0)
    await page.locator('.calf-desktop-table:visible, .calf-mobile-list:visible').getByRole('button', { name: secondCalf.ear_tag, exact: true }).click();
    const profile = page.getByRole('dialog', { name: `Kalb ${secondCalf.ear_tag}` });
    await profile.getByRole('button', { name: '🔴 Rot', exact: true, pressed: true }).waitFor();
    await profile.getByRole('button', { name: 'Schließen', exact: true }).click();

    // A confirmed change still updates the calf when this round already has a snapshot.
    await dashboard(page);
    await openFeeding(page);
    await picker(page, secondCalf).selectOption('green');
    prompts.push(await page.locator('#body18').innerText());
    await page.locator('.confirm18 .yes18').click();
    prompts.push(await page.locator('#body18').innerText());
    await page.locator('.confirm18 .stay18').click();
    await expectStatus(page, secondCalf, 'green');
    assert.equal(prompts.length, 3);
    assert.match(prompts[2], /offenen Krankheitsfälle/);
    assert.deepEqual(state.tables.calf_feeding_rounds.find(row =>
      row.calf_id === secondCalf.id && row.round === 'morning'), firstRedRound);
    assert.equal(healthHistory(secondCalf.id).length, 2);

    // The visible value is stale. A concurrent change to red must win and trigger reloading.
    grouped.health_status = 'red';
    await picker(page, calf).selectOption('green');
    await page.getByText(/Ampel konnte nicht geändert werden/).waitFor();
    await expectStatus(page, calf, 'red');
    assert.equal(healthHistory(calf.id).length, 1);
    await picker(page, calf).selectOption('yellow');
    await expectStatus(page, calf, 'yellow');
    await round(page, 'Abend');
    await picker(page, secondCalf).selectOption('red');
    await expectStatus(page, secondCalf, 'red');

    await dashboard(page);
    const farmPicker = page.getByRole('combobox', { name: 'Betrieb auswählen' }).filter({ visible: true });
    await farmPicker.selectOption(otherFarm.id);
    await navigate(page, 'Fütterung');
    await page.getByRole('button', { name: /^Ohne Box/ }).click();
    await expectStatus(page, otherCalf, 'red');
    assert.equal(await picker(page, secondCalf).count(), 0);
  });

  // A new login at the next day's morning loads statuses from persisted calves.
  state.today = switchingDay;
  await withPage(browser, mobile, async page => {
    await page.clock.setFixedTime(new Date(`${switchingDay}T06:00:00Z`));
    await login(page, app, employee);
    assert.equal(await page.locator(`option[value="${otherFarm.id}"]`).count(), 0);
    await openFeeding(page);
    await expectStatus(page, calf, 'yellow');
    await expectStatus(page, secondCalf, 'red');
    const writesBefore = statusWrites().length;
    await page.getByRole('button', { name: secondCalf.ear_tag, exact: true }).click();
    const profile = page.getByRole('dialog', { name: `Kalb ${secondCalf.ear_tag}` });
    await profile.getByRole('button', { name: '🟡 Gelb', exact: true }).click();
    await profile.getByRole('button', { name: '🟡 Gelb', exact: true, pressed: true }).waitFor();
    await profile.getByRole('button', { name: 'Schließen', exact: true }).click();
    await expectStatus(page, secondCalf, 'yellow');
    await round(page, 'Mittag');
    await expectStatus(page, secondCalf, 'yellow');
    assert.equal(statusWrites().length, writesBefore + 1);
    assert.equal(statusWrites().at(-1).userId, employee.id);
    assert.equal(statusWrites().at(-1).query.farm_id, `eq.${farm.id}`);
    assert.equal(otherCalf.health_status, 'red');
    assert.equal(state.tables.calf_feeding_rounds.length, 4);
    assert.deepEqual(state.tables.calf_feeding_rounds[0], historicalRound);
    assert.deepEqual(state.tables.calf_feeding_rounds[1], documentedEvening);
    assert.deepEqual(state.tables.calf_events.find(event => event.id === historicalEvent.id), historicalEvent);

    await round(page, 'Abend');
    await picker(page, calf).selectOption('red');
    await expectStatus(page, calf, 'red');
    assert.ok(state.tables.calf_feeding_rounds.some(row =>
      row.calf_id === calf.id && row.feeding_date === switchingDay && row.round === 'evening' && row.status === 'red'));
    assert.equal(state.tables.calf_events.filter(event => event.calf_id === calf.id && event.details.startsWith('[AUTO-GESUNDHEIT]')).length, 1);
    assert.equal(state.tables.calf_events.find(event =>
      event.calf_id === calf.id && event.details.startsWith('[AUTO-GESUNDHEIT]')).priority, 'urgent');

    const openCase = { id: '66666666-6666-4666-8666-222222222222', farm_id: farm.id,
      calf_id: calf.id, onset_date: switchingDay, status: 'open', diagnosis: 'Testfall' };
    state.tables.calf_health_cases.push(openCase);
    await page.getByRole('button', { name: calf.ear_tag, exact: true }).click();
    const redProfile = page.getByRole('dialog', { name: `Kalb ${calf.ear_tag}` });
    const profileReload = page.waitForResponse(response => response.url().includes('/calves') && response.request().method() === 'GET');
    await redProfile.getByRole('button', { name: '🟢 Grün', exact: true }).click();
    await page.locator('.confirm18 .yes18').click();
    await page.locator('.confirm18 .yes18').click();
    await redProfile.getByRole('button', { name: '🟢 Grün', exact: true, pressed: true }).waitFor();
    await redProfile.getByRole('button', { name: 'Schließen', exact: true }).click();
    await profileReload;
    assert.equal(openCase.status, 'recovered');
    assert.equal(openCase.resolved_on, switchingDay);
    await expectStatus(page, calf, 'green');
  });
}

async function feedingAndMat(page) {
  await navigate(page, 'Fütterung');
  const planner = page.locator('.milk-planner');
  await planner.getByRole('button', { name: 'Früh', exact: true }).waitFor();
  const box = planner.getByRole('button', { name: /^Box Nord/ });
  await box.getByText('7 l', { exact: true }).waitFor();
  await box.click();
  await planner.getByRole('button', { name: calf.ear_tag, exact: true }).waitFor();
  await planner.getByRole('button', { name: 'Mittag', exact: true }).click();
  assert.equal(await planner.getByLabel(`Tränkestatus ${calf.ear_tag}`).isDisabled(), true);
  await planner.getByRole('button', { name: 'Früh', exact: true }).click();
  const healthTask = page.waitForResponse(response => response.url().includes('/calf_events') && response.request().method() === 'POST');
  await planner.getByLabel(`Tränkestatus ${calf.ear_tag}`).selectOption('yellow');
  await healthTask;
  assert.ok(state.tables.calf_events.some(event => event.details.startsWith('[AUTO-GESUNDHEIT]')));
  assert.equal(await page.getByText('Fütterungseintrag',{exact:true}).count(),0)
  await page.getByRole('button',{name:'Abtränken',exact:true}).waitFor()







  await page.getByRole('button', { name: /MAT-Rechner/ }).first().click();
  const mat = page.getByRole('dialog', { name: 'MAT-Rechner' });
  await mat.getByLabel('Benötigte fertige MAT-Tränke (l)', { exact: true }).fill('90');
  for (const result of ['81 l', '13,5 kg', '90 l']) await mat.getByText(result, { exact: true }).waitFor();
  await mat.getByRole('button', { name: 'Gesamtbedarf und Vollmilch', exact: true }).click();
  await mat.getByLabel('Gesamtbedarf (l)', { exact: true }).fill('150');
  await mat.getByLabel('Vorhandene Vollmilch (l)', { exact: true }).fill('60');
  for (const result of ['81 l', '13,5 kg', '90 l']) await mat.getByText(result, { exact: true }).waitFor();
  await mat.getByLabel('Vorhandene Vollmilch (l)', { exact: true }).fill('-1');
  await mat.getByText('13,5 kg', { exact: true }).waitFor({ state: 'hidden' });
  await mat.getByRole('button', { name: 'MAT-Rechner schließen', exact: true }).click();
  await planner.getByRole('button', { name: 'Früh', exact: true }).waitFor();
  await verifyFits(page);
}

async function offlineWeight(page, context) {
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const cacheNames = await page.evaluate(() => caches.keys());
  assert.ok(cacheNames.includes('calfmanager-shell-v3-8-35'));
  assert.ok(!cacheNames.includes('calfmanager-shell-v3-2-1'));
  await dashboard(page);
  await context.setOffline(true);
  await page.locator('.sync13').getByText('Offline',{exact:true}).waitFor();
  // Old clients may have queued weights; seed the exact legacy storage contract.
  const queuedId=await page.evaluate(async ({userId,farmId,calfId,eventDate})=>{
    const id=crypto.randomUUID();
    await new Promise((resolve,reject)=>{const req=indexedDB.open('calfmanager-offline-v1',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('weights','readwrite');tx.objectStore('weights').put({id,userId,farmId,calfId,eventDate,weightKg:42.5,details:'Altbestand',createdAt:Date.now()});tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};});return id;
  },{userId:owner.id,farmId:farm.id,calfId:calf.id,eventDate:state.today});
  assert.equal(state.tables.calf_events.filter(event=>event.kind==='weight').length,0);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('.sync13').getByText('Offline',{exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Gewichte',exact:true}).count(),0);
  state.lostAck=queuedId;
  await context.setOffline(false);
  await page.locator('.sync13').getByText('1 offen',{exact:true}).waitFor();
  await page.locator('.sync13').click();
  await page.getByText(/Automatischer Versuch um/).waitFor();
  await page.locator('.status13 .close12').click();
  await page.locator('.sync13').getByText('Online',{exact:true}).waitFor();
  await page.waitForFunction(()=>navigator.onLine);
  for(let i=0;i<50&&!state.tables.calf_events.some(e=>e.id===queuedId);i++) await new Promise(r=>setTimeout(r,100));
  const uploaded = state.tables.calf_events.filter(event => event.kind === 'weight');
  assert.equal(state.requests.filter(r=>r.route==='POST /rest/v1/calf_events'&&r.body.id===queuedId).length,2);
  assert.equal(uploaded.length, 1);
  assert.equal(uploaded[0].weight_kg, 42.5);
  assert.equal(uploaded[0].calf_id, calf.id);
  assert.equal(uploaded[0].id,queuedId);
}

async function departedCalfHistory(page) {
  await dashboard(page);
  await assertDueCount(page, 3);
  await navigate(page, 'Kälber');
  const calfLink = page.getByRole('button', { name: calf.ear_tag, exact: true });
  await calfLink.click();
  const profile = page.getByRole('dialog', { name: `Kalb ${calf.ear_tag}` });
  await profile.getByLabel('Status', { exact: true }).selectOption('left');
  await profile.getByRole('button', { name: 'Änderungen speichern', exact: true }).click();
  await profile.getByText('Änderungen gespeichert.', { exact: true }).waitFor();
  assert.equal(await profile.getByRole('button', { name: 'Aufgabe', exact: true }).count(), 0);
  await profile.getByRole('button', { name: 'Schließen', exact: true }).click();
  await calfLink.waitFor({ state: 'detached' });
  await page.getByRole('button', { name: /Archiv und Abgänge/ }).click();
  await page.locator(".calf-card-status").filter({hasText:"Abgegangen"}).first().waitFor();
  await calfLink.click();
  await profile.getByRole('button', { name: 'Historie', exact: true }).click();
  await profile.getByText(recurringTemplate.name, { exact: false }).first().waitFor();
  await profile.getByText(legacyTemplate.name, { exact: false }).first().waitFor();
  await profile.getByRole('button', { name: 'Schließen', exact: true }).click();
  await dashboard(page);
  await assertDueCount(page, 1);
}

async function templates(page) {
  await navigate(page, 'Einstellungen');
  assert.equal(await page.getByText('Aufgabenvorlagen',{exact:true}).count(),0)
  await page.getByText('Tränkekurven',{exact:true}).click()
}


async function matSettings(page) {
  await page.getByRole('button',{name:'Zurück',exact:true}).click();
  await page.getByRole('button',{name:'MAT-Rechner',exact:true}).click();
  const settings = page.getByRole('region', { name: 'MAT-Anmischung' });
  await settings.getByLabel('Bezugsmenge der Konzentration').selectOption('water');
  await settings.getByLabel('MAT-Konzentration (g je Liter)', { exact: true }).fill('200');
  await settings.getByRole('button', { name: 'MAT-Angaben speichern', exact: true }).click();
  await settings.getByText('MAT-Angaben gespeichert.', { exact: true }).waitFor();
  assert.equal(state.tables.farm_mat_settings[0].concentration_basis, 'water');
  await dashboard(page);
  await navigate(page, 'Fütterung');
  await page.getByRole('button', { name: 'MAT-Rechner', exact: true }).click();
  const mat = page.getByRole('dialog', { name: 'MAT-Rechner' });
  await mat.getByLabel('Benötigte fertige MAT-Tränke (l)', { exact: true }).fill('90');
  for (const result of ['81 l', '16,2 kg', '90 l']) await mat.getByText(result, { exact: true }).waitFor();
  await mat.getByRole('button', { name: 'MAT-Rechner schließen', exact: true }).click();
}
