import assert from 'node:assert/strict'
import {image} from '../src/catalog.ts'
import {chromium} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  page.setDefaultTimeout(8000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const base='http://127.0.0.1:'+server.httpServer.address().port
  await page.goto(base+'/?kue=kastengel')
  await page.waitForSelector('#turntable.live')
  assert.equal(await page.locator('#jar').evaluate(img=>getComputedStyle(img).opacity),'1')
  const carousel=page.locator('#scene')
  for(const [deltaX,delay] of [[65,0],[37,70],[21,50],[7,115],[10,125],[5,95]]){
    await page.waitForTimeout(delay)
    await carousel.dispatchEvent('wheel',{deltaX,deltaY:0})
  }
  await page.waitForSelector('#turntable.live')
  assert.equal(await page.innerText('h1'),'Chocochips Cookies')
  assert.equal(await page.locator('#jar').getAttribute('src'),'/img/cover-chocochips.webp')
  assert.equal(await page.locator('#jar').evaluate(img=>getComputedStyle(img).opacity),'1')
  await page.waitForTimeout(500)
  assert.equal(await page.locator('.outgoing,.neighbor,.wash').count(),0)
  await page.goto(base+'/?kue=mente')
  await page.waitForSelector('#turntable.live')
  const drag=async(from,to,name)=>{
    await page.mouse.move(from,430)
    await page.mouse.down()
    await page.mouse.move(to,430,{steps:14})
    await page.waitForSelector('.neighbor')
    await page.waitForTimeout(310)
    // Compare the first compositor keyframe with the last painted position.
    const before=await page.evaluate(()=>['#show','.neighbor'].map(s=>Array.from(new DOMMatrix(getComputedStyle(document.querySelector(s)).transform).toFloat64Array())))
    await page.mouse.up()
    const after=await page.evaluate(()=>['.outgoing','#show'].map(s=>{
      const a=document.querySelector(s).getAnimations().find(a=>a.effect.getKeyframes()[0].transform)
      return Array.from(new DOMMatrix(a.effect.getKeyframes()[0].transform).toFloat64Array())
    }))
    for(let i=0;i<2;i++){
      const a=before[i],b=after[i]
      assert(a.every((value,k)=>Math.abs(value-b[k])<.01),JSON.stringify({before,after}))
    }
    await page.waitForTimeout(820)
    await page.waitForSelector('#turntable.live')
    assert.equal(await page.locator('.outgoing,.neighbor,.wash').count(),0)
    assert.equal(await page.innerText('h1'),name)
    assert.equal(await page.locator('#turntable canvas').count(),1)
  }
  await drag(1190,770,'Kue Kacang')
  await drag(180,540,'Kue Kacang Topping Mente')
  await page.mouse.move(1150,430)
  await page.mouse.down()
  await page.mouse.move(1120,430,{steps:5})
  await page.waitForTimeout(210)
  await page.mouse.up()
  await page.waitForTimeout(560)
  assert.equal(await page.innerText('h1'),'Kue Kacang Topping Mente')
  assert.equal(await page.locator('.outgoing,.neighbor,.wash').count(),0)
  await page.click('#order')
  assert.equal(await page.innerText('#total'),'Rp65.000')
  const wa=new URL(await page.locator('#wa').getAttribute('href'))
  assert(wa.searchParams.get('text').includes('Kue Kacang Topping Mente (750 ml) × 1 = Rp65.000'))
  await page.keyboard.press('Escape')
  await page.waitForSelector('#basket',{state:'hidden'})
  await page.setViewportSize({width:390,height:844})
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?kue=nastar')
  await page.waitForSelector('#turntable.live')
  for(const dir of [1,-1,1,1,-1]){
    const x=dir===1?25:365
    await page.mouse.move(x,355)
    await page.mouse.down()
    await page.mouse.move(x+dir*195,355,{steps:7})
    await page.waitForSelector('img.neighbor')
    const expected=await page.locator('.neighbor').getAttribute('src')
    await page.mouse.up()
    assert.equal(await page.locator('#jar').getAttribute('src'),expected)
    assert.equal(expected,image('cover-'+new URL(page.url()).searchParams.get('kue')))
    const clear=await page.evaluate(()=>{
      const el=document.querySelector('.outgoing')
      const animation=el.getAnimations()[0]
      animation.pause()
      animation.currentTime=animation.effect.getTiming().duration-1
      const r=el.getBoundingClientRect()
      return r.right<0||r.left>innerWidth
    })
    assert(clear,'Jar clipped before leaving screen')
    await page.evaluate(()=>document.querySelector('.outgoing').getAnimations()[0].play())
    await page.waitForTimeout(800)
  }
  assert.deepEqual(errors,[])
  console.log('Mouse drag both ways, release continuity, rebound and Kue Kacang Topping Mente order OK')
}finally{
  await browser.close()
  await server.close()
}
