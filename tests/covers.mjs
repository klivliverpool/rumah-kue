// Render the closed model itself for the catalog and the non-WebGL fallback.
import {chromium} from 'playwright'
import sharp from 'sharp'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await b.newPage({reducedMotion:'reduce'})
  await page.goto('http://127.0.0.1:5173/?kue=nastar')
  const ids=await page.evaluate(async()=>(await import('/src/catalog.ts')).products.map(p=>p.id))
  // These jars use the supersampled renderer in render-cookies.mjs.
  for(const id of ids.filter(id=>!['kastengel','chococips','mente','choconut','kacang'].includes(id))){
    const url=await page.evaluate(async id=>{
      const {createStudio}=await import('/src/studio.ts')
      const {products}=await import('/src/catalog.ts')
      const wrap=document.createElement('div')
      wrap.id='turntable'
      wrap.style.cssText='position:fixed;left:0;top:0;width:784px;height:904px'
      document.body.append(wrap)
      let studio
      const data=await new Promise((resolve,reject)=>{
        // Render a standard frame. CSS scales each thumbnail once by actual volume.
        studio=createStudio(wrap,{...products.find(p=>p.id===id),ml:750},true,()=>{},reject,()=>{},()=>resolve(wrap.querySelector('canvas').toDataURL()))
      })
      studio.dispose()
      wrap.remove()
      return data
    },id)
    const data=Buffer.from(url.split(',')[1],'base64')
    for(const [prefix,width] of [['cover',620],['thumb',300]]){
      const result=await sharp(data).resize(width).webp({quality:85}).toFile('public/img/'+prefix+'-'+id+'.webp')
      console.log(prefix,id,result.size)
    }
  }
}finally{await b.close()}
