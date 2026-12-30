import {products,rupiah,image,type Product} from './catalog'
import type {Arrangement} from './arrangement'

const total=(list:Product[])=>list.reduce((n,p)=>n+p.price,0)
const read=(id:string)=>document.getElementById(id)!
const btn=(id:string)=>read(id) as HTMLButtonElement
const cheapest=Math.min(...products.map(p=>p.price))
// Ten flavours give 1,023 possible non-empty subsets, with no repeated jars.
const combinations=Array.from({length:2**products.length-1},(_,i)=>{
  const items=products.filter((_,j)=>(i+1)&(1<<j))
  return {items,price:total(items)}
}).sort((a,b)=>Number(b.items.includes(products[0]))-Number(a.items.includes(products[0]))||b.price-a.price)

export function setupSelection(add:(list:Product[])=>boolean,inspect:(p:Product,source:HTMLElement)=>void){
  const stage=read('mix-stage'),list=read('mix-list')
  const custom=read('limit') as HTMLInputElement
  const presets=Array.from(document.querySelectorAll<HTMLButtonElement>('#budgets button'))
  const feedback=read('mix-feedback')
  let cost=150000,amount=2,items:Product[]=[],visible=false
  let art:Arrangement|undefined,offline=false
  function draw(){
    if(!visible)return
    if(art){art.set(items);return}
    read('mix-tip').textContent='Ketuk toples untuk melihat isinya'
    stage.replaceChildren(...items.map(p=>{
      const button=document.createElement('button')
      button.setAttribute('aria-label','Lihat '+p.name)
      button.dataset.id=p.id
      button.onclick=()=>inspect(p,button)
      const img=new Image()
      img.src=image('thumb-'+p.id)
      img.alt='Ilustrasi toples '+p.name+' '+p.ml+' ml'
      button.append(img)
      return button
    }))
    stage.style.setProperty('--cols',String(items.length>4?Math.ceil(items.length/2):items.length||1))
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(!visible){
      art?.dispose()
      art=undefined
      return
    }
    draw()
    if(offline)return
    import('./arrangement').then(({arrange})=>{
      if(!visible||art)return
      art=arrange(stage,()=>{
        art?.dispose();art=undefined;offline=true;draw()
      },inspect)
      read('mix-tip').textContent='Seret untuk memutar · Ketuk toples untuk membuka'
      draw()
    }).catch(()=>{offline=true;art?.dispose();art=undefined;draw()})
  },{rootMargin:'170px'}).observe(read('paket'))
  function options(n:number){
    return combinations.filter(c=>c.items.length===n&&c.price<=cost)
  }
  function show(selected:Product[]){
    items=selected
    const price=total(items)
    list.replaceChildren()
    read('mix-content').hidden=!items.length
    read('jar-count').textContent=String(items.length)
    btn('mix-minus').disabled=amount<=1
    btn('mix-plus').disabled=!options(amount+1).length
    btn('mix-next').hidden=!items.length||options(amount).length<2
    feedback.textContent=items.length?items.length+' toples, '+rupiah(price)+', sisa '+rupiah(cost-price)
        :'Harga satu toples mulai '+rupiah(cheapest)+'. Masukkan anggaran yang lebih besar.'
    feedback.classList.toggle('sr-only',!!items.length)
    stage.parentElement!.hidden=!items.length
    read('mix-price').textContent=rupiah(price)
    read('mix-occasion').textContent=items.length<2?'Satu rasa untuk teman minum teh.':
      items.length===2?'Dua rasa untuk disuguhkan di meja tamu.':
      items.some(p=>p.id==='kastengel')?'Selipkan Kastengel di antara kue manis untuk suguhan gurih.':
      'Sajikan bergantian saat keluarga besar berkunjung.'
    read('balance').textContent=cost===price?'Pas dengan anggaran':'Sisa '+rupiah(cost-price)
    items.forEach((p,index)=>{
      const row=document.createElement('li')
      const swaps=products.filter(q=>!items.includes(q)&&price-p.price+q.price<=cost)
      row.innerHTML='<img width="38" height="38" alt="" aria-hidden="true" loading="lazy"><span>'+p.name+'<small>'+p.ml+' ml</small></span><b>'+rupiah(p.price)+'</b>'
      const thumb=row.querySelector('img')!
      thumb.src=image('mini-'+p.id)
      if(swaps.length){
        const change=document.createElement('button')
        change.textContent='Ganti'
        change.setAttribute('aria-label','Ganti '+p.name)
        change.setAttribute('aria-expanded','false')
        const choices=document.createElement('div')
        choices.className='substitutes'
        choices.hidden=true
        change.onclick=()=>{
          const open=choices.hidden
          for(const button of list.querySelectorAll<HTMLButtonElement>('button[aria-expanded="true"]')){
            button.setAttribute('aria-expanded','false')
            ;(button.nextElementSibling as HTMLElement).hidden=true
          }
          change.setAttribute('aria-expanded',String(open))
          choices.hidden=!open
        }
        for(const q of swaps){
          const option=document.createElement('button')
          const picture=new Image(46,46)
          picture.alt=''
          picture.setAttribute('aria-hidden','true')
          picture.decoding='async'
          picture.src=image('mini-'+q.id)
          const text=document.createElement('span')
          text.textContent=q.name
          const cost=document.createElement('small')
          cost.textContent=rupiah(q.price)+' · '+q.ml+' ml'
          text.append(cost)
          option.append(picture,text)
          option.onclick=()=>{
            show(items.map((r,i)=>index===i?q:r))
            list.children[index].querySelector('button')?.focus({preventScroll:true})
          }
          choices.append(option)
        }
        row.append(change,choices)
      }
      list.append(row)
    })
    draw()
  }
  function setBudget(value:number){
    cost=value
    // Start at a typical jar price. The count stepper exposes every affordable size.
    const max=combinations.reduce((n,c)=>c.price<=cost?Math.max(n,c.items.length):n,0)
    amount=Math.min(max,Math.max(1,Math.round(cost/62000)))
    show(options(amount)[0]?.items??[])
  }
  function pick(preset:HTMLButtonElement){
    presets.forEach(b=>b.setAttribute('aria-pressed',String(b===preset)))
    const free=preset.dataset.limit==='custom'
    read('custom-budget').hidden=!free
    if(free){
      custom.value=cost.toLocaleString('id-ID')
      custom.focus()
      custom.select()
    }else setBudget(Number(preset.dataset.limit))
  }
  presets.forEach(b=>b.onclick=()=>pick(b))
  custom.onfocus=()=>custom.select()
  custom.oninput=()=>{
    const value=custom.value.trim().replace(/^(Rp\.?\s*)/i,'')
    const ok=/^(?:\d{1,9}|\d{1,3}(?:\.\d{3}){1,2})$/.test(value)
    setBudget(ok?Number(value.replaceAll('.','')):0)
    if(value&&!ok)feedback.textContent='Tulis dalam rupiah penuh, misalnya 125000 atau 125.000.'
  }
  custom.onblur=()=>{custom.value=cost?cost.toLocaleString('id-ID'):''}
  btn('mix-next').onclick=()=>{
    const all=options(amount)
    const at=all.findIndex(c=>c.items.every(p=>items.includes(p)))
    show(all[(at+1)%all.length].items)
  }
  function adjust(d:number){
    const result=options(amount+d)[0]
    if(!result)return
    amount+=d
    show(result.items)
  }
  btn('mix-minus').onclick=()=>adjust(-1)
  btn('mix-plus').onclick=()=>adjust(1)
  btn('mix-add').onclick=()=>{
    if(!add(items)){
      feedback.classList.remove('sr-only')
      feedback.textContent='Satu rasa sudah mencapai 99 toples. Kurangi jumlahnya di Pesanan dulu.'
    }
  }
  pick(presets[1])
  return (p:Product)=>art?.lift(p)
}
