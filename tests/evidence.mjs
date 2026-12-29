// Capture real production screenshots without modifying published docs or the release commit.
import {chromium} from 'playwright'
import {preview} from 'vite'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const out='private/audit'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',isMobile:width<500,hasTouch:width<500})
    const shot=async(name,selector)=>{
      const area=page.locator(selector)
      await area.scrollIntoViewIfNeeded()
      await page.waitForLoadState('networkidle')
      await area.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90,animations:'disabled'})
    }
    await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?kue=kastengel')
    await page.waitForSelector('#turntable.live canvas')
    await page.evaluate(()=>document.fonts.ready)
    assert.equal(await page.locator('.choice').count(),10)
    await shot('beranda','#beranda')
    await page.click('#open')
    await page.waitForSelector('#viewer.reading #stage canvas')
    await shot('isi','#viewer')
    await page.click('#switch')
    await page.click('#next-photo')
    await page.locator('#real').evaluate(img=>img.decode())
    await shot('foto','#viewer')
    await page.keyboard.press('Escape')
    await page.click('#catalog-toggle')
    await page.locator('#products img').evaluateAll(images=>Promise.all(images.map(img=>{
      img.loading='eager'
      return img.decode()
    })))
    await shot('katalog','#pilihan')
    await page.locator('#paket').scrollIntoViewIfNeeded()
    await page.waitForSelector('#mix-stage canvas')
    await shot('paket','#paket')
    await page.click('#mix-add')
    assert.equal(await page.innerText('#total'),'Rp140.000')
    await shot('pesanan','#basket')
    await page.keyboard.press('Escape')
    await page.click('#bake-choice [data-id="chococips"]')
    await page.click('#steps button:last-child')
    await page.waitForSelector('#steps button:last-child[aria-current=true]')
    await page.waitForSelector('#bake-stage canvas')
    await shot('dapur','.kitchen')
    await page.close()
  }
  console.log('14 screenshots in '+out)
}finally{
  await browser.close()
  await server.close()
}
