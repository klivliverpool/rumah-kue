import {phone} from './catalog'

const byId=(id:string)=>document.getElementById(id)!
const date=byId('when') as HTMLInputElement
const notes=byId('notes') as HTMLTextAreaElement
const controls=byId('preferences') as HTMLDetailsElement
const send=byId('wa') as HTMLAnchorElement
const draft=byId('draft') as HTMLTextAreaElement
const copy=byId('copy') as HTMLButtonElement
const problem=byId('order-error')
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date())
let order:string[]=[]
let msg=''

export function prepareOrder(lines:string[]){
  order=lines
  refresh()
}
function refresh(){
  date.min=today()
  const valid=date.validity.valid
  problem.textContent=valid?'':'Pilih hari ini atau tanggal berikutnya.'
  const lines=[...order]
  const choice=(name:string)=>controls.querySelector<HTMLInputElement>('input[name="'+name+'"]:checked')?.value
  if(date.value&&valid){
    const formatted=new Intl.DateTimeFormat('id-ID',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date.value))
    lines.push('Dibutuhkan pada '+formatted+'. Apakah bisa?')
  }
  if(choice('pay'))lines.push('Pilihan pembayaran — '+choice('pay'))
  if(choice('send'))lines.push('Permintaan — '+choice('send'))
  if(notes.value.trim())lines.push('Catatan — '+notes.value.trim())
  lines.push('Mohon konfirmasi ketersediaan, ukuran, dan perkiraan waktu siapnya. Terima kasih!')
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
  date.value=notes.value=''
  controls.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach(input=>input.checked=false)
  refresh()
}
send.onclick=e=>{
  refresh()
  if(!date.validity.valid){
    e.preventDefault()
    controls.open=true
    date.focus()
  }
}
copy.onclick=async()=>{
  refresh()
  if(copy.disabled)return
  try{await navigator.clipboard.writeText(msg);copy.textContent='Rincian tersalin'}
  catch{draft.hidden=false;draft.select();copy.textContent='Salin teks di bawah ini'}
}
