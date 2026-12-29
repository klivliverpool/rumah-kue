// Run from the project folder in Windows PowerShell. Never write the secret to disk or argv.
const fs=require('node:fs')
const {randomBytes}=require('node:crypto')
const {execFileSync}=require('node:child_process')
const {createInterface}=require('node:readline/promises')
const path=require('node:path')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8').replace(/^\uFEFF/,'')
const menu=JSON.parse(read('src/products.json')).map(({id,name})=>({id,name}))
const render=token=>read('integrations/RumahKue.gs').replace('__PRODUCTS__',JSON.stringify(menu)).replace('__TOKEN__',token)
function vercel(command,input){
  return execFileSync('cmd.exe',['/d','/c','vercel.cmd '+command],{input,encoding:'utf8',stdio:['pipe','pipe','inherit']}).trim()
}
async function main(){
  const project=JSON.parse(read('private/vercel-project.json'))
  console.log('Memeriksa akun dan tujuan deployment Vercel...')
  if(!/^prj_[A-Za-z0-9]+$/.test(project.id)||vercel('whoami')!==project.who)throw Error('Periksa login Vercel.')
  const target=JSON.parse(vercel('api /v9/projects/rumah-kue --raw'))
  if(target.id!==project.id)throw Error('Proyek Vercel berbeda.')
  const io=createInterface({input:process.stdin,output:process.stdout})
  try{
    console.log('Buat Google Sheets baru di https://sheets.new dengan akun pengelola. Biarkan akses file Dibatasi.')
    console.log('Beri nama Rekap Rumah Kue. Buka Extensions > Apps Script.')
    await io.question('Tekan Enter untuk menyalin kode privat ke clipboard. ')
    const token=randomBytes(32).toString('hex')
    execFileSync('clip.exe',{input:Buffer.from('\uFEFF'+render(token),'utf16le')})
    console.log('Di editor Code.gs pilih semua, tempel, simpan. Jangan bagikan kode ini.')
    console.log('Pilih fungsi setup > Run. Izinkan akses. Cek tab Pesanan dan Ringkasan.')
    console.log('Deploy > New deployment > Web app. Execute as Me, Who has access Anyone.')
    console.log('Salin URL Web app berakhiran /exec. Hanya endpoint yang dapat diakses publik.')
    while(true){
      const url=(await io.question('URL Web app (atau ketik batal): ')).trim()
      if(url==='batal')return
      if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)){
        console.log('Periksa URL deployment dari script.google.com.'); continue
      }
      let ready=false
      try{
        const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({token,check:true}),signal:AbortSignal.timeout(25000)})
        const data=await r.json()
        ready=r.ok&&data.ok===true&&data.ready===true
      }catch{}
      if(!ready){console.log('Koneksi gagal. Periksa setup, versi deployment, akses Anyone dan URL.');continue}
      console.log('Google Sheets tersambung. Menyimpan konfigurasi di Vercel Production.')
      vercel('env add RK_SHEETS --environment production --project '+project.id+' --sensitive --force --yes',JSON.stringify({url,token}))
      console.log('Konfigurasi tersimpan. Jalankan .\\PUBLIKASI.cmd agar berlaku di website.')
      return
    }
  }finally{io.close()}
}
module.exports={render}
if(require.main===module)main().catch(err=>{
  // Do not print command inputs or responses which can contain the private configuration.
  console.error('Aktivasi terhenti.',err.code==='EPERM'?'Windows menolak proses '+(err.path||'CLI')+'.':
    err.code==='ENOENT'?'Periksa folder proyek dan profil Vercel lokal.':'Periksa koneksi, login Vercel dan tujuan proyek.')
  process.exitCode=1
})
