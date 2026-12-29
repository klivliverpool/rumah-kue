import products from '../src/products.json' with {type:'json'}

// Best effort per warm instance. The sheet lock handles concurrent duplicates.
const hits=new Map()
function tooMany(ip){
  const now=Date.now()
  const slot=hits.get(ip)
  if(slot&&slot.until>now)return ++slot.count>12
  if(hits.size>=2000)hits.clear()
  hits.set(ip,{count:1,until:now+60000})
  return false
}
function clean(raw){
  if(!raw||!/^RK-\d{8}-[0-9A-Z]{7}$/.test(raw.reference)||typeof raw.reference!=='string')return
  for(const [field,max] of Object.entries({name:60,contact:22,notes:240,date:10,payment:10,delivery:48})){
    if(typeof raw[field]!=='string'||raw[field].length>max||/[\u0000-\u0008\u000b-\u001f]/.test(raw[field]))return
  }
  const {reference,name,contact,notes,date,payment,delivery,items}=raw
  if(contact&&!/^(?:08|(?:\+?62)8)\d{7,12}$/.test(contact.replace(/[ ()-]/g,'')))return
  if(!['','Tunai','Transfer'].includes(payment)||!['','Diantar di sekitar desa','Apakah bisa saya ambil sendiri?'].includes(delivery))return
  if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||
    new Date(date).toISOString().slice(0,10)!==date||date<new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date())))return
  if(!Array.isArray(items)||!items.length||items.length>products.length)return
  const quantities={}
  const details=[]
  let jars=0,subtotal=0
  for(const item of items){
    const product=products.find(p=>p.id===item?.id)
    if(!product||quantities[product.id]||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99)return
    const {id,name,ml,price}=product
    quantities[id]=item.quantity
    subtotal+=price*item.quantity
    jars+=item.quantity
    details.push(name+' ('+ml+' ml) x '+item.quantity)
  }
  return {reference,name,contact,notes,date,payment,delivery,quantities,details:details.join('\n'),jars,subtotal}
}

export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  const fail=code=>res.status(code).json({ok:false})
  if(req.method!=='POST'){res.setHeader('Allow','POST');return fail(405)}
  if(req.headers.origin!=='https://'+req.headers.host)return fail(403)
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return fail(415)
  if(Number(req.headers['content-length'])>8192)return fail(413)
  try{
    const {url,token}=JSON.parse(process.env.RK_SHEETS||'{}')
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)||!/^[a-f0-9]{64}$/.test(token))return fail(503)
    let order
    try{order=clean(req.body)}catch{return fail(400)}
    if(!order)return fail(400)
    if(tooMany(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown'))return fail(429)
    const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token,order}),signal:AbortSignal.timeout(18000)})
    if(!response.ok)return fail(502)
    const receipt=await response.json()
    if(receipt.ok!==true||receipt.reference!==order.reference)return fail(502)
    return res.status(200).json({ok:true,reference:order.reference})
  }catch{return fail(502)}
}
