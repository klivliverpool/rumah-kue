import {products,image} from './catalog'
import type {Oven} from './oven'

const stories:Record<string,[string,string][]>={
  nastar:[
    ['Adonan dipipihkan','Di telapak tangan, satu bulatan kecil berubah jadi wadah untuk selai.'],
    ['Nanas di tengah','Selai nanas diletakkan di tengah. Tepi adonan menutup rapat hingga isian tak terlihat.'],
    ['Warna mulai muncul','Olesan di permukaan nastar berubah keemasan selama dipanggang.'],
    ['Siap ditata','Setelah dingin, nastar disusun pelan-pelan agar permukaannya tetap mulus.']],
  salju:[
    ['Membentuk adonan','Adonan berwarna krem diratakan sebelum dicetak.'],
    ['Lengkung bulan sabit','Setiap potongan diberi bentuk melengkung dengan kedua ujung meruncing.'],
    ['Dari oven','Kue dipanggang sampai bentuknya kokoh dan tepinya sedikit berwarna.'],
    ['Hujan gula','Gula halus menyelimuti bagian luar kue yang sudah matang.']],
  palm:[
    ['Adonan keju','Keju menyatu dalam adonan yang lembut.'],
    ['Dibulatkan','Adonan digulirkan menjadi bulatan dengan ukuran serupa.'],
    ['Berselimut gula palem','Butiran gula menempel di seluruh permukaan sebelum masuk oven.'],
    ['Panggang hingga harum','Panas membuat lapisan gula berubah kecokelatan dan beraroma karamel.']],
  mente:[
    ['Adonan kacang','Kacang halus dicampurkan ke adonan lalu diratakan.'],
    ['Dicetak satu per satu','Keping adonan ditata di loyang dengan sedikit jarak.'],
    ['Sentuhan mente','Sepotong mente menempel pada bagian atas setiap kue.'],
    ['Satu kali panggang','Kue dan mente dipanggang bersama hingga aromanya keluar.']],
  kacang:[
    ['Kacang sangrai','Kacang yang sudah disangrai dan dihaluskan menyatu dalam adonan.'],
    ['Sabit kecil','Adonan dipipihkan lalu dicetak menyerupai bulan sabit.'],
    ['Olesan terakhir','Permukaan diberi olesan dan dihiasi satu irisan kacang.'],
    ['Kuning keemasan','Warna olesan menguat ketika kue matang di oven.']],
  lidah:[
    ['Adonan ringan','Adonan yang lembut masuk ke kantong semprot.'],
    ['Garis di loyang','Adonan keluar dari ujung kantong dalam bentuk garis memanjang.'],
    ['Melebar saat dipanggang','Panas meratakan adonan menjadi keping tipis dengan pinggir keemasan.'],
    ['Renyah setelah dingin','Keping yang tipis didinginkan sebelum disusun berdiri dalam toples.']],
  choconut:[
    ['Adonan cokelat','Adonan cokelat dibagi menjadi bulatan kecil.'],
    ['Kacang cincang','Bulatan bergulir di atas kacang sehingga potongannya menempel.'],
    ['Cekungan kecil','Bagian tengah ditekan dan bentuknya mengeras saat dipanggang.'],
    ['Titik cokelat','Nutella mengisi cekungan di antara potongan kacang.']],
  kastengel:[
    ['Adonan keju','Keju parut dicampur ke dalam adonan.'],
    ['Potongan memanjang','Adonan diratakan lalu dipotong menjadi batang kecil.'],
    ['Taburan keju','Setelah dioles, permukaannya ditaburi keju parut.'],
    ['Ujung keemasan','Taburan keju menjadi renyah dan kecokelatan di oven.']],
  chococips:[
    ['Adonan kukis','Adonan lembut disiapkan untuk butiran cokelat.'],
    ['Butiran cokelat','Cokelat tersebar di antara remah adonan.'],
    ['Keping kecil','Setiap bagian dipipihkan dan diberi jarak di loyang.'],
    ['Tepi renyah','Keping kukis dipanggang sampai tepinya berwarna keemasan.']],
  thumbprint:[
    ['Bulatan kecil','Adonan dibulatkan hingga permukaannya rata.'],
    ['Jejak ibu jari','Tekanan di tengah membentuk lekuk khas thumbprint.'],
    ['Menjaga bentuk','Kue dipanggang sampai tepian berwarna keemasan.'],
    ['Tengah yang lembut','Nutella mengisi ruang kecil di tengah kue.']]
}
const section=document.querySelector<HTMLElement>('#dapur')!
const stage=document.querySelector<HTMLElement>('#bake-stage')!
const picker=document.querySelector<HTMLElement>('#bake-choice')!
const steps=document.querySelector<HTMLElement>('#steps')!
const stops=[.153,.327,.603,.938]
const progress=document.querySelector<HTMLElement>('.progress span')!
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
let active=-1,visible=false,request=0,oven:Oven|undefined,frame=0
let selected=products[0]
const options=products.map((p,i)=>{
  const button=document.createElement('button')
  button.type='button'
  button.dataset.id=p.id
  button.innerHTML='<span><img aria-hidden="true" decoding="async" width="96" height="96" data-src="'+image('mini-'+p.id)+'" alt="" draggable="false"></span>'+p.name
  button.onclick=()=>{
    const top=section.getBoundingClientRect().top
    if(p!==selected)chooseBake(p.id)
    section.scrollIntoView({behavior:reduce.matches||top<0?'instant':'smooth'})
  }
  button.onkeydown=e=>{
    const direction:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}
    if(!(e.key in direction))return
    e.preventDefault()
    options[(i+direction[e.key]+products.length)%products.length].focus({preventScroll:true})
  }
  picker.append(button)
  return button
})
const stepProduct=document.getElementById('step-product')!
const copy=document.querySelector<HTMLElement>('.baking-copy')!
const bounce='cubic-bezier(.22,1.24,.32,1)'
function render(t:number,paint=true){
  const part=Math.min(3,Math.floor(t*4))
  if(part!==active){
    active=part
    const [title,text]=stories[selected.id][part]
    stepProduct.textContent=selected.name
    document.getElementById('step-title')!.textContent=title
    document.getElementById('step-desc')!.textContent=text
    Array.from(steps.children).forEach((el,i)=>{
      el.setAttribute('aria-current',String(i===part))
      el.classList.toggle('done',i<part)
    })
    if(visible&&!reduce.matches){
      copy.getAnimations().forEach(a=>a.cancel())
      copy.animate([{translate:'0 14px',opacity:.1},{translate:'0 0',opacity:1}],{duration:520,easing:bounce})
    }
  }
  // Keep the line between the active and next step, even after a direct jump.
  const fill=part===3?1:(part+Math.max(0,(t-stops[part])/(.25*(part+1)-stops[part])))/3
  progress.style.transform='scaleX('+fill+')'
  if(paint&&stage.getAttribute('aria-busy')!=='true')oven?.draw(reduce.matches?stops[part]:t)
}
function sync(){
  frame=0
  const r=section.getBoundingClientRect()
  render(Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-innerHeight))))
}
function schedule(){if(visible&&!frame)frame=requestAnimationFrame(sync)}
// Keep the thumbnail at icon size until a full cutout has decoded.
let useStill=false
async function showStill(id:number,product:typeof selected){
  const sample=new Image()
  sample.alt='Ilustrasi '+product.name+' setelah dipanggang'
  sample.decoding='async'
  sample.src=image(product.id)
  try{
    await sample.decode()
  }catch{
    sample.className='compact'
    sample.src=image('mini-'+product.id)
  }
  if(id!==request||!visible)return
  stage.replaceChildren(sample)
  stage.setAttribute('aria-busy','false')
}
function load(){
  const id=++request
  const product=selected
  if(!visible)return
  stage.querySelector('img')?.remove()
  stage.style.setProperty('--sample','url('+image('mini-'+product.id)+')')
  stage.setAttribute('aria-busy','true')
  if(useStill){void showStill(id,product);return}
  // Let the selected indicator paint before constructing the next mesh.
  const painted=oven?new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))):Promise.resolve()
  void Promise.all([import('./oven'),painted]).then(([{createOven}])=>{
    if(id!==request||!visible)return
    oven=oven?oven.change(product):createOven(stage,product)
    stage.setAttribute('aria-busy','false')
    const canvas=stage.querySelector('canvas')
    canvas?.getAnimations().forEach(a=>a.cancel())
    if(!reduce.matches)canvas?.animate([
      {transform:'translateY(7px) scale(.97) rotate(-1.5deg)'},
      {transform:'none'}
    ],{duration:380,easing:bounce})
    sync()
  }).catch(()=>{
    if(id!==request||!visible)return
    oven?.dispose()
    oven=undefined
    useStill=true
    void showStill(id,product)
  })
}
export function chooseBake(id:string){
  selected=products.find(p=>p.id===id)!
  options.forEach((button,i)=>button.setAttribute('aria-pressed',String(products[i]===selected)))
  section.style.setProperty('--dough',selected.tint)
  active=-1
  steps.replaceChildren()
  stories[id].forEach(([label],i)=>{
    const el=document.createElement('button')
    el.textContent='0'+(i+1)
    el.setAttribute('aria-label','Tahap 0'+(i+1)+', '+label)
    el.onclick=()=>window.scrollBy({top:section.getBoundingClientRect().top+(section.offsetHeight-innerHeight)*stops[i],behavior:reduce.matches?'instant':'smooth'})
    steps.append(el)
  })
  // Avoid painting the previous pastry at the new product's first step.
  render(0,false)
  if(visible)load()
}
const linked=new URLSearchParams(location.search).get('kue')
chooseBake(products.find(p=>p.id===linked)?.id??products[0].id)
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible){
    for(const img of picker.querySelectorAll<HTMLImageElement>('img[data-src]')){
      img.src=img.dataset.src!
      delete img.dataset.src
    }
    load()
  }
  else{request++;oven?.dispose();oven=undefined;useStill=false;stage.setAttribute('aria-busy','false')}
},{rootMargin:'190px'}).observe(section)
window.addEventListener('scroll',schedule,{passive:true})
window.addEventListener('resize',schedule)
