import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import * as catalog from '../src/catalog.ts'
import * as motion from '../src/motion.ts'
import assert from 'node:assert/strict'
const ids={},frames=new Map(),observers=new Map()
let id=0,ts=performance.now()
class El{
  firstChild={};children=[];dataset={};className='';style={removeProperty(k){delete this[k]}, setProperty(k,v){this[k]=v}}
  isConnected=false;clientWidth=390;offsetWidth=254;offsetHeight=293;clientHeight=293
  tokens=new Set()
  classList={
    add:(...keys)=>keys.forEach(k=>this.tokens.add(k)),
    toggle:(k,on=!this.tokens.has(k))=>{if(on)this.tokens.add(k);else this.tokens.delete(k);return on},
    remove:(...keys)=>keys.forEach(k=>this.tokens.delete(k)),
    contains:k=>this.tokens.has(k)
  }
  constructor(name){if(typeof name==='string')this.id=name}
  set id(n){this._id=n}
  get id(){return this._id}
  showModal(){this.open=true}
  close(){this.open=false}
  getContext(){return {drawImage(){}}}
  decode(){return Promise.resolve()}
  getAttribute(k){return this[k]}
  removeAttribute(k){if(k.startsWith('aria-'))delete this[k];if(k==='id')this.id='';if(k==='style')this.style=new El().style}
  append(...items){for(const i of items){if(typeof i==='string')continue;i.remove();i.parentElement=this;this.children.push(i);i.isConnected=true}}
  replaceChildren(...items){for(const i of [...this.children])i.remove();this.append(...items)}
  replaceWith(n){const parent=this.parentElement;this.remove();parent.append(n)}
  remove(){if(this.parentElement){this.parentElement.children=this.parentElement.children.filter(el=>el!==this);this.parentElement=null}this.isConnected=false}
  querySelector(){return new El()}
  querySelectorAll(){return []}
  getBoundingClientRect(){return {width:270,bottom:810}}
  setAttribute(k,v){this[k]=v}
  getAnimations(){return []}
  scrollIntoView(){}
  scrollTo(){}
  focus(){}
  animate(frames){this.starts=(this.starts??0)+1;this.lastAnim=frames;return {}}
  cloneNode(){return new El()}
  addEventListener(k,fn){this[k]=fn}
  removeEventListener(){}
  setPointerCapture(){}
  contains(){return false}
}
const $=n=>n==='jar'?$('show').children.find(c=>c.id==='jar'):ids[n]??=new El(n)
$('show').append($('turntable'),new El('jar'))
$('jar').src='/img/cover-nastar.webp'
$('display-name').append(new El(),new El())
const doc={getElementById:$,createElement:()=>new El(),documentElement:new El(),querySelector:()=>new El(),querySelectorAll:()=>[],addEventListener(){}}
const session=new Map()
const context={sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)},prepareOrder(){},...catalog,...motion,document:doc,Image:El,performance,console,matchMedia:()=>({matches:false}),location:{search:'?kue=nastar',href:'https://example.org/?kue=nastar'},URL,URLSearchParams,history:{replaceState(){}},CSS:{supports:()=>true},navigator:{},window:{addEventListener(){}},innerWidth:390,innerHeight:844,setTimeout(){},IntersectionObserver:class{constructor(cb){this.cb=cb}observe(el){observers.set(el,this.cb)}disconnect(){}},ResizeObserver:class{observe(){}disconnect(){}},chooseBake(){},setupSelection(fn,inspect){context.open=inspect;context.packageAdd=fn},DOMMatrix:class{m41=0},getComputedStyle:()=>({transform:'none'}),requestAnimationFrame:cb=>{frames.set(++id,cb);return id},cancelAnimationFrame:i=>frames.delete(i)}
function source(name){return stripTypeScriptTypes(readFileSync('src/'+name+'.ts','utf8').replace(/^import .*$/gm,'').replace(/^export /gm,''))}
context.performance={now:()=>ts}
// Keep WebGL out of this DOM test. Browser tests exercise the actual renderer.
vm.runInNewContext(source('main').replace(/if\(heroVisible&&!lowData\)void warm\(\)\s*$/,'')
  +';globalThis.state=()=>current.id;globalThis.tryIntro=shouldPlayIntro',context)

