import {heroFrustum,heroFlightScale,flightEnd,packageFlight,exitDistance,swipeDirection,trackPose,wheelGesture} from './motion'
import {chooseBake} from './kitchen'
import {setupSelection} from './package-selection'
import {prepareOrder} from './order'
import {products, image, jarScale, rupiah, size, type Product} from './catalog'
import type {Display} from './studio'

const $ = <T extends HTMLElement=HTMLElement>(id:string) => document.getElementById(id) as T
const icons:Record<string,string>={
  gesture:'<path d="M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5"/>',
  swap:'<path d="M20 9a8.5 8.5 0 0 0-15-3L3 9m0-5v5h5M4 15a8.5 8.5 0 0 0 15 3l2-3m0 5v-5h-5"/>',
  down:'<path d="M12 3v18M5 14l7 7 7-7"/>',
  bag:'<path d="M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 1 1 8 0v4"/>',
  share:'<path d="m9 10 7-4m-7 8 7 4"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/>',
  flip:'<path d="M3 10C3 2 21 2 21 10s-18 8-18 0m9-3v14m-4-4 4 4 4-4"/>',
  menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  arrow:'<path d="M5 19 19 5H7m12 0v12"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  camera:'<path d="M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2Z"/><circle cx="12" cy="13" r="4"/>',
  cube:'<path d="M12 1.6 21 7v10l-9 5.4L3 17V7ZM3 7l9 5 9-5m-9 5v10M7.5 4.3l9 5.2"/>',
  flower:Array.from({length:8},(_,i)=>'<ellipse cx="12" cy="5.5" rx="2.3" ry="4.5" transform="rotate('+i*45+' 12 12)" fill="currentColor" stroke="none"/>').join('')
}
document.querySelectorAll<HTMLElement>('[data-icon]').forEach(el=>{
  el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[el.dataset.icon!]+'</svg>'
})

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const params=new URLSearchParams(location.search)
let current = products.find(p=>p.id===params.get('kue')) ?? products[0]
let index = products.indexOf(current)
const rail=$('products'), hero=$('beranda'), scene=$('scene'), show=$('show')
const themes=[
 ['#84300d','#d46214','#ffbf40',0,1],
 ['#304c66','#6486a3','#e6eaf4',7,4],
 ['#782107','#b04c1e','#f7aa50',6,4],
 ['#2b1011','#693129','#c78859',2,3],
 ['#534112','#887023','#eab848',5,4],
 ['#8d4d0e','#c48222','#ffe193',4,1],
 ['#301214','#733427','#bb7645',3,5],
 ['#59212b','#a44442','#f6aa76',3,4],
 ['#773812','#bd641e','#ffcf60',4,6],
 ['#402218','#935335','#efb477',3,2]
] as const
const spring='cubic-bezier(.22,1.24,.32,1)'
function enter(el:Element,dist:number,angle:number,duration=650,delay=0){
  if(reduce.matches)return
  el.getAnimations().filter(a=>!(a instanceof CSSTransition)).forEach(a=>a.cancel())
  el.animate([{opacity:0,transform:'translate3d('+dist+'px,32px,0) rotate('+angle+'deg) scale(.86)'},{opacity:1,offset:.38},{opacity:1,transform:'none'}],{duration,delay,easing:spring,fill:'backwards'})
}
const thumbs=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  for(const img of rail.querySelectorAll<HTMLImageElement>('img[data-src]')){
    const url=img.dataset.src!
    img.onerror=()=>{
      img.onerror=null
      img.src=url.replace('/thumb-','/cover-')
    }
    img.src=url
    delete img.dataset.src
  }
  thumbs.disconnect()
},{rootMargin:'80px 0px'})
thumbs.observe(rail)
const choices=products.map((p,i)=>{
  const card=document.createElement('div')
  card.className='catalog-item'
  const btn=document.createElement('button')
  btn.className='choice'
  btn.setAttribute('aria-label',p.name+', '+rupiah(p.price)+', '+size(p)+'. Tampilkan di beranda')
  btn.style.setProperty('--volume',String(jarScale(p)))
  btn.style.setProperty('--a',themes[i][1])
  btn.style.setProperty('--b',themes[i][2])
  btn.innerHTML='<div><em>'+String(i+1).padStart(2,'0')+(p.id==='nastar'?' · Terlaris':'')+'</em><img decoding="async" draggable="false" width="210" height="242" alt="Ilustrasi toples '+p.name+' '+size(p)+'" data-src="'+image('thumb-'+p.id)+'"></div><span>'+p.name+'</span><small>'+rupiah(p.price)+' · '+size(p)+'</small>'
  btn.onclick=()=>{
    select(i)
    hero.scrollIntoView({behavior:'instant'})
    show.focus({preventScroll:true})
  }
  const photo=document.createElement('button')
  photo.className='catalog-photo'
  photo.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true">'+icons.camera+'</svg>Lihat foto'
  photo.setAttribute('aria-label','Lihat foto '+p.name)
  photo.setAttribute('aria-haspopup','dialog')
  photo.onfocus=photo.onpointerenter=()=>primePhoto(p)
  photo.onclick=()=>{
    select(i,false,undefined,true)
    preview(true)
  }
  card.append(btn,photo)
  rail.append(card)
  return btn
})
const dots=products.map((p,i)=>{
  const dot=document.createElement('button')
  dot.setAttribute('aria-label',p.name)
  dot.onclick=()=>select(i)
  $('dots').append(dot)
  return dot
})
const title=$('display-name')
const titleWidths=new Map<string,number[]>()
function fitTitle(){
  const narrow=innerWidth<=800
  const children=Array.from(title.children) as HTMLElement[]
  let widths=titleWidths.get(current.id)
  if(!widths){
    title.style.fontSize='100px'
    widths=children.map(c=>c.getBoundingClientRect().width)
    titleWidths.set(current.id,widths)
  }
  const available=narrow?title.clientWidth-24:(title.clientWidth-show.offsetWidth*.94)/2
  const ratio=available/(narrow?widths[0]+widths[1]:Math.max(...widths))
  title.style.fontSize=Math.min(ratio*100,innerWidth*(narrow?.208:.165),256)+'px'
}
new ResizeObserver(fitTitle).observe(scene)
// Never change the source of a visible image. A browser can keep painting
// the previous bitmap until a replacement has finished decoding.
const covers=new Map<string,HTMLImageElement>()
const firstCover=$<HTMLImageElement>('jar')
covers.set(products[0].id,firstCover)
function cover(p:Product){
  let img=covers.get(p.id)
  if(!img){
    img=new Image(490,565)
    img.draggable=false
    img.decoding='async'
    img.src=image('cover-'+p.id)
    covers.set(p.id,img)
  }
  img.dataset.ml=String(p.ml)
  img.style.setProperty('--volume',String(jarScale(p)))
  return img
}
function prepareSides(){
  for(const step of [-1,1]){
    const p=products[(index+step+products.length)%products.length]
    void cover(p).decode().catch(()=>{})
  }
}
let photoOnly=false
const lowData=(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData
if(!lowData)setTimeout(prepareSides,2200)
function offscreen(){
  // At any angle half the diagonal covers the jar. Leave room for its shadow.
  return exitDistance(scene.clientWidth,show.offsetWidth,show.offsetHeight)
}
type DragPose={x:number;span:number;alpha:number;speed:number}
function select(i:number,initial=false,drag?:DragPose,photoShortcut=false){
  const dir=i>=index?1:-1
  const inView=hero.getBoundingClientRect().bottom>innerHeight*.7
  if(!initial&&viewer.open)return
  const inc=(i+products.length)%products.length
  if(!initial&&inc===index)return
  if(!initial)queuedTurn=0
  if(!initial&&track!==-1){
    track=-1
    rotating=false
    clearDrag()
  }
  if(!initial&&!photoShortcut&&!reduce.matches&&(inView||drag)){
    // Let the departing canvas keep its exact rotation until it has left the scene.
    const live=studio&&!holdCover&&turntable.classList.contains('live')?studio:undefined
    const outgoing=live?document.createElement('div'):$('jar').cloneNode(true) as HTMLElement
    outgoing.removeAttribute('id')
    outgoing.className='outgoing'
    outgoing.setAttribute('aria-hidden','true')
    scene.append(outgoing)
    if(live){
      outgoing.append(turntable.querySelector('canvas')!)
      studio=undefined
    }
    const from=drag?trackPose(drag.x,drag.span):getComputedStyle(show).transform
    const leave=Math.max(offscreen(),Math.abs(drag?.x??0)+innerWidth*.18)
    const end='translate3d('+(-dir*leave)+'px,6vh,0) rotate('+(-10-dir*26)+'deg) scale(.84)'
    const motion=outgoing.animate([{transform:from},{transform:end}],{duration:drag?570:690,easing:'cubic-bezier(.24,.65,.27,1)',fill:'forwards'})
    motion.oncancel=motion.onfinish=()=>{
      outgoing.remove()
      if(live)setTimeout(()=>live.dispose(),60)
    }
  }
  index=inc
  current=products[index]
  const p=current, [edge,mid,light,fruit,leaf]=themes[index]
  const pieces=index===0?['Nas','tar']:p.id==='kastengel'?['Kas','tengel']:p.id==='mente'?['Kue Kacang','Topping Mente']:p.name.split(' ')
  title.classList.toggle('words',index!==0)
  title.getAnimations().forEach(a=>a.cancel())
  pieces.forEach((part,k)=>title.children[k].textContent=part)
  $('name').textContent=p.name
  $('name').classList.toggle('long-name',p.name.length>19)
  $('cost').textContent=rupiah(p.price)
  $('size').textContent=size(p)
  $('sequence').textContent=String(index+1).padStart(2,'0')+' / '+products.length
  show.setAttribute('aria-label',(photoOnly?'Lihat foto ':'Buka toples ')+p.name)
  document.documentElement.style.setProperty('--tint',p.tint)
  if(!initial&&!photoShortcut&&!reduce.matches){
    const wash=document.createElement('div')
    wash.className='wash'
    wash.style.background=getComputedStyle(hero,':before').backgroundImage
    hero.append(wash)
    wash.animate([{opacity:1-(drag?.alpha??0)} ,{opacity:0}],{duration:520,fill:'forwards'}).onfinish=()=>wash.remove()
  }
  hero.style.setProperty('--edge',edge)
  hero.style.setProperty('--mid',mid)
  hero.style.setProperty('--light',light)
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',edge)
  const jar=cover(p)
  if(jar!==$('jar')){
    $('jar').replaceWith(jar)
    jar.id='jar'
    jar.className=''
    jar.style.removeProperty('transform')
    jar.style.removeProperty('opacity')
  }
  jar.dataset.id=p.id
  jar.removeAttribute('aria-hidden')
  jar.alt='Ilustrasi toples '+p.name+' '+size(p)+' buatan Rumah Kue'
  const floats=$('garnish')
  floats.replaceChildren()
  for(const item of [fruit,leaf,null,leaf,null,4,4,fruit,4]){
    const el=new Image(156,156)
    el.alt=''
    el.setAttribute('aria-hidden','true')
    el.src=image(item===null?'mini-'+p.id:'garnish'+item)
    floats.append(el)
  }
  choices.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(index===j)))
  dots.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(index===j)))
  fitTitle()
  if(initial)return
  updateOrderButton('order',p)
  hideTip()
  // A single incoming animation owns the jar, including catalogue jumps.
  holdCover=true
  turntable.classList.add('held')
  dispose()
  const incoming=photoShortcut?undefined:transition(dir,0,drag)
  if(!lowData&&!photoShortcut)prepareSides()
  const target=ticket
  // Prepare interaction off the critical path. A completed load must never
  // replace the cover while it is moving or sitting untouched on the shelf.
  const settle=()=>{
    if(ticket!==target||viewer.open||!heroVisible||studio||loading)return
    if(track!==-1){setTimeout(settle,120);return}
    if(!lowData)void warm()
  }
  if(incoming?.finished)void incoming.finished.then(settle,()=>{})
  else setTimeout(settle,0)
  chooseBake(p.id)
  const url=new URL(location.href)
  url.searchParams.set('kue',p.id)
  if(!photoShortcut)url.hash=''
  history.replaceState(null,'',url)
}
function transition(dir:number,delay=0,drag?:DragPose){
  let incoming:Animation|undefined
  if(!reduce.matches){
    show.getAnimations().forEach(a=>a.cancel())
    const distance=drag?dir*drag.span+drag.x:dir*offscreen()
    const from=drag?trackPose(distance,drag.span):'translate3d('+distance+'px,0,0) rotate('+(-10+dir*22)+'deg) scale(.87)'
    const duration=drag?Math.round(480+235*Math.abs(distance/drag.span)-Math.min(105,drag.speed*54)):740
    const opacity=drag?Math.min(1,6*Math.abs(drag.x)/drag.span):1
    const ease=drag&&drag.speed>.65?'cubic-bezier(.18,.74,.23,1)':'cubic-bezier(.27,.68,.24,1)'
    incoming=show.animate([{transform:from,opacity},{transform:'translate3d('+(-Math.min(9,Math.abs(distance)*.04)*dir)+'px,0,0) rotate('+(-10-dir*.9)+'deg)',opacity:1,offset:.78},
      {transform:'translate3d(0,0,0) rotate(-10deg)',opacity:1}],{duration,delay,easing:ease,fill:'backwards'})
  }
  enter(title,dir*innerWidth*.2,0,680,delay+45)
  enter(document.querySelector('.buy')!,0,0,480,delay+90)
  Array.from($('garnish').children).forEach((c,i)=>enter(c,dir*(100+18*i),dir*45,680,delay+i*24))
  return incoming
}
// Native touch scrolling on mobile, mouse drag with release momentum on desktop.
let railDrag:{origin:number;scroll:number;last:number;speed:number;active:boolean}|undefined
const catalogToggle=$('catalog-toggle')
let expanded=false
catalogToggle.onclick=()=>{
  expanded=!expanded
  catalogToggle.setAttribute('aria-expanded',String(expanded))
  catalogToggle.querySelector('span')!.textContent=expanded?'Mode geser':'Lihat semua'
  rail.classList.toggle('expanded',expanded)
  document.querySelector<HTMLElement>('.catalog-tools .scroll-note')!.hidden=expanded
  rail.scrollTo({left:0,behavior:'instant'})
  if(!reduce.matches)Array.from(rail.children).forEach((el,i)=>enter(el,0,0,310,i*24))
}
rail.onpointerdown=e=>{
  if(!expanded&&e.pointerType==='mouse'&&e.button===0)
    railDrag={origin:e.clientX,scroll:rail.scrollLeft,last:e.clientX,speed:0,active:false}
}
rail.onpointermove=e=>{
  if(!railDrag||!e.buttons)return
  const delta=e.clientX-railDrag.origin
  if(Math.abs(delta)>6&&!railDrag.active){
    railDrag.active=true
    rail.setPointerCapture(e.pointerId)
    rail.style.scrollSnapType='none'
  }
  if(railDrag.active){
    railDrag.speed=e.clientX-railDrag.last
    railDrag.last=e.clientX
    rail.scrollLeft=railDrag.scroll-delta
  }
}
rail.onpointerup=rail.onpointercancel=()=>{
  if(railDrag?.active){
    const target=rail.scrollLeft-railDrag.speed*5
    rail.style.removeProperty('scroll-snap-type')
    rail.scrollTo({left:target,behavior:reduce.matches?'instant':'smooth'})
  }
  railDrag=undefined
}
// While dragging, move a pair of jars on the same track. Release uses the
// last rendered poses, even when input arrives faster than the screen refreshes.
// Keep direct links to the two offline renders stable until an explicit 3D action.
let holdCover=current.id==='kastengel'||current.id==='chococips',queuedTurn=0
if(holdCover)$('turntable').classList.add('held')
function activate3D(){
  holdCover=false
  turntable.classList.remove('held')
}
let start=0,startY=0,dx=0,track=-1,block=false,rotating=false,previousX=0
let lastMove=0,speed=0,dragFrame=0,lastPaint=0,offset=0,targetX=0,span=1
let neighbor=new Image()
const decor=$('garnish')
neighbor.className='neighbor'
neighbor.alt=''
neighbor.draggable=false
const blend=document.createElement('div')
blend.className='wash'
let blendOpacity=0
function pose(x:number){return trackPose(x,span)}
function paintDrag(now:number){
  dragFrame=0
  const dt=Math.min(58,Math.max(1,now-lastPaint))
  lastPaint=now
  offset+=(targetX-offset)*(1-Math.exp(-dt/28))
  if(Math.abs(targetX-offset)<.25)offset=targetX
  const side=offset<0?1:-1
  const n=(index+side+products.length)%products.length
  const other=products[n]
  if(neighbor.dataset.id!==other.id){
    neighbor.remove()
    neighbor=cover(other)
    neighbor.removeAttribute('id')
    neighbor.className='neighbor'
    neighbor.alt=''
    neighbor.setAttribute('aria-hidden','true')
    neighbor.dataset.id=other.id
    const [edge,mid,light]=themes[n]
    blend.style.setProperty('--edge',edge)
    blend.style.setProperty('--mid',mid)
    blend.style.setProperty('--light',light)
  }
  if(!neighbor.isConnected){scene.append(neighbor);hero.append(blend)}
  const t=Math.abs(offset/span)
  blendOpacity=t*t*(3-2*t)
  blend.style.opacity=String(blendOpacity)
  neighbor.style.transform=pose(span*side+offset)
  neighbor.style.opacity=String(Math.min(1,t*6))
  show.style.transform=pose(offset)
  title.style.transform='translate3d('+offset*.29+'px,0,0)'
  decor.style.transform='translate3d('+offset*.14+'px,0,0)'
  title.style.opacity=String(1-blendOpacity*.92)
  if(offset!==targetX)dragFrame=requestAnimationFrame(paintDrag)
}
function clearDrag(){
  cancelAnimationFrame(dragFrame)
  dragFrame=0
  if(neighbor.className==='neighbor')neighbor.remove()
  neighbor=new Image()
  blend.remove()
  show.style.removeProperty('transform')
  title.style.removeProperty('opacity')
  title.style.removeProperty('transform')
  decor.style.removeProperty('transform')
  offset=targetX=blendOpacity=0
}
function rebound(){
  if(!neighbor.isConnected){clearDrag();return}
  const timing={duration:460,easing:'cubic-bezier(.2,1.16,.35,1)'}
  const ghost=neighbor.cloneNode() as HTMLImageElement
  ghost.dataset.returning='true'
  scene.append(ghost)
  const tint=blend.cloneNode() as HTMLElement
  hero.append(tint)
  ghost.animate([{transform:neighbor.style.transform,opacity:neighbor.style.opacity},{transform:pose(offset<0?span:-span),opacity:0}],timing).onfinish=()=>ghost.remove()
  tint.animate([{opacity:blendOpacity},{opacity:0}],{duration:290}).onfinish=()=>tint.remove()
  show.animate([{transform:pose(offset)},{transform:pose(0)}],timing)
  title.animate([{transform:'translateX('+offset*.29+'px)',opacity:title.style.opacity},{transform:'none',opacity:1}],timing)
  $('garnish').animate([{transform:'translateX('+offset*.14+'px)'},{transform:'none'}],timing)
  clearDrag()
}
scene.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||track!==-1||viewer.open)return
  queuedTurn=0
  startY=e.clientY
  start=previousX=e.clientX;track=e.pointerId;dx=speed=0;block=false
  lastMove=e.timeStamp
  span=Math.min(innerWidth*.81,Math.max(show.offsetWidth*1.42,innerWidth*.52))
  rotating=!photoOnly&&show.contains(e.target as Node)&&Math.abs(e.clientX-innerWidth/2)<show.offsetWidth*.39
  if(rotating&&!studio){
    const id=current.id
    void warm().then(()=>{
      if(studio&&current.id===id&&!viewer.open&&queuedTurn){
        studio.turn(queuedTurn);queuedTurn=0
      }
    })
  }
  if(!rotating)prepareSides()
}
scene.onpointermove=e=>{
  if(e.pointerId!==track)return
  dx=e.clientX-start
  if(!block&&e.pointerType==='touch'){
    const dy=Math.abs(e.clientY-startY)
    if(dy>7&&dy>Math.abs(dx)){
      // Leave vertical scroll to the browser before taking horizontal capture.
      track=-1;rotating=false;block=true
      return
    }
  }
  if(!block&&Math.abs(dx)<=5)return // ignore touch jitter
  if(!block){
    for(const el of scene.querySelectorAll('[data-returning]'))el.remove()
    scene.setPointerCapture(track)
    block=true
    hideTip()
    if(!rotating&&!reduce.matches){
      const transform=new DOMMatrix(getComputedStyle(show).transform)
      offset=transform.m41
      for(const el of [show,title,decor])el.getAnimations().filter(a=>!(a instanceof CSSTransition)).forEach(a=>a.cancel())
      lastPaint=performance.now()-16
    }
  }
  const elapsed=Math.max(5,e.timeStamp-lastMove)
  const delta=e.clientX-previousX
  speed+=(delta/elapsed-speed)*(1-Math.exp(-elapsed/40))
  lastMove=e.timeStamp
  previousX=e.clientX
  // Lock the input to its original purpose, even while the 3D module loads.
  if(rotating){
    if(studio||loading){
      activate3D()
      if(studio)studio.turn(delta*.015)
      else queuedTurn+=delta*.015
      return
    }
    rotating=false
  }
  if(reduce.matches)return
  const raw=Math.abs(dx)
  const travel=raw<span*.8?raw:span*(1-.2*Math.exp(-5*(raw/span-.8)))
  targetX=Math.sign(dx)*travel
  if(!dragFrame)dragFrame=requestAnimationFrame(paintDrag)
}
// A touch starts with implicit capture on the button. Its lost event bubbles
// when the scene takes over, before the user has lifted their finger.
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{
  if(e.type==='lostpointercapture'&&e.target!==scene)return
  if(e.pointerId!==track)return
  track=-1
  const released=e.type==='pointerup'
  if(released&&e.pointerType==='touch'&&!block&&show.contains(e.target as Node)){
    rotating=false
    preview(false)
    return
  }
  const velocity=Math.max(-2.4,Math.min(2.4,speed*Math.exp(-Math.max(0,e.timeStamp-lastMove)/65)))
  if(rotating){
    if(released&&block&&!reduce.matches)studio?.turn(velocity*.28)
    rotating=false
    return
  }
  const dir=swipeDirection(dx,velocity,span)
  if(block&&released&&dir){
    const match=neighbor.isConnected&&offset*dir<0
    const drag=match?{x:offset,span,alpha:blendOpacity,speed:Math.abs(velocity)}:undefined
    clearDrag()
    wheelReady=performance.now()+450
    select(index+dir,false,drag)
  }else rebound()
}
scene.addEventListener('click',e=>{if(block&&e.detail){e.stopPropagation();block=false}},true)
const wheelStep=wheelGesture()
let wheelReady=0
scene.addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return
  e.preventDefault()
  const now=performance.now()
  const delta=e.deltaX*(e.deltaMode===1?16:e.deltaMode===2?innerWidth:1)
  const step=wheelStep(now,delta,track!==-1||viewer.open||now<wheelReady)
  if(!step)return
  wheelReady=now+480
  select(index+step)
},{passive:false})
show.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    if(!e.repeat)select(index+(e.key==='ArrowRight'?1:-1))
  }
}
select(index,true)
const tip=$('hint')
function shouldPlayIntro(){
  if(reduce.matches||location.hash||params.has('kue')||lowData)return false
  try{
    if(sessionStorage.getItem('rk:intro'))return false
    sessionStorage.setItem('rk:intro','1')
  }catch{/* Storage may be disabled. */}
  return true
}
const introPlayed=shouldPlayIntro()
function hideTip(){
  tip.classList.add('learned')
  try{sessionStorage.setItem('rk:gesture','1')}catch{}
}
try{if(sessionStorage.getItem('rk:gesture'))tip.classList.add('learned')}catch{}
setTimeout(()=>{if(!photoOnly)tip.querySelector('span')!.textContent='Seret toples untuk memutar'},introPlayed?6200:5200)
setTimeout(()=>tip.classList.add('learned'),introPlayed?11300:10300)
const album=document.querySelector('.album')!
const loadPhotos=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  for(const img of album.querySelectorAll<HTMLImageElement>('img[data-src]'))img.src=img.dataset.src!
  loadPhotos.disconnect()
},{rootMargin:'320px'})
loadPhotos.observe(album)
const chapter=document.querySelector('.chapters article:last-child')!
new IntersectionObserver(([entry])=>album.classList.toggle('later',entry.isIntersecting),{threshold:.36}).observe(chapter)
// Animate content only. Sticky tracks and their scroll offsets stay untouched.
const sections=document.querySelectorAll('.hero,.choose-heading,#products,.mix-intro,.mix-display,.mix-editor,.workbench,.baking,.chapters article,.faq')
sections.forEach(el=>el.classList.add('flow-in'))
if(!CSS.supports('animation-timeline: view()')&&!reduce.matches){
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('resting',!entry.isIntersecting)
  },{rootMargin:'-12px 0px'})
  sections.forEach(el=>reveal.observe(el))
}

