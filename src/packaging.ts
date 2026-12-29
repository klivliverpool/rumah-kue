import * as T from 'three'
import {image,size,type Product} from './catalog'

// A different paper stock for each flavour. The gold edging ties the set together.
const paper:Record<string,[string,string]>={
  nastar:['#44190d','#733719'],
  salju:['#173145','#395c75'],
  palm:['#632618','#9b4623'],
  mente:['#321317','#59282a'],
  kacang:['#313419','#56582c'],
  lidah:['#613411','#97591f'],
  choconut:['#26151a','#48242a'],
  thumbprint:['#531628','#842e42'],
  kastengel:['#48240d','#92511a'],
  chococips:['#231c26','#543744']
}

export function wrapping(p:Product,ready:()=>void,compact=false){
  const surface=document.createElement('canvas')
  surface.width=compact?1024:2048;surface.height=compact?128:256
  const ctx=surface.getContext('2d')!
  if(compact)ctx.scale(.5,.5)
  const texture=new T.CanvasTexture(surface)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const [deep,light]=paper[p.id]
  const brand=ctx.createLinearGradient(0,0,0,256)
  brand.addColorStop(0,deep);brand.addColorStop(.44,light);brand.addColorStop(1,deep)
  ctx.fillStyle=brand
  ctx.fillRect(0,0,2048,256)
  ctx.fillStyle='#e9b978'
  for(const y of [6,247])ctx.fillRect(0,y,2048,3)
  ctx.fillStyle='#ffefcf'
  ctx.textAlign='center'
  ctx.font='italic '+(p.name.length>14?58:67)+'px Georgia,serif'
  ctx.fillText(p.name,1024,220,533)
  ctx.font='23px Georgia'
  for(const x of [871,1177])ctx.fillText('✦',x,108)
  for(const x of [343,1705]){
    ctx.font='italic 51px Georgia,serif'
    ctx.fillText(p.name,x,119,485)
    ctx.font='32px Georgia,serif'
    ctx.fillText(size(p),x,177)
  }
  const logo=new Image()
  logo.src=image('logo')
  logo.decode().then(()=>{
    // Keep the original ribbon. The lower line of the supplied image is a flavour.
    ctx.save()
    ctx.translate(931,11)
    ctx.scale(186/336,186/336)
    ctx.beginPath()
    ctx.moveTo(0,0);ctx.lineTo(336,0);ctx.lineTo(336,275)
    ctx.lineTo(259,272);ctx.quadraticCurveTo(168,239,77,272)
    ctx.lineTo(0,275);ctx.closePath();ctx.clip()
    ctx.drawImage(logo,0,0,336,287)
    ctx.restore()
    texture.needsUpdate=true
  }).catch(()=>{}).then(ready)
  return texture
}