assert.equal(context.tryIntro(),false,'deep link')
vm.runInNewContext('params.delete("kue")',context)
assert.equal(context.tryIntro(),true)
assert.equal(context.tryIntro(),false,'second visit in the same tab')
const scene=$('scene')
const wheel=(dx,dt)=>{ts+=dt;scene.wheel({deltaX:dx,deltaY:0,preventDefault(){}})}
const touch={pointerType:'touch',isPrimary:true,button:0,pointerId:8,clientX:45,clientY:410,timeStamp:ts,target:scene}
scene.onpointerdown(touch)
scene.onpointermove({...touch,clientX:57,clientY:376})
scene.onpointermove({...touch,clientX:243,clientY:154})
scene.onpointerup({...touch,type:'pointerup'})
assert.equal(context.state(),'nastar','vertical touch with horizontal drift')
assert(!$('viewer').open)
const choices=$('products').children.map(card=>card.children[0])
choices[8].onclick()
assert.equal(context.state(),'kastengel')
console.log('jar animations on catalogue selection:', $('show').starts)
wheel(65,1000)
assert.equal(context.state(),'chococips')
for(const [x,dt] of [[37,70],[21,50],[7,115],[10,125],[5,95]])wheel(x,dt)
console.log('one wheel gesture with inertia:',context.state())
assert.equal(context.state(),'chococips')
assert.equal($('show').starts,2)
wheel(52,850)
assert.equal(context.state(),'nastar')
wheel(-64,850)
assert.equal(context.state(),'chococips')
console.log('PASS both wrap directions')
for(const i of [5,6,4,6,7,6,9]){
  choices[i].onclick()
  const p=catalog.products[i]
  const jar=vm.runInNewContext('cover(current)',context)
  assert.equal(jar.src,catalog.image('cover-'+p.id))
  assert.equal(jar.dataset.ml,String(p.ml))
  assert.equal(Number(jar.style['--volume']),p.ml===750?1:Math.cbrt(500/750))
}
console.log('PASS Choconut stays at 750 ml after both small jars')
$('order').onclick()
assert.equal($('total').textContent,'Rp50.000')
assert.equal($('cart-feedback').textContent,'Chocochips Cookies ditambahkan.')
$('basket').close()
$('order').onclick()
assert.equal($('total').textContent,'Rp50.000','opening checkout twice must not double the quantity')
$('items').children[0].children[0].children[1].onclick()
assert.equal($('total').textContent,'Rp100.000')
$('basket').close()
$('order').onclick()
assert.equal($('total').textContent,'Rp100.000')
assert.match($('mix-existing').textContent,/Rp100\.000/)
$('catalog-toggle').onclick()
assert.equal($('catalog-toggle')['aria-expanded'],'true')
$('catalog-toggle').onclick()
assert.equal($('catalog-toggle')['aria-expanded'],'false')
console.log('PASS order quantity, repeat purchases and catalogue modes')
$('basket').close()
vm.runInNewContext('heroVisible=false',context)
const starts=$('show').starts
const cards=$('products').children
const thumbs=catalog.products.map(p=>Object.assign(new El(),{dataset:{src:catalog.image('thumb-'+p.id)}}))
$('products').querySelectorAll=()=>thumbs.filter(img=>img.dataset.src)
const approach=observers.get($('products'))
approach([{isIntersecting:false}])
assert(thumbs.every(img=>!img.src))
approach([{isIntersecting:true}])
assert(thumbs.every((img,i)=>img.src===catalog.image('thumb-'+catalog.products[i].id)))
for(const i of [7,8,9]){
  thumbs[i].onerror()
  assert.equal(thumbs[i].src,catalog.image('cover-'+catalog.products[i].id))
  assert.equal(thumbs[i].onerror,null)
}
console.log('PASS 10 deferred thumbnails and 3 cover fallbacks')
for(const [i,p] of catalog.products.entries()){
  const [choose,photo]=cards[i].children
  assert(choose.innerHTML.includes('alt="Ilustrasi toples '+p.name+' '+catalog.size(p)+'"'))
  assert.equal(photo['aria-label'],'Lihat foto '+p.name)
  vm.runInNewContext('reduce.matches=false',context)
  photo.onclick()
  vm.runInNewContext('reduce.matches=true',context)
  assert.equal($('view-title').textContent,p.name)
  assert.equal($('real').src,catalog.image('asli-'+p.id))
  assert.equal($('actual')['aria-busy'],'true')
  await Promise.resolve()
  assert.equal($('actual')['aria-busy'],'false')
  assert.equal($('actual').classList.contains('pending'),false)
  $('viewer').oncancel({preventDefault(){}})
}
assert.equal($('show').starts,starts,'direct photos should not animate the hero off-screen')
let older
$('real').decode=()=>new Promise(resolve=>{older=resolve})
cards[8].children[1].onclick()
$('real').decode=()=>Promise.reject(new Error('offline'))
$('next-photo').onclick()
await new Promise(resolve=>setImmediate(resolve))
older()
await Promise.resolve()
assert.match($('status').textContent,/belum termuat/)
assert.equal($('actual').classList.contains('pending'),true)
$('real').decode=()=>Promise.resolve()
$('actual').onclick()
await Promise.resolve()
assert.equal($('real').src,'/img/asli-kastengel-toples.webp')
assert.match($('status').textContent,/Foto 2 dari 2/)
assert.equal($('actual').classList.contains('pending'),false)
$('add').onclick()
assert.equal($('total').textContent,'Rp185.000')
console.log('PASS 10 direct photo buttons, stale decode, failed photo retry and checkout from photo')
// Exercise the real package selector, cart and WhatsApp serializer in one DOM.
// Run the same paths as the storefront without sending any customer details.
$('basket').close()
vm.runInNewContext('cart.clear();renderCart()',context)
const budgets=['100000','150000','200000','custom'].map(limit=>{
  const el=new El()
  el.dataset.limit=limit
  return el
})
doc.querySelectorAll=sel=>sel==='#budgets button'?budgets:[]
$('mix-stage').parentElement=new El()
for(const key of ['customer','notes','when'])$(key).value=''
$('when').validity={valid:true}
$('preferences').querySelector=sel=>({value:sel.includes('pay')?'Transfer':'Diantar di sekitar desa'})
context.crypto=globalThis.crypto
context.prepareOrder=vm.runInNewContext('(()=>{'+source('order')+';return prepareOrder})()',context)
const setup=vm.runInNewContext('(()=>{'+source('package-selection')+';return setupSelection})()',context)
setup(context.packageAdd,()=>{})
assert.equal($('mix-price').textContent,'Rp140.000')
$('mix-add').onclick()
assert.equal($('total').textContent,'Rp140.000')
$('basket').close()
choices[9].onclick()
$('customer').value='Uji & Keluarga'
$('when').value='2031-05-15'
$('notes').value='Pagi + siang? 50% #42 🍪'
$('order').onclick()
assert.equal($('total').textContent,'Rp190.000')
const draftURL=new URL($('wa').href)
assert.equal(draftURL.origin+draftURL.pathname,'https://wa.me/'+catalog.phone)
const message=draftURL.searchParams.get('text')
assert.equal(message,$('draft').value)
assert.equal(message.split('• ').length-1,3)
for(const expected of ['Nastar (750 ml) × 1 = Rp75.000','Putri Salju (750 ml) × 1 = Rp65.000','Chocochips Cookies (750 ml) × 1 = Rp50.000',
  'Subtotal Rp190.000','Uji & Keluarga','15 Mei 2031','Transfer','Diantar di sekitar desa',$('notes').value,'Terima kasih!'])assert(message.includes(expected),expected)
