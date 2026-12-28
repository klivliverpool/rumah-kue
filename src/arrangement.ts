import * as T from 'three'
import {makeJar,lightJar} from './jar'
import {clamp,ease,pi} from './biscuit'
import type {Product} from './catalog'

export type Arrangement={set(items:Product[]):void;dispose():void}

// A single, on-demand WebGL context for the whole selection.
export function arrange(host:HTMLElement,failed:()=>void):Arrangement{
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,2,-2,.1,60)
  camera.position.set(0,4,20);camera.lookAt(0,0,0)
  lightJar(scene)
  const canvas=renderer.domElement
  host.replaceChildren(canvas)
  canvas.addEventListener('webglcontextlost',failed)
  const reduce=matchMedia('(prefers-reduced-motion:reduce)')
  const jars=new Map<Product,ReturnType<typeof makeJar>>()
  let frame=0,alive=true,start=0,items:Product[]=[]
  function schedule(){
    if(alive&&!frame)frame=requestAnimationFrame(draw)
  }
  function draw(now:number){
    frame=0
    const count=items.length,cols=count>4?Math.ceil(count/2):count
    if(!count||!alive||!host.clientWidth)return
    const half=Math.max((count>4?3.52:1.95),cols*1.44*host.clientHeight/host.clientWidth)
    camera.top=half;camera.bottom=-half
    camera.right=half*host.clientWidth/host.clientHeight;camera.left=-camera.right
    camera.updateProjectionMatrix()
    let moving=false
    items.forEach((p,i)=>{
      const {jar}=jars.get(p)!
      const row=Math.floor(i/cols),n=row?count-cols:cols
      const x=i%cols-(n-1)/2
      const t=reduce.matches?1:clamp((now-start-i*55)/680)
      const a=1-ease(t/.8),bounce=Math.sin(pi*clamp((t-.48)/.52))**2
      const h=count>4?(row? -1.37:1.37):-.10
      jar.position.set(x*2.62,h+a*.66-bounce*.055,-Math.abs(x)*.18)
      jar.rotation.set(0,-x*.22+1.06*a,-x*.075-.15*a)
      jar.scale.setScalar(1-a+.036*bounce)
      jar.visible=t>0
      moving ||= t<1
    })
    renderer.render(scene,camera)
    if(moving)schedule()
  }
  const observer=new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(1.45,devicePixelRatio,Math.sqrt(500000/(w*h))))
    renderer.setSize(w,h,false)
    schedule()
  })
  observer.observe(host)
  function release(p:Product){
    const {jar,mark}=jars.get(p)!
    jar.traverse(o=>{
      if(o instanceof T.InstancedMesh)o.dispose()
      if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
    })
    mark.dispose()
    scene.remove(jar)
    jars.delete(p)
  }
  return {
    set(selection){
      items=selection
      for(const p of jars.keys())if(!items.includes(p))release(p)
      for(const p of items){
        if(jars.has(p))continue
        const model=makeJar(scene,p,schedule,schedule,true)
        model.lid.position.y=1.22
        jars.set(p,model)
      }
      start=performance.now()
      schedule()
    },
    dispose(){
      alive=false
      cancelAnimationFrame(frame)
      observer.disconnect()
      for(const p of jars.keys())release(p)
      canvas.removeEventListener('webglcontextlost',failed)
      renderer.dispose();renderer.forceContextLoss();canvas.remove()
    }
  }
}
