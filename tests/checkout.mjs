import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const errors=[]
  const page=await browser.newPage({viewport:{width:360,height:740},reducedMotion:'reduce',hasTouch:true,isMobile:true})
  page.setDefaultTimeout(6500)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(origin+'/#paket')
  await page.waitForSelector('#mix-stage canvas')
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
  const audit=async()=>{
    const issues=await page.evaluate(async()=>(await axe.run()).violations.map(x=>[x.id,x.nodes.map(n=>[n.target,n.failureSummary])]))
    assert.deepEqual(issues,[])
  }
  const get=selector=>page.locator(selector)
  const tap=selector=>get(selector).first().tap()
  const preset=value=>tap('[data-limit="'+value+'"]')
  const text=selector=>get(selector).innerText()
  const msg=async()=>new URL(await get('#wa').getAttribute('href')).searchParams.get('text')
  assert.equal(await text('#mix-price'),'Rp140.000')
  assert.equal(await text('#balance'),'Sisa Rp10.000')
  assert.deepEqual(await get('#mix-list li>span').allTextContents(),['Nastar','Putri Salju'])
  await audit()
  for(const index of [1,0]){
    await get('#mix-list li>button').nth(index).tap()
    const sources=await get('.substitutes:not([hidden]) button img').evaluateAll(async images=>{
      await Promise.all(images.map(img=>img.decode()))
      return images.map(img=>img.currentSrc)
    })
    assert.equal(new Set(sources).size,6)
    assert(sources.every(src=>src.includes('mini-')))
  }
  await tap('.substitutes:not([hidden]) button')
  assert(!(await text('#mix-list')).includes('Nastar'))
  await preset(100000)
  assert.equal(await text('#jar-count'),'2')
  assert(await get('#mix-next').isHidden())
  assert.equal(await text('#mix-price'),'Rp95.000')
  await preset(200000)
  assert.equal(await text('#jar-count'),'3')
  await tap('#mix-minus');await tap('#mix-plus')
  assert.equal(await text('#jar-count'),'3')
  await preset('custom')
  for(const val of ['','abc','-100000','40.000','12,90']){
    await get('#limit').fill(val)
    assert(await get('#mix-add').isHidden())
  }
  for(const [val,count] of [['45.000',1],['125000',2],['475000',7],['490000',8],['900000',8]]){
    await get('#limit').fill(val)
    assert.equal(await text('#jar-count'),String(count))
    const parts=await get('#mix-list li>b').allTextContents()
    const parse=v=>Number(v.replace(/\D/g,''))
    const sum=parts.reduce((a,b)=>a+parse(b),0)
    assert(sum<=parse(val))
    assert.equal(parse(await text('#mix-price')),sum)
  }
  console.log('Presets, custom budget, substitutions and totals OK')
  await preset(150000)
  await tap('#mix-add')
  assert.equal(await text('#total'),'Rp140.000')
  await tap('#preferences summary')
  await get('#when').fill('2020-01-01')
  assert.equal(await get('#wa').getAttribute('href'),null)
  assert(await get('#copy').isDisabled())
  await get('#when').fill('2031-05-15')
  await tap('[name=pay][value=Transfer]')
  await tap('[name=send]:last-of-type[value^="Apakah"]')
  await get('#notes').fill('Pagi & siang? <cek> #42')
  const draft=await msg()
  for(const piece of ['15 Mei 2031','Transfer','ambil sendiri','Pagi & siang? <cek> #42','140.000'])assert(draft.includes(piece),draft)
  await tap('#nastar-1')
  assert.match(await msg(),/215.000/)
  assert.match(await msg(),/Transfer/)
  await audit()
  await tap('#clear-extra')
  assert(!(await msg()).includes('Transfer'))
  assert(!(await msg()).includes('siang?'))
  await page.keyboard.press('Escape')
  console.log('Requested date, payment, pickup, escaping, quantity and axe OK')
  await page.goto(origin+'/?kue=thumbprint')
  await page.waitForSelector('#turntable.live')
  for(const [width,height] of [[320,568],[360,740],[390,844],[768,1024],[920,690],[1024,768],[1440,900]]){
    await page.setViewportSize({width,height})
    await tap('#show')
    await page.waitForSelector('#viewer.reading')
    const rect=await get('#add').boundingBox()
    assert(rect.y>=0&&rect.y+rect.height<=height+1,'button clipped at '+width)
    assert(await get('#viewer').evaluate(d=>d.scrollWidth<=d.clientWidth))
    await page.keyboard.press('Escape')
    await page.waitForSelector('#turntable canvas')
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  console.log('Detail purchase button visible at seven screen sizes OK')
  assert.deepEqual(errors,[])
  const fallback=await browser.newPage({reducedMotion:'reduce'})
  await fallback.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(kind,...a){return kind.startsWith('webgl')?null:original.call(this,kind,...a)}
  })
  await fallback.goto(origin+'/#paket')
  await fallback.waitForSelector('#mix-stage img')
  await fallback.click('#mix-add')
  assert.equal(await fallback.innerText('#total'),'Rp140.000')
  console.log('Fallback package order without WebGL OK')
}finally{
  await browser.close()
  await server.close()
}