$('wa').onclick()
assert.equal($('wa').href,draftURL.href)
console.log('PASS mixed package + individual cookie, three lines, preferences, Unicode, subtotal and WhatsApp URL round-trip')
// Simulate a device without WebGL. Resolve the previous cutout after the
// selected one to prove that late responses never replace the chosen pastry.
const kitchenElements=new Map()
const find=key=>{
  if(!kitchenElements.has(key))kitchenElements.set(key,new El())
  return kitchenElements.get(key)
}
const pending=new Map()
const kitchen={
  ...context,location:{search:''},document:{querySelector:find,getElementById:find,createElement:()=>new El()},
  Image:class extends El{decode(){return new Promise(resolve=>pending.set(this.src,resolve))}},
  matchMedia:()=>({matches:true})
}
vm.runInNewContext(source('kitchen').replace("import('./oven')","Promise.reject(new Error('no WebGL'))"),kitchen)
const stage=find('#bake-stage'),buttons=find('#bake-choice').children
observers.get(find('#dapur'))([{isIntersecting:true}])
const settle=()=>new Promise(resolve=>setImmediate(resolve))
await settle()
buttons[8].onclick()
assert.equal(buttons[8]['aria-pressed'],'true')
assert.equal(buttons[0]['aria-pressed'],'false')
assert.equal(find('step-product').textContent,'Kastengel')
pending.get('/img/kastengel.webp')()
await settle()
pending.get('/img/nastar.webp')()
await settle()
assert.equal(stage.children.length,1)
assert.equal(stage.children[0].src,'/img/kastengel.webp')
assert.equal(stage['aria-busy'],'false')
console.log('PASS immediate selection and stale full-size kitchen cutouts without WebGL')
