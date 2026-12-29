import * as T from 'three'
import { image, type Product } from './catalog'
import {biscuit,clamp,ease,pi} from './biscuit'
/** Short-lived 3D intro. The logo reveal runs independently, even on slow connections. */
export function intro(host:HTMLElement,products:Product[],started:number){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  const w=innerWidth,h=innerHeight
  const ratio=w/h
  renderer.setPixelRatio(Math.min(1,1280/w))
  renderer.setSize(w,h,false)
  host.append(renderer.domElement)
  const camera=new T.PerspectiveCamera(40,ratio,.1,20)
  camera.position.z=8
  const scene=new T.Scene()
  const loader=new T.TextureLoader()
  const list=products.map((p,i)=>{
    const map=loader.load(image('mini-'+p.id))
    map.colorSpace=T.SRGBColorSpace
    const material=new T.MeshBasicMaterial({map,alphaTest:.24})
    const cookie=new T.Mesh(biscuit(p,true),material)
    scene.add(cookie)
    const size=Math.min(1,ratio)*(.32+.055*(i%3))
    cookie.scale.setScalar(size)
    return cookie
  })
  function animate(time:number){
    const t=clamp((time-started)/2500)
    if(t>=1||host.parentElement?.hidden){
      list.forEach(c=>{c.material.map?.dispose();c.geometry.dispose();c.material.dispose()})
      renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()
      return
    }
    const radius=2.1+2*(1-ease(t*3.5))+2*ease((t-.63)*3.5)
    list.forEach((cookie,i)=>{
      const a=i*2*pi/list.length+t*1.52
      cookie.position.set(Math.cos(a)*radius*ratio,Math.sin(a)*radius,.6*Math.sin(a*2))
      cookie.rotation.set(1.3+Math.sin(i+t*4)*.61,t*2.8+i*.26,a,'ZXY')
    })
    renderer.render(scene,camera)
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
}


