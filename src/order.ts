import {phone} from './catalog'

const byId=(id:string)=>document.getElementById(id)!
const date=byId('when') as HTMLInputElement
const customer=byId('customer') as HTMLInputElement
const notes=byId('notes') as HTMLTextAreaElement
const controls=byId('preferences') as HTMLDetailsElement
const send=byId('wa') as HTMLAnchorElement
const draft=byId('draft') as HTMLTextAreaElement
const copy=byId('copy') as HTMLButtonElement
const problem=byId('order-error')
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date())
declare const __RK_RECAP__:boolean
const enabled=typeof __RK_RECAP__!=='undefined'&&__RK_RECAP__
const contact=byId('contact') as HTMLInputElement
const result=byId('recap-result')
const status=byId('recap-status')
const retry=byId('recap-retry') as HTMLButtonElement
byId('recap-info').hidden=byId('contact-field').hidden=!enabled
type Item={id:string;quantity:number}
let items:Item[]=[]
let order:string[]=[]
let payload=''
let pending=''
let saved=''
let msg=''
let reference=''
let previous=''

export function prepareOrder(lines:string[],selection:Item[]=[]){
  items=selection
  order=lines
  refresh()
}
function refresh(){
  date.min=today()
  const number=enabled?contact.value.trim():''
  const contactValid=!number||/^(?:08|(?:\+?62)8)\d{7,12}$/.test(number.replace(/[ ()-]/g,''))
  const valid=date.validity.valid&&contactValid
  problem.textContent=!contactValid?'Periksa nomor WhatsApp. Gunakan awalan 08 atau +628.':valid?'':'Pilih hari ini atau tanggal berikutnya.'
  const lines=[...order]
  const name=customer.value.trim()
  if(name)lines.push('Nama pemesan — '+name)
  if(number)lines.push('Nomor WhatsApp — '+number)
  const choice=(name:string)=>controls.querySelector<HTMLInputElement>('input[name="'+name+'"]:checked')?.value
  if(date.value&&valid){
    const formatted=new Intl.DateTimeFormat('id-ID',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date.value))
    lines.push('Dibutuhkan pada '+formatted+'. Apakah bisa?')
  }
  if(choice('pay'))lines.push('Pilihan pembayaran — '+choice('pay'))
  if(choice('send'))lines.push('Permintaan — '+choice('send'))
  if(notes.value.trim())lines.push('Catatan — '+notes.value.trim())
  lines.push('Mohon konfirmasi ketersediaan, ukuran, dan perkiraan waktu siapnya. Terima kasih!')
  // Keep the same reference for copy and WhatsApp while the draft is unchanged.
  const content=lines.join('\n')
  if(previous!==content){
    result.hidden=true
    previous=content
    const suffix=crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7,'0')
    reference='RK-'+today().replaceAll('-','')+'-'+suffix
  }
  payload=valid&&enabled&&items.length?JSON.stringify({
    reference,items,name,contact:number,date:date.value,payment:choice('pay')||'',
    delivery:choice('send')||'',notes:notes.value.trim()
  }):''
  lines.splice(1,0,'Kode pesanan — '+reference)
  msg=lines.join('\n')
  draft.value=msg
  draft.hidden=true
  copy.disabled=!valid
  copy.textContent='Salin rincian pesanan'
  send.setAttribute('aria-disabled',String(!valid))
  if(valid)send.href='https://wa.me/'+phone+'?text='+encodeURIComponent(msg)
  else send.removeAttribute('href')
}
controls.addEventListener('input',refresh)
controls.addEventListener('change',refresh)
byId('clear-extra').onclick=()=>{
  contact.value=date.value=notes.value=customer.value=''
  controls.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach(input=>input.checked=false)
  refresh()
}
// Keep the native link in the same user gesture so mobile browsers can open WhatsApp.
async function record(){
  if(!payload||reference===pending||reference===saved)return
  const code=reference
  pending=code
  retry.hidden=true
  result.hidden=false
  status.textContent='Menyimpan rincian…'
  try{
    const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},
      body:payload,keepalive:true,signal:AbortSignal.timeout(25000)})
    const receipt=await response.json()
    if(!response.ok||receipt.ok!==true||receipt.reference!==code)throw Error()
    if(reference!==code)return
    saved=code
    status.textContent='Tercatat dengan kode '+code+'. Kirim pesan di WhatsApp untuk konfirmasi.'
  }catch{
    if(reference!==code)return
    status.textContent='Rekap belum terverifikasi. Kamu tetap bisa mengirim pesanan lewat WhatsApp.'
    retry.hidden=false
  }finally{
    if(pending===code)pending=''
  }
}
retry.onclick=()=>void record()
send.onclick=e=>{
  refresh()
  if(problem.textContent){
    e.preventDefault()
    controls.open=true
    if(date.validity.valid)contact.focus()
    else date.focus()
    return
  }
  void record()
}
copy.onclick=async()=>{
  refresh()
  if(copy.disabled)return
  try{await navigator.clipboard.writeText(msg);copy.textContent='Rincian tersalin'}
  catch{draft.hidden=false;draft.select();copy.textContent='Salin teks di bawah ini'}
}
