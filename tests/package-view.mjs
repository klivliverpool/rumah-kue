import {preview} from 'vite'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
const base='http://127.0.0.1:'+server.httpServer.address().port+'/'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  for(const mobile of [true,false]){
    const page=await browser.newPage({
      viewport:mobile?{width:390,height:844}:{width:1440,height:900},
      hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?'no-preference':'reduce'
    })
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(9000)
    const get=s=>page.locator(s)
    const tap=s=>mobile?get(s).tap():get(s).click()
    await page.goto(base+'#paket')
    const first='.mix-jar[data-id=nastar]',second='.mix-jar[data-id=salju]'
    await page.waitForSelector(second)
    await page.waitForTimeout(960)
    const original=await get('#mix-stage canvas').elementHandle()
    const initial=await get(first).getAttribute('data-angle')
    const old=await get(second).getAttribute('data-angle')
    const r=await get(second).boundingBox()
    const x=r.x+r.width/2,y=r.y+r.height/2
    if(mobile){
      const session=await page.context().newCDPSession(page)
      const drag=(type,dx)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y,id:0}]})
      await drag('touchStart',0)
      for(const dx of [8,16,24,32,40])await drag('touchMove',dx)
      await drag('touchEnd',0)
    }else{
      await page.mouse.move(x,y)
      await page.mouse.down()
      await page.mouse.move(x+40,y,{steps:8})
      await page.mouse.up()
    }
    await page.waitForTimeout(420)
    assert(!await get('#viewer').isVisible())
    assert.equal(await get(first).getAttribute('data-angle'),initial)
    assert.notEqual(await get(second).getAttribute('data-angle'),old)
    await tap(second)
    await page.waitForSelector('#viewer.reading')
    assert(await original.evaluate(canvas=>canvas===document.querySelector('#stage canvas')))
    assert.equal(await get('#view-title').innerText(),'Putri Salju')
    assert.match(await get('#description').innerText(),/Bulan sabit/i)
    await get('#stage').focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
    await page.waitForSelector('#stage canvas[data-view="split"]')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#viewer',{state:'hidden'})
    assert(await original.evaluate(canvas=>canvas===document.querySelector('#mix-stage canvas')))
    assert.equal(await get('#mix-price').innerText(),'Rp140.000')
    assert.equal(await get('#name').innerText(),'Nastar')
    assert(page.url().endsWith('#paket'))
    assert(await get(second).evaluate(el=>el.getBoundingClientRect().bottom>0&&el.getBoundingClientRect().top<innerHeight))
    await tap('[data-limit=custom]')
    await get('#limit').fill('625000')
    await get('#limit').blur()
    await page.waitForSelector('.mix-jar[data-id=thumbprint]')
    await page.waitForTimeout(1100)
    assert.equal(await get('.mix-jar').count(),10)
    assert(await get('.mix-jar').evaluateAll(nodes=>nodes.every(el=>{
      const r=el.getBoundingClientRect()
      return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el
    })))
    await tap('.mix-jar[data-id=thumbprint]')
    await page.waitForSelector('#viewer.reading')
    assert.equal(await get('#view-title').innerText(),'Thumbprint Nutella')
    await tap('#switch')
    await get('#real').evaluate(img=>img.decode())
    assert((await get('#real').getAttribute('src')).includes('asli-thumbprint'))
    await tap('#add')
    await page.waitForSelector('#basket[open]')
    const message=new URL(await get('#wa').getAttribute('href')).searchParams.get('text')
    assert(message.includes('Thumbprint Nutella (750 ml) × 1 = Rp65.000'))
    assert.equal(await get('#total').innerText(),'Rp65.000')
    assert.deepEqual(errors,[])
    await page.close()
    console.log(mobile?'Mobile':'Desktop','package rotation, correct detail, split, return, ten tap targets, photo and cart OK')
  }
}finally{await browser.close();await server.close()}
