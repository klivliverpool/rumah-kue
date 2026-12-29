import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import vm from 'node:vm'
import handler from '../api/orders.js'
import installer from '../integrations/setup.cjs'

registerHooks({resolve(s,c,next){return next(s.startsWith('./')&&!s.endsWith('.json')&&!s.endsWith('.ts')&&c.parentURL?.endsWith('.ts')?s+'.ts':s,c)}})
const token='a'.repeat(64)
const url='https://script.google.com/macros/s/TEST/exec'
const host='rumah-kue-two.vercel.app'
const config=JSON.stringify({token,url})
process.env.RK_SHEETS=config

// Execute the actual Apps Script with an in-memory sheet, including the lock and lookup.
let locked=false
const rows=[]
const sheet={
  getLastRow:()=>rows.length+1,getMaxRows:()=>1000,
  getRange:(r,c,n,w)=>({
    getValues:()=>[vm.runInContext('COLUMNS',context)],
    createTextFinder(code){
      assert(locked)
      return {matchEntireCell:()=>({findNext:()=>rows.find(row=>row[0]===code)})}
    },
    setValues([row]){assert(locked);assert.equal(r,rows.length+2);assert.equal(row.length,w);rows.push(row)}
  })
}
const context=vm.createContext({
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush(){}},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>k==='TOKEN'?token:'TEST'})},
  LockService:{getScriptLock:()=>({waitLock(){assert(!locked);locked=true},releaseLock(){locked=false}})},
  Utilities:{formatDate:()=> '2026-12-29 12:00:00'},
  ContentService:{MimeType:{JSON:'json'},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})}
})
vm.runInContext(installer.render(token),context)
const google=body=>context.doPost({postData:{contents:body}})
assert.equal(google(JSON.stringify({token:'incorrect',check:true})).ok,false)
assert.equal(google(JSON.stringify({token,check:true})).ready,true)
assert.equal(rows.length,0)
async function call(body,options={}){
  let status
  const data=await handler({method:'POST',body,headers:{host,origin:'https://'+host,'content-type':'application/json'},...options},
    {setHeader(){},status(n){status=n;return this},json:v=>v})
  assert(!JSON.stringify(data).includes(token))
  return {ok:status===200,status,json:async()=>data}
}

globalThis.__RK_RECAP__=true
let requests=0,lost=true,last
globalThis.fetch=async(target,opts)=>{
  if(target===url){
    const data=google(opts.body)
    if(lost){lost=false;throw Error('Response lost after save')}
    return {ok:true,json:async()=>data}
  }
  assert.equal(target,'/api/orders')
  assert(opts.keepalive)
  assert(!opts.body.includes(token))
  requests++
  last=JSON.parse(opts.body)
  return call(last)
}
const controls={}
globalThis.document={getElementById:key=>controls[key]??={
  value:'',validity:{valid:true},querySelector(){return null},setAttribute(){},addEventListener(){},removeAttribute(k){delete this[k]},focus(){}
}}
const {prepareOrder}=await import('../src/order.ts')
const lines=['Halo Bu','','Subtotal Rp185.000 di luar ongkir.']
const items=[{id:'kacang',quantity:2},{id:'kastengel',quantity:1}]
controls.customer.value='Uji'
controls.contact.value='081234567890'
controls.notes.value='=1+1'
prepareOrder(lines,items)
assert.equal(requests,0)
const tick=()=>new Promise(r=>setImmediate(r))
controls.wa.onclick({})
controls.wa.onclick({})
await tick()
assert.equal(requests,1)
assert.equal(controls['recap-retry'].hidden,false)
assert.equal(rows.length,1)
const wa=new URL(controls.wa.href).searchParams.get('text')
assert(wa.includes(last.reference)&&wa.includes(last.contact))
const record=rows[0]
assert.equal(record[0],last.reference)
assert.equal(record[2],'Menunggu konfirmasi')
assert.equal(record[3],"'Uji")
assert.equal(record[4],"'081234567890")
assert.equal(record[5],3)
assert.equal(record[6],185000)
assert.equal(record[10],"'=1+1")
assert.equal(record[16],2)
assert.equal(record[20],1)
controls['recap-retry'].onclick()
await tick()
assert.equal(rows.length,1)
assert(controls['recap-status'].textContent.includes(last.reference))
controls.wa.onclick({})
assert.equal(requests,2)
controls.contact.value='abc'
prepareOrder(lines,items)
assert(!controls.wa.href)
controls.contact.value=''
controls.customer.value=''
prepareOrder(['Halo Bu','','Subtotal Rp50.000 di luar ongkir.'],[{id:'chococips',quantity:1}])
controls.wa.onclick({})
await tick()
assert.equal(rows.length,2)
assert.notEqual(rows[1][0],record[0])
assert.equal(rows[1][6],50000)
assert.equal(rows[1][21],1)
assert.equal((await call(last,{method:'GET'})).status,405)
assert.equal((await call(last,{headers:{origin:'https://invalid.example',host}})).status,403)
for(const bad of [[],[items[0],items[0]],[{id:'a',quantity:1}],[{id:'nastar',quantity:0}],[{id:'nastar',quantity:100}]]){
  assert.equal((await call({...last,items:bad})).status,400)
}
assert.equal((await call({...last,reference:'RK-20261229-AAAAAAA',subtotal:1})).status,200)
assert.equal(rows[2][6],50000)
assert(!locked)
delete process.env.RK_SHEETS
assert.equal((await call(last)).status,503)
assert.equal(rows.length,3)
console.log('PASS simulated checkout, order API and Apps Script, lost receipt, retries, duplicates, statuses, totals and validation')
