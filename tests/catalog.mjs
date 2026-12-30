import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
import {MeshStandardMaterial} from 'three'
import sharp from 'sharp'
import {products,phone,size,rupiah,jarScale,image} from '../src/catalog.ts'

// Resolve the same extensionless TypeScript imports as Vite.
registerHooks({resolve(spec,context,next){
  return next(spec.startsWith('./')&&!spec.endsWith('.ts')&&context.parentURL?.endsWith('.ts')?spec+'.ts':spec,context)
}})
const {biscuit,cashewShape}=await import('../src/biscuit.ts')
const {fillJar}=await import('../src/stack.ts')
const {toppings,crossSection}=await import('../src/crumbs.ts')
assert.equal(new Set(products.map(p=>p.id)).size,10)
assert.equal(products.reduce((n,p)=>n+p.price,0),625000)
const id=name=>products.find(p=>p.id===name)
assert.equal(id('kastengel').price,85000)
assert.equal(id('chococips').price,50000)
assert.equal(id('chococips').name,'Chocochips Cookies')
const html=readFileSync('index.html','utf8')
assert(html.includes('“Lihat foto”')&&!html.includes('“Foto dapur”'))
assert(html.split('<footer>')[1].split('</footer>')[0].includes('https://wa.me/'+phone))
for(const [tag] of html.matchAll(/<img\b[^>]*>/g))assert.match(tag,/\balt="/)
assert.equal(id('mente').name,'Kue Kacang Topping Mente')
for(const compact of [true,false]){
  const halves=[-1,1].map(sign=>cashewShape(sign,compact))
  const seam=halves.map((g,j)=>{
    const {position:p,normal:n}=g.attributes
    const {start,count}=g.drawRange
    const ids=[...new Set(g.index.array.slice(start,start+count))]
    assert(ids.every(i=>p.getX(i)*(j?1:-1)>=-1e-6))
    const mid=ids.filter(i=>Math.abs(p.getX(i))<1e-6)
    assert(mid.length>=10)
    const z=mid.map(i=>p.getZ(i))
    assert(Math.max(...z)-Math.min(...z)>.42)
    assert(mid.some(i=>p.getY(i)>.44&&n.getY(i)>.9))
    return mid.sort((a,b)=>a-b).map(i=>[p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)])
  })
  assert.deepEqual(...seam)
}
assert.equal(toppings(id('mente'),1,726).getObjectByName('cashew-cut').visible,false)
const share=await sharp('public/img/berbagi.jpg').metadata()
assert.deepEqual([share.width,share.height,share.format],[1200,630,'jpeg'])
assert.match(html,/property="og:description" content="[^"]*foto asli[^"]*3D/)
assert(html.includes('Pre-order sesuai stok dan jadwal dapur.'))
for(const prefix of ['asli-','cover-','thumb-','mini-','remah-','']){
  assert.equal(image(prefix+'chococips'),'/img/'+prefix+'chocochips.webp')
}
const readme=readFileSync('README.md','utf8')
for(const p of products){
  assert(readme.includes('?kue='+p.id+') | '+size(p)+' | '+rupiah(p.price)+' | [Foto dapur](public'+image('asli-'+p.id)+')'),p.id+' in README')
  assert.equal(p.ml,['kacang','lidah'].includes(p.id)?500:750)
  assert.equal(Math.round(jarScale(p)**3*750),p.ml)
  const full=await sharp('public'+image(p.id)).metadata()
  assert(full.hasAlpha&&full.width===full.height&&full.width>=390,p.name+' kitchen cutout')
  const geometry=biscuit(p)
  const changed=biscuit(p)
  changed.attributes.position.setX(0,100)
  changed.dispose()
  assert.notEqual(biscuit(p).attributes.position.getX(0),100)
  for(const mesh of [crossSection(geometry,p),toppings(p,-1,726),toppings(p,1,726),fillJar(p,new MeshStandardMaterial())]){
    mesh.traverse(obj=>{
      if(obj.isMesh)assert(obj.geometry.attributes.position.array.every(Number.isFinite))
      if(obj.isInstancedMesh)assert(obj.instanceMatrix.array.every(Number.isFinite))
    })
  }
  for(const prefix of ['cover-','thumb-','mini-','','asli-']){
    const data=await sharp('public'+image(prefix+p.id)).raw().toBuffer()
    assert(data.length>0)
  }
}
// Volume is applied once by the UI. The visible jar must match the Nastar frame.
for(const prefix of ['cover-','thumb-']){
  const bounds=async p=>(await sharp('public'+image(prefix+p.id)).trim().toBuffer({resolveWithObject:true})).info
  const ref=await bounds(id('nastar'))
  for(const p of products){
    const b=await bounds(p)
    for(const key of ['width','height','trimOffsetTop','trimOffsetLeft'])
      assert(Math.abs(b[key]-ref[key])<=4,prefix+p.id+' '+key)
  }
}
for(const sign of [-1,1]){
  const half=toppings(id('kacang'),sign,726).children.at(-1)
  half.geometry.computeBoundingBox()
  const {min,max}=half.geometry.boundingBox
  assert((max.x-min.x)*half.scale.x>.48)
  assert(Math.abs(sign===1?min.x:max.x)<.001,'slice meets the cut plane')
}
// An older cover had closely spaced stripes. The middle of the satin lid
// should have a smooth luminance gradient even after thumbnail compression.
for(const name of ['kastengel','chocochips','mente','choconut','kacang']){
  for(const [prefix,width] of [['cover',620],['thumb',300]]){
    const row=await sharp('public/img/'+prefix+'-'+name+'.webp')
      .greyscale().extract({left:Math.round(width*.34),top:Math.round(width*.27),width:Math.round(width*.32),height:1}).raw().toBuffer()
    const delta=row.subarray(1).reduce((sum,pixel,i)=>sum+Math.abs(pixel-row[i]),0)/(row.length-1)
    assert(delta<2.5,prefix+' '+name+' lid variation '+delta)
  }
}
for(const small of [false,true]){
  const shape=name=>biscuit(id(name),small).attributes.position
  const mente=shape('mente')
  const edge=Math.max(...Array.from({length:mente.count},(_,i)=>Math.abs(mente.getX(i))<.18?mente.getZ(i):0))
  assert(edge>.38&&edge<.62,'shallow inner curve under cashew')
  const dark=shape('choconut')
  assert.deepEqual(dark.array,shape('thumbprint').array)
  assert(dark.getY(0)<.3&&dark.getY(0)>0)
  assert(Math.max(...Array.from({length:dark.count},(_,i)=>dark.getY(i)))>.39)
}
for(const extra of ['asli-kastengel-toples','loyang-nastar','remah-kastengel','remah-chocochips']){
  await sharp('public/img/'+extra+'.webp').raw().toBuffer()
}
const controls={}
globalThis.document={getElementById:key=>controls[key]??={
  value:'',validity:{valid:true},querySelector(){return null},setAttribute(){},addEventListener(){},removeAttribute(k){delete this[k]}
}}
const {prepareOrder}=await import('../src/order.ts')
const order=['Halo Bu, saya ingin memesan kue berikut.','',...products.map(p=>'• '+p.name+' ('+size(p)+') × 1 = '+rupiah(p.price)),'','Subtotal Rp625.000 di luar ongkir.']
controls.customer.value='Uji'
prepareOrder(order)
const link=new URL(controls.wa.href)
assert.equal(link.pathname,'/'+phone)
const text=link.searchParams.get('text')
assert(text.includes('Nama pemesan — Uji'))
assert.match(text,/Kode pesanan — RK-\d{8}-[A-Z0-9]{7}/)
assert.equal(text,controls.draft.value)
controls.wa.onclick({})
assert.equal(controls.wa.href,link.href)
controls.notes.value='Ambil pagi & siang? #42'
controls.when.value='2031-05-15'
prepareOrder(order)
const detail=new URL(controls.wa.href).searchParams.get('text')
assert(detail.includes(controls.notes.value)&&detail.includes('15 Mei 2031'))
controls.customer.value=''
prepareOrder(order)
assert.notEqual(controls.wa.href,link.href)
controls.when.validity.valid=false
prepareOrder(order)
assert(!controls.wa.href)
if(process.argv.includes('--sample'))console.log(text)
else console.log('PASS 10 products, 54 decoded assets, 3D meshes, Nutella centres and WhatsApp draft')
