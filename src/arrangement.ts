import * as T from 'three'
import {layout} from './motion'
import {makeJar,lightJar} from './jar'
import {clamp,ease,pi} from './biscuit'
import {jarScale,type Product} from './catalog'

export type JarLoan={
  renderer:T.WebGLRenderer
  model:ReturnType<typeof makeJar>
  restore():void
}
export type Arrangement={set(items:Product[]):void;lift(item:Product):JarLoan|undefined;dispose():void}

// A single, on-demand WebGL context for the whole selection.
export function arrange(host:HTMLElement,failed:()=>void,inspect:(p:Product,source:HTMLElement)=>void):Arrangement{
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,2,-2,.1,60)
  camera.position.set(0,4,20);camera.lookAt(0,0,0)
  lightJar(scene)
  const canvas=renderer.domElement
  canvas.setAttribute('aria-hidden','true')
  host.replaceChildren(canvas)
  canvas.addEventListener('webglcontextlost',failed)
  const reduce=matchMedia('(prefers-reduced-motion:reduce)')
  const jars=new Map<Product,ReturnType<typeof makeJar>>()
  let frame=0,alive=true,start=0,items:Product[]=[],last=0
  let borrowed=false
  let plan:ReturnType<typeof layout>|undefined
  const controls=new Map<Product,{button:HTMLButtonElement;angle:number;target:number}>()
  function addHandle(p:Product){
    const button=document.createElement('button')
    button.type='button'
    button.className='mix-jar'
    button.dataset.id=p.id
    button.setAttribute('aria-label','Buka toples '+p.name)
    button.setAttribute('aria-describedby','mix-tip')
    const state={button,angle:0,target:0}
    controls.set(p,state)
    let pointer=-1,x=0,y=0,angle=0,moved=false,sensitivity=0
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      pointer=e.pointerId
      x=e.clientX;y=e.clientY
      angle=state.target
      sensitivity=3.4/Math.max(70,button.clientWidth)
      moved=false
      button.setPointerCapture(pointer)
    }
    button.onpointermove=e=>{
      if(e.pointerId!==pointer)return
      const dx=e.clientX-x
      if(!moved&&Math.hypot(dx,e.clientY-y)<6)return
      moved=true
      state.target=angle+dx*sensitivity
      schedule()
    }
    button.onpointerup=button.onpointercancel=e=>{
      if(pointer!==e.pointerId)return
      pointer=-1
      if(e.type==='pointercancel')moved=true
    }
    button.onclick=e=>{
      if(e.detail&&moved)return
      inspect(p,button)
    }
    button.onkeydown=e=>{
      if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
      e.preventDefault()
      state.target+=e.key==='ArrowRight'?.52:-.52
      schedule()
    }
    host.append(button)
  }
  function schedule(){
    if(alive&&!borrowed&&!frame)frame=requestAnimationFrame(draw)
  }
  function draw(now:number){
    frame=0
    const count=items.length
    const w=host.clientWidth,height=host.clientHeight
    if(borrowed||!count||!alive||!w||!height)return
    const follow=reduce.matches?1:1-Math.exp(-clamp((now-last)/40)*1.28)
    last=now
    const resized=!plan
    const {half,unit,slots}=plan??=layout(count,w,height)
    camera.top=half;camera.bottom=-half
    camera.right=half*w/height;camera.left=-camera.right
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const center=new T.Vector3()
    let moving=false
    items.forEach((p,i)=>{
      const {jar}=jars.get(p)!
      const {x,y,z}=slots[i]
      const t=reduce.matches?1:clamp((now-start-i*55)/680)
      const a=1-ease(t/.8),bounce=Math.sin(pi*clamp((t-.48)/.52))**2
      jar.position.set(x*2.62,y+a*.66-bounce*.055,z)
      const control=controls.get(p)!
      control.angle+=(control.target-control.angle)*follow
      if(Math.abs(control.angle-control.target)<.002)control.angle=control.target
      const tilt=-x*.075-.15*a
      jar.rotation.set(0,-x*.22+1.06*a+control.angle,tilt)
      // Position a semantic hit area on each jar, including uneven back rows.
      const {button}=control
      if(resized||button.dataset.settled!=='1'){
        center.copy(jar.position).project(camera)
        button.style.left=(1+center.x)*50+'%'
        button.style.top=(1-center.y)*50+'%'
        button.style.width=unit*2.54+'px'
        button.style.height=unit*2.6+'px'
        button.dataset.tilt=String(tilt*180/pi)
        button.dataset.settled=t===1?'1':'0'
      }
      button.dataset.angle=String(jar.rotation.y)
      moving ||= control.angle!==control.target
      jar.scale.setScalar((1-a+.036*bounce)*jarScale(p))
      jar.visible=t>0
      button.dataset.scale=String(1-a+.036*bounce)
      moving ||= t<1
    })
    renderer.render(scene,camera) // on demand
    if(moving)schedule()
  }
  function resize(){
    if(borrowed)return
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    plan=undefined
    renderer.setPixelRatio(Math.min(1.45,devicePixelRatio,Math.sqrt(500000/(w*h))))
    renderer.setSize(w,h,false)
    schedule()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  function release(p:Product){
    const {jar,mark}=jars.get(p)!
    jar.traverse(o=>{
      if(o instanceof T.InstancedMesh)o.dispose()
      if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
    })
    controls.get(p)?.button.remove()
    controls.delete(p)
    mark.dispose()
    scene.remove(jar)
    jars.delete(p)
  }
  return {
    lift(item){
      const model=jars.get(item)
      if(!alive||borrowed||!model)return
      // Only the stationary neighbours are frozen. The selected mesh and its
      // original WebGL context travel together, including the loaded textures.
      const still=document.createElement('canvas')
      still.width=canvas.width;still.height=canvas.height
      const ctx=still.getContext('2d')
      if(!ctx)return
      still.setAttribute('aria-hidden','true')
      const {jar,lid,shadow,gold,trim}=model
      const position=jar.position.clone(),rotation=jar.rotation.clone(),scale=jar.scale.clone()
      const pausedAt=performance.now()
      const control=controls.get(item)!
      control.target=control.angle
      borrowed=true
      cancelAnimationFrame(frame);frame=0
      scene.remove(jar)
      renderer.render(scene,camera)
      ctx.drawImage(canvas,0,0)
      canvas.replaceWith(still)
      canvas.removeEventListener('webglcontextlost',failed)
      return {renderer,model,restore(){
        if(!borrowed)return
        borrowed=false
        if(!alive){still.remove();return}
        jar.position.copy(position);jar.rotation.copy(rotation);jar.scale.copy(scale)
        lid.position.set(0,1.22,0);lid.rotation.set(0,0,0);lid.scale.setScalar(1)
        lid.visible=shadow.visible=true
        gold.uniforms.alpha.value=trim.opacity=shadow.material.uniforms.strength.value=1
        scene.add(jar)
        canvas.style.removeProperty('transform')
        canvas.style.removeProperty('will-change')
        delete canvas.dataset.view;delete canvas.dataset.selected
        canvas.addEventListener('webglcontextlost',failed)
        still.replaceWith(canvas)
        start+=performance.now()-pausedAt
        resize()
        renderer.render(scene,camera)
      }}
    },
    set(selection){
      plan=undefined
      items=selection
      for(const p of jars.keys())if(!items.includes(p))release(p)
      for(const p of items){
        if(jars.has(p))continue
        const model=makeJar(scene,p,schedule,schedule,true)
        model.lid.position.y=1.22
        jars.set(p,model)
        addHandle(p)
      }
      // Tab order must follow the visible order after a substitution.
      for(const p of items)host.append(controls.get(p)!.button)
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