const welcome=$('welcome')
if(introPlayed){
  welcome.hidden=false
  const finish=()=>{
    if(!welcome.hidden){
      welcome.hidden=true
      hero.getAnimations({subtree:true}).forEach(a=>{if(a.playState==='running'&&a.effect?.getTiming().delay)a.finish()})
    }
  }
  window.addEventListener('pointerdown',finish,{once:true,capture:true}) // drag can interrupt the intro
  window.addEventListener('keydown',finish,{once:true})
  window.addEventListener('scroll',finish,{once:true,passive:true})
  setTimeout(()=>{welcome.hidden=true},2650)
  const startTime=performance.now()
  import('./intro').then(m=>{if(!welcome.hidden&&performance.now()-startTime<1500)m.intro($('orbit'),products,startTime)}).catch(()=>{})
  transition(1,2110)
  enter(document.querySelector('.nav')!,0,0,500,2060)
}
function menu(open:boolean){
  $('menu').classList.toggle('shown',open)
  $('hamburger').setAttribute('aria-expanded',String(open))
}
$('hamburger').onclick=()=>menu(!$('menu').classList.contains('shown'))
document.addEventListener('click',e=>{if(!$('hamburger').contains(e.target as Node))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})

const basket=$<HTMLDialogElement>('basket')
const viewer=$<HTMLDialogElement>('viewer')
function closeBasket(after?:()=>void){
  if(!basket.open||basket.classList.contains('leaving'))return
  const finish=()=>{
    basket.close()
    basket.classList.remove('leaving')
    after?.()
  }
  if(reduce.matches){finish();return}
  basket.classList.add('leaving')
  const motion=basket.animate([{opacity:Number(getComputedStyle(basket).opacity)},{opacity:0}],
    {duration:250,easing:'cubic-bezier(.45,0,.7,.5)'})
  motion.finished.then(finish,finish)
}
basket.oncancel=e=>{e.preventDefault();closeBasket()}
basket.querySelector<HTMLButtonElement>('.close')!.onclick=()=>closeBasket()
basket.onclick=e=>{
  if(e.target!==basket)return
  const r=basket.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBasket()
}
const cart=new Map<Product,number>()
const storageKey='rumah-kue:cart:v1'
try{
  const saved=JSON.parse(localStorage.getItem(storageKey)??'{}')
  for(const p of products){
    const n=saved[p.id]
    if(Number.isInteger(n)&&n>=1&&n<=99)cart.set(p,n)
  }
}catch{/* Storage is optional, e.g. private browsing. */}
function updateOrderButton(id:string,p:Product){
  const button=$(id)
  const label=cart.has(p)?'Lihat pesanan':'Pesan sekarang'
  button.querySelector('span')!.textContent=label
  button.setAttribute('aria-label',label+' · '+p.name)
}
function updateCount(){
  updateOrderButton('order',current)
  const pairs=Array.from(cart)
  const totalPrice=pairs.reduce((sum,[p,n])=>sum+n*p.price,0)
  $('count').textContent=String(pairs.reduce((n,[,v])=>n+v,0))
  $('mix-existing').hidden=!totalPrice
  $('mix-existing').textContent=totalPrice?'Di pesananmu sudah ada kue senilai '+rupiah(totalPrice)+'. Paket ini akan ditambahkan ke pesanan itu.':''
  try{localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(pairs.map(([p,n])=>[p.id,n]))))}catch{}
}
updateCount()
function renderCart(){
  const items=$('items')
  $('cart-feedback').textContent=''
  items.replaceChildren()
  $('undo').hidden=true
  $('checkout').hidden=!cart.size
  $('more').firstChild!.textContent=cart.size?'Pilih kue lain ':'Lihat pilihan kue '
  if(!cart.size)items.textContent='Belum ada kue di pesananmu.'
  let sum=0
  const lines=['Halo Bu, saya ingin memesan kue berikut.','']
  for(const [p,n] of cart){
    const amount=rupiah(n*p.price)
    sum+=n*p.price
    lines.push('• '+p.name+' ('+size(p)+') × '+n+' = '+amount)
    const row=document.createElement('div')
    row.className='row'
    row.innerHTML='<img src="'+image('mini-'+p.id)+'" width="54" height="54" alt="" aria-hidden="true"><div><b>'+p.name+'</b><small>'+size(p)+' · '+rupiah(p.price)+'</small></div><strong>'+amount+'</strong>'
    const group=document.createElement('div')
    group.className='quantity'
    for(const diff of [-1,1,0]){
      const btn=document.createElement('button')
      btn.id=p.id+'-'+diff
      btn.textContent=diff===0?'Hapus':diff===1?'+':'−'
      btn.setAttribute('aria-label',(diff===0?'Hapus ':diff===1?'Tambah ':'Kurangi ')+p.name)
      btn.disabled=diff===-1&&n===1||diff===1&&n===99
      btn.onclick=()=>{
        if(diff===0)cart.delete(p)
        else cart.set(p,n+diff)
        renderCart()
        if(diff===0){
          $('undo').hidden=false
          $('undo').textContent='Urungkan hapus '+p.name
          $('undo').onclick=()=>{cart.set(p,n);renderCart();$(p.id+'-0').focus()}
        }
        const target=$<HTMLButtonElement>(btn.id)
        if(target&&!target.disabled)target.focus({preventScroll:true})
        else if(diff)$(p.id+'-'+(-diff)).focus({preventScroll:true})
        else $('more').focus()
      }
      group.append(btn)
      if(diff===-1)group.append(String(n))
    }
    row.append(group)
    items.append(row)
  }
  lines.push('','Subtotal '+rupiah(sum)+' di luar ongkir.')
  $('total').textContent=rupiah(sum)
  prepareOrder(lines)
  updateCount()
}
let packageView:{item:Product;source:HTMLElement}|undefined
function viewed(){return packageView?.item??current}
function showCart(add:boolean,packageCount=0){
  if(closing)return
  const requested=viewed()
  const added=add&&!cart.has(requested)
  if(added)cart.set(requested,1)
  leaveFor(()=>{
    renderCart()
    const note=$('cart-feedback')
    note.textContent=added?requested.name+' ditambahkan.':packageCount?'Paket '+packageCount+' toples ditambahkan.':''
    basket.showModal()
    basket.scrollTop=0
  })
}
const borrowJar=setupSelection(items=>{
  if(!items.length||items.some(p=>cart.get(p)===99))return false
  for(const p of items)cart.set(p,(cart.get(p)??0)+1)
  showCart(false,items.length)
  return true
},(item,source)=>{
  if(viewer.open||closing)return
  packageView={item,source}
  viewer.style.setProperty('--tint',item.tint)
  if(studio||loading)dispose()
  preview(false)
})
$('cart').onclick=()=>showCart(false)
$('order').onclick=$('add').onclick=()=>showCart(true)
$('more').onclick=()=>closeBasket(()=>{
  choices[index].focus({preventScroll:true})
  choices[index].scrollIntoView({block:'center',inline:'center',behavior:reduce.matches?'instant':'smooth'})
})

