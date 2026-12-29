import {preview} from 'vite'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'

// Use the Lighthouse panel bundled with Playwright Chromium. No external audit service.
const output='private/audit'
await mkdir(output,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
try{
  for(const device of ['Mobile','Desktop']){
    const b=await chromium.launch({channel:'chromium',headless:true,args:['--auto-open-devtools-for-tabs','--enable-unsafe-swiftshader','--lang=en-US']})
    try{
      const page=await b.newPage()
      await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/')
      await page.waitForTimeout(2600)
      const c=await b.newBrowserCDPSession()
      const targets=(await c.send('Target.getTargets')).targetInfos
      const dev=targets.find(t=>t.url.startsWith('devtools://'))
      const {sessionId}=await c.send('Target.attachToTarget',{targetId:dev.targetId,flatten:false})
      let uid=0
      function run(expression){
        return new Promise((resolve,reject)=>{
          const id=++uid
          const handler=e=>{
            if(e.sessionId!==sessionId)return
            const msg=JSON.parse(e.message)
            if(msg.id!==id)return
            c.off('Target.receivedMessageFromTarget',handler)
            if(msg.error||msg.result.exceptionDetails)reject(new Error(JSON.stringify(msg)))
            else resolve(msg.result.result.value)
          }
          c.on('Target.receivedMessageFromTarget',handler)
          const message=JSON.stringify({id,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}})
          c.send('Target.sendMessageToTarget',{sessionId,message}).catch(reject)
        })
      }
      await run(`(async()=>{const ui=await import('./ui/legacy/legacy.js');await ui.ViewManager.ViewManager.instance().showView('lighthouse')})()`)
      await page.waitForTimeout(1500)
      await run(`window.every=(el=document)=>[...el.querySelectorAll('*')].flatMap(n=>n.shadowRoot?[n,...every(n.shadowRoot)]:[n]);
        every().find(e=>e.tagName==='LABEL'&&e.textContent.trim()==='${device}').click();`)
      await page.waitForTimeout(350)
      await run(`every().find(e=>e.tagName==='DEVTOOLS-BUTTON'&&e.textContent.trim()==='Analyze page load').click()`)
      let report
      for(let i=0;i<36;i++){
        await page.waitForTimeout(2500)
        const result=await run(`(()=>{
          const elements=every()
          const values=sel=>elements.filter(el=>el.matches(sel)).map(el=>(el.innerText||el.textContent).trim())
          return {labels:values('.lh-gauge__label'),scores:values('.lh-gauge__percentage'),metrics:values('.lh-metric__title'),values:values('.lh-metric__value'),findings:values('.lh-audit--fail .lh-audit__title'),environment:values('.lh-env__item')}
        })()`)
        if(result.scores.length<4||result.values.length<5)continue
        report={device,browser:b.version(),at:new Date().toISOString(),source:'Lighthouse via Chromium DevTools, local production preview',
          categories:Object.fromEntries(result.labels.map((name,k)=>[name,result.scores[k]])),
          metrics:Object.fromEntries(result.metrics.map((name,k)=>[name,result.values[k]])),
          environment:result.environment,findings:result.findings}
        break
      }
      if(!report)throw Error('Lighthouse did not finish in 90 seconds')
      console.log(report)
      await writeFile(output+'/lighthouse-'+device.toLowerCase()+'.json',JSON.stringify(report,null,2)+'\n')
    }finally{await b.close()}
  }
}finally{await server.close()}