let studio:Display|undefined
let ticket=0
let photoMode=false
const actual=$('actual')
const stage=$('stage')
let modelId='', loading:Promise<void>|null=null
let closing=false, opened=false, focused=false
function dispose(){
  ticket++
  studio?.dispose()
  studio=undefined
  loading=null
  modelId=''
  $('turntable').classList.remove('live')
}
// Measure both hosts in screen pixels. Render the exact same model at the
// position and size of the hero until the hand-off starts moving.
const turntable=$('turntable')
const sheet=viewer.querySelector<HTMLElement>('.sheet')!
const smooth=(t:number)=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u)}
let origin={x:0,y:0,unit:0,rotation:-10}
let canvas:HTMLCanvasElement|null=null
let previousProgress=-1
function measureHosts(){
  const source=packageView?.source??show
  const from=source.getBoundingClientRect(),to=stage.getBoundingClientRect()
  if(packageView){
    origin={
      x:from.left+from.width/2-to.left-to.width/2,
      y:from.top+from.height/2-to.top-to.height/2,
      unit:from.width*Number(source.dataset.scale??1)/(2.54*1.74),
      rotation:0
    }
    return
  }
  const style=getComputedStyle(show)
  const transform=new DOMMatrix(style.transform)
  const scale=(parseFloat(style.scale)||1)*Math.hypot(transform.a,transform.b)
  origin={
    x:from.left+from.width/2-to.left-to.width/2,
    y:from.top+from.height/2-to.top-to.height/2,
    unit:scale*show.clientHeight/(2*heroFrustum(show.clientWidth,show.clientHeight)),
    rotation:Math.atan2(transform.b,transform.a)*180/Math.PI
  }
}
function copyVisible(visible:boolean){
  viewer.classList.toggle('reading',visible)
  sheet.inert=!visible
}
function travel(progress:number,unit:number){
  if(!canvas||!unit)return
  if(progress===1&&previousProgress===1)return
  previousProgress=progress
  if(packageView){
    const pose=packageFlight(progress,origin.x,origin.y,origin.unit/unit,origin.rotation)
    canvas.style.transform=progress>=flightEnd?'none':'translate3d('+pose.x+'px,'+pose.y+'px,0) rotate('+pose.rotation+'deg) scale('+pose.scale+')'
    viewer.style.setProperty('--veil',String(pose.veil))
    if(!closing&&progress>=.82&&!viewer.classList.contains('reading'))copyVisible(true)
    return
  }
  const glide=smooth(progress/.68)
  const pulse=Math.sin(Math.PI*smooth(progress/.53))
  const settle=Math.sin(Math.PI*smooth((progress-.45)/.34))
  const dx=origin.x*(1-glide-.026*settle)
  const dy=origin.y*(1-glide)-12*pulse+4*settle
  const angle=origin.rotation*(1-glide)+1.12*pulse
  const scale=heroFlightScale(progress,origin.unit/unit)
  canvas.style.transform=progress>=.8?'none':'translate3d('+dx+'px,'+dy+'px,0) rotate('+angle+'deg) scale('+scale+')'
  viewer.style.setProperty('--veil',String(smooth(progress/.43)))
  if(!closing&&progress>=.82&&!viewer.classList.contains('reading'))copyVisible(true)
}
function restore(){
  if(packageView){
    packageView=undefined
    viewer.style.removeProperty('--tint')
    dispose()
  }else if(studio&&stage.querySelector('canvas'))studio.move(turntable)
  closing=false
  previousProgress=-1
  photoRequest++
  photoMode=false
  canvas=null
  viewer.classList.remove('leaving','reading','photo')
  sheet.inert=false
  viewer.style.removeProperty('--veil')
  if(!studio&&heroVisible&&!lowData)void warm()
}
// When moving straight to another section, let the next view take focus
// without replaying the whole journey back to the centre of the hero.
function leaveFor(next:()=>void){
  if(!viewer.open||reduce.matches){
    if(viewer.open){viewer.close();restore()}
    next()
    return
  }
  if(closing)return
  closing=true
  viewer.classList.add('leaving')
  copyVisible(false)
  const fade=viewer.animate([{opacity:1},{opacity:0}],{duration:310,easing:'ease-in'})
  const finish=()=>{viewer.close();restore();next()}
  fade.finished.then(finish,finish)
}
function dismiss(){
  if(closing||!viewer.open)return
  if(reduce.matches){viewer.close();restore();return}
  closing=true
  viewer.classList.add('leaving')
  copyVisible(false)
  const end=()=>{
    if(!viewer.open)return
    viewer.close()
    // The browser dispatches "close" asynchronously. Move the canvas back now.
    restore()
  }
  if(photoMode||!studio||!canvas||(!packageView&&fromCatalog)){
    const fade=viewer.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-in'})
    fade.finished.then(end,end)
    return
  }
  measureHosts()
  studio.close(packageView?()=>requestAnimationFrame(end):end)
}
window.addEventListener('resize',()=>{if(viewer.open&&canvas)measureHosts()})
viewer.oncancel=e=>{e.preventDefault();dismiss()}
viewer.onclose=()=>{if(!viewer.open)restore()}
viewer.querySelector<HTMLButtonElement>('.close')!.onclick=dismiss
// Warm only on intent and bound the number of retained full-size photos.
const photos=new Map<string,HTMLImageElement>()
function primePhoto(p:Product,jar=false){
  const url=image('asli-'+p.id+(jar?'-toples':''))
  if(lowData||photos.has(url))return
  const photo=new Image()
  photo.decoding='async'
  photo.fetchPriority='low'
  photo.src=url
  photos.set(url,photo)
  if(photos.size>2)photos.delete(photos.keys().next().value!)
  void photo.decode().catch(()=>{if(photos.get(url)===photo)photos.delete(url)})
}
let photoRequest=0
function showPhoto(){
  if(closing){viewer.close();return}
  canvas=null
  viewer.classList.add('photo')
  viewer.style.setProperty('--veil','1')
  copyVisible(true)
  if(studio&&stage.querySelector('canvas'))studio.move($('turntable'))
  photoMode=true
  $('switch').textContent=photoOnly?'Coba 3D lagi':'Buka toples'
  $('mode-note').hidden=!photoOnly
  stage.hidden=true
  actual.hidden=false
  actual.classList.remove('magnified')
  $('next-photo').hidden=viewed().id!=='kastengel'
  displayPhoto(false)
}
function displayPhoto(inJar:boolean){
  const product=viewed()
  const img=$<HTMLImageElement>('real')
  const jarPhoto=inJar&&product.id==='kastengel'
  actual.classList.toggle('portrait',!jarPhoto&&['kastengel','chococips'].includes(product.id))
  actual.classList.remove('magnified')
  $('next-photo').textContent=jarPhoto?'Lihat dari dekat':'Lihat isi toples'
  $('next-photo').dataset.photo=jarPhoto?'jar':'detail'
  const description=product.name+(jarPhoto?' dalam toples':' dari dekat')
  img.alt='Foto '+description+' dari Rumah Kue'
  const url=image('asli-'+product.id+(jarPhoto?'-toples':''))
  const request=++photoRequest
  const ready=()=>photoMode&&request===photoRequest&&!closing
  actual.classList.add('pending')
  actual.setAttribute('aria-disabled','true')
  actual.setAttribute('aria-label','Memuat foto '+description)
  actual.setAttribute('aria-busy','true')
  actual.style.setProperty('--placeholder','url('+image('mini-'+product.id)+')')
  img.dataset.product=product.id
  img.fetchPriority='high'
  img.src=url
  $('status').textContent='Memuat foto '+product.name+'…'
  img.decode().then(()=>{
    if(!ready())return
    actual.removeAttribute('aria-disabled')
    actual.setAttribute('aria-label','Perbesar atau perkecil foto '+description)
    actual.classList.remove('pending')
    actual.setAttribute('aria-busy','false')
    const count=product.id==='kastengel'?(jarPhoto?'Foto 2 dari 2 · ':'Foto 1 dari 2 · '):''
    $('status').textContent=count+'Ketuk foto untuk memperbesar'
    if(product.id==='kastengel')primePhoto(product,!jarPhoto)
  }).catch(()=>{
    if(!ready())return
    actual.setAttribute('aria-busy','false')
    actual.removeAttribute('aria-disabled')
    actual.setAttribute('aria-label','Muat ulang foto '+product.name)
    $('status').textContent='Foto belum termuat. Ketuk untuk mencoba lagi.'
  })
}
$('next-photo').onclick=()=>{
  if(!photoMode||closing)return
  displayPhoto($('next-photo').dataset.photo!=='jar')
}
actual.onclick=()=>{
  if(actual.classList.contains('pending')){
    if(actual.getAttribute('aria-busy')==='false')displayPhoto($('next-photo').dataset.photo==='jar')
    return
  }
  const active=actual.classList.toggle('magnified')
  $('status').textContent=active?'Ketuk untuk memperkecil':'Ketuk foto untuk memperbesar'
}
function warm(){
  if(photoOnly)return Promise.resolve()
  if(modelId===viewed().id&&loading)return loading
  dispose()
  modelId=viewed().id
  const id=ticket
  const failed=()=>{
    if(id!==ticket)return
    dispose()
    photoOnly=true
    $('open').querySelector('span')!.textContent='Lihat foto'
    show.setAttribute('aria-label','Lihat foto '+current.name)
    tip.querySelector('span')!.textContent='Geser latar untuk ganti rasa'
    if(viewer.open){
      if(photoMode){
        $('mode-note').hidden=false
        $('switch').textContent='Coba 3D lagi'
      }else showPhoto()
    }
  }
  loading=import('./studio').then(({createStudio})=>{
    if(id!==ticket)return
    const loan=packageView&&borrowJar(packageView.item)
    try{
      studio=createStudio($('turntable'),viewed(),reduce.matches,(isOpen,zoomed,split)=>{
      opened=isOpen;focused=zoomed
      $('status').textContent=zoomed?(split?'Ketuk untuk menyatukan · Geser untuk memutar':'Ketuk untuk membelah · '+(matchMedia('(pointer:coarse)').matches?'Cubit untuk zoom':'Gulir untuk zoom')):isOpen?'Ketuk kue untuk melihat isinya · '+(matchMedia('(pointer:coarse)').matches?'Cubit untuk keluar':'Gulir untuk keluar'):'Ketuk toples untuk membuka'
    },failed,dismiss,()=>{if(id===ticket&&!packageView)$('turntable').classList.add('live')},
      Number(packageView?.source.dataset.angle??0),!!packageView,loan)
    }catch(error){
      loan?.restore()
      throw error
    }
  }).catch(failed)
  return loading
}
async function showModel(fromPhoto=false){
  photoRequest++
  photoMode=false
  actual.hidden=true
  stage.hidden=false
  viewer.classList.remove('photo')
  $('next-photo').hidden=true
  $('mode-note').hidden=true
  $('switch').textContent='Lihat foto'
  $('status').textContent='Menyiapkan toples…'
  if(!studio)await warm()
  if(studio){
    const pending=studio
    await pending.prepared
    if(studio!==pending)return
  }
  if(!viewer.open||photoMode||!studio)return
  if(closing)return
  const fromCover=holdCover&&!packageView&&!fromPhoto
  if(!packageView){
    const pending=studio
    // Finish the current glide before measuring. Otherwise the origin drifts
    // under the opening lid when a user taps just after release.
    const animations=show.getAnimations().filter(a=>!(a instanceof CSSTransition))
    if(animations.length)await Promise.allSettled(animations.map(a=>a.finished))
    if(!viewer.open||closing||photoMode||studio!==pending)return
    activate3D()
  }
  canvas=turntable.querySelector('canvas')
  measureHosts()
  previousProgress=-1
  if(packageView&&canvas)canvas.style.willChange='transform'
  studio.move(stage,(progress,unit)=>{
    if(!fromPhoto||closing)travel(progress,unit)
  })
  if(fromCover&&!reduce.matches)stage.animate([{opacity:0},{opacity:1}],{duration:210,easing:'ease-out'})
  if(fromPhoto&&!reduce.matches)stage.animate([{opacity:0,scale:.9},{opacity:1,scale:1}],{duration:480,easing:spring})
  stage.focus({preventScroll:true})
  primePhoto(viewed())
}
$('share').onclick=async()=>{
  const url=new URL(location.pathname,location.origin)
  url.searchParams.set('kue',viewed().id)
  const status=$('share-result')
  try{
    if(navigator.share){
      await navigator.share({title:'Rumah Kue',text:viewed().name+' · '+rupiah(viewed().price),url:url.href})
      return
    }
    await navigator.clipboard.writeText(url.href)
    status.textContent='Tautan '+viewed().name+' tersalin.'
  }catch(e){
    if(e instanceof Error&&e.name==='AbortError')return
    const input=$<HTMLInputElement>('share-url')
    input.value=url.href
    input.hidden=false
    input.select()
    status.textContent='Salin tautan ini.'
  }
}
let fromCatalog=false
function preview(photo:boolean){
  if(viewer.open)return
  fromCatalog=photo
  hideTip()
  $('share-result').textContent=''
  $('share-url').hidden=true
  const item=viewed()
  updateOrderButton('add',item)
  $('view-title').textContent=item.name
  $('description').textContent=item.description
  $('view-price').textContent=rupiah(item.price)+' · '+size(item)
  copyVisible(false)
  viewer.style.setProperty('--veil','0')
  viewer.showModal()
  viewer.scrollTop=0
  if(photo||photoOnly)showPhoto()
  else void showModel()
}
$('show').onclick=$('open').onclick=()=>preview(false)
$('switch').onclick=()=>{
  viewer.scrollTop=0
  if(!photoMode){showPhoto();return}
  photoOnly=false
  $('open').querySelector('span')!.textContent='Buka toples'
  show.setAttribute('aria-label','Buka toples '+current.name)
  void showModel(true)
}
$('how').onclick=e=>{
  e.preventDefault()
  const id=viewed().id
  leaveFor(()=>{
    chooseBake(id)
    if(location.hash!=='#dapur')location.hash='dapur'
    else $('dapur').scrollIntoView()
  })
}
viewer.addEventListener('keydown',e=>{
  if(photoMode||!studio||closing)return
  if(['+','=','-'].includes(e.key))studio.scale(e.key==='-'?.85:1.15)
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();studio.spin(e.key==='ArrowLeft'?-1:1)}
  if(e.target!==stage)return
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault()
    if(!opened)studio.toggle()
    else if(!focused)studio.zoom()
    else studio.split()
  }
})
viewer.addEventListener('wheel',e=>{
  if(stage.contains(e.target as Node)||photoMode)return
  if(viewer.scrollHeight>viewer.clientHeight+2)return
  if(Math.abs(e.deltaY)>8)dismiss()
},{passive:true})
let pressY=0
viewer.addEventListener('touchstart',e=>{pressY=e.touches[0].clientY},{passive:true})
viewer.addEventListener('touchend',e=>{
  if(!e.touches.length&&viewer.scrollTop<2&&e.changedTouches[0].clientY-pressY>85&&!stage.contains(e.target as Node))dismiss()
},{passive:true})
let heroVisible=hero.getBoundingClientRect().bottom>0
new IntersectionObserver(([entry])=>{
  heroVisible=entry.isIntersecting
  if(heroVisible&&!lowData&&!viewer.open&&!studio&&!loading&&track===-1)void warm()
},{rootMargin:'120px 0px'}).observe(hero)
if(heroVisible&&!lowData)void warm()
