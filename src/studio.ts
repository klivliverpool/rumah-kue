import type {JarLoan} from './arrangement'
import {flightEnd,heroFrustum} from './motion'
import {lightJar,makeJar} from './jar'
import {toppings,crossSection} from './crumbs'
import * as T from 'three'
import { image, jarScale, type Product } from './catalog'

type Travel=(progress:number,unit:number)=>void
export type Display={prepared:Promise<void>;move(host:HTMLElement,travel?:Travel):void;close(done:()=>void):void;turn(delta:number):void;dispose():void;toggle():void;zoom():void;flip():void;split():void;scale(ratio:number):void;spin(dir:number):void}
import {biscuit,clamp,ease,pi} from './biscuit'
export function createStudio(host:HTMLElement,p:Product,reduced:boolean,
  report:(opened:boolean,zoomed:boolean,divided:boolean)=>void,failed:()=>void,
  exit:()=>void,ready:()=>void,startYaw=0,fromPackage=false,loan?:JarLoan):Display{
  const initialTurn=Math.atan2(Math.sin(startYaw),Math.cos(startYaw))
  let showcase=host.id==='turntable'
  let travel:Travel|undefined,finishClose:(()=>void)|undefined
  let pixelsPerUnit=0,fullRatio=1,movingRatio=1,slowFrames=0,wasMoving=false
  const renderer=loan?.renderer??new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  const canvas=renderer.domElement
  host.append(canvas)
  canvas.setAttribute('aria-hidden','true')
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-3,3,3,-3,.1,30)
  let sealedPainted=false
  let signalReady!:()=>void
  const prepared=new Promise<void>(resolve=>{signalReady=resolve})
  camera.position.set(0,fromPackage?2:2.1,10);camera.lookAt(0,0,0)
  lightJar(scene)
  const {jar,lid,shadow,gold,trim,mark,material}=loan?.model??makeJar(scene,p,schedule,()=>{
    if(alive){cancelAnimationFrame(frame);sealedPainted=false;draw(performance.now());ready();signalReady()}
  },fromPackage)
  const startRoll=jar.rotation.z
  if(loan){
    scene.add(jar)
    jar.position.set(0,0,0)
    signalReady()
  }
  const shape=biscuit(p)
  const upright=p.id==='lidah'

  const group=new T.Group()
  const cut=crossSection(shape,p)
  for(const sign of [-1,1]){
    const part=new T.Group()
    const shell=material.clone()
    shell.uniforms={...material.uniforms,sideCut:{value:sign}}
    const skin=new T.Mesh(shape,shell)
    const face=cut.clone()
    face.visible=false
    part.add(skin,face,toppings(p,sign,726))
    group.add(part)
  }
  const floating=[group,...Array.from({length:4},()=>group.clone())]
  // Cloned meshes share materials, including texture uniforms and the clipping plane.
  floating.forEach(item=>scene.add(item))
  const cashewCuts=p.id==='mente'?floating.map(item=>item.children.map(part=>part.getObjectByName('cashew-cut')!)):null
  const contact=shadow.clone()
  contact.material=shadow.material.clone()
  contact.position.set(0,1.02,0)
  contact.scale.set(.54,.54,.54)
  jar.add(contact)
  const under=shadow.clone()
  under.material=shadow.material.clone()
  under.position.set(0,-1.72,0)
  scene.add(under)
  let closed=showcase,detail=false,alive=true,divided=false,chosen=0
  let open=0,zoom=0,angle=0,tilt=upright?1.12:p.id==='nastar'?.45:.88,jarAngle=0
  let separation=0,factor=1,wanted=1
  let frame=0,last=0,flipLeft=0,aimAngle=0,aimTilt=tilt,turnTarget=0
  function schedule(){
    if(!frame&&alive&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  const filling=p.id==='nastar'?new T.TextureLoader().load(image('selai'),tex=>{
    if(!alive)return
    cut.material.uniforms.filling.value=tex
    cut.material.uniforms.loaded.value=1
    schedule()
  }):null

  function advance(at:number,target:number,step:number){
    if(reduced)return target
    return at+Math.sign(target-at)*Math.min(Math.abs(target-at),step)
  }
  function settle(t:number,overshoot:number){
    const rebound=clamp((t-.55)/.45)
    return ease(t/.84)+overshoot*Math.sin(pi*rebound)**2
  }
  function draw(now:number){
    frame=0
    if(!alive||document.hidden)return
    const dt=Math.max(0,Math.min((now-last)/1000,.065))
    last=now
    // One reversible timeline drives the shell, cookies and page. Let a magnified
    // biscuit return to its position before it travels through the mouth.
    zoom=advance(zoom,detail?1:0,dt*(closed?2.65:1.55))
    if(!closed||zoom<.25)open=advance(open,closed?0:1,dt/(fromPackage?(closed?1.75:2.12):(closed?1.08:1.64)))
    const follow=(a:number,b:number)=>reduced||Math.abs(a-b)<.001?b:a+(b-a)*(1-Math.exp(-dt*12))
    angle=follow(angle,aimAngle)
    tilt=follow(tilt,aimTilt)
    jarAngle=follow(jarAngle,turnTarget)
    const turn=Math.min(flipLeft,reduced?pi:dt*6)
    tilt+=turn;aimTilt+=turn
    flipLeft-=turn
    // Lift the sealed jar first. Reverse the same timeline when returning.
    const reveal=fromPackage?clamp((open-flightEnd)/(1-flightEnd)):open
    const a=settle((reveal-.095)/.635,.026),z=ease(zoom)
    const twist=ease((reveal-.08)/.39),unseat=ease((reveal-.18)/.42)
    const lidFade=1-ease((reveal-.345)/.16)
    jar.position.y=-.14-1.12*a-4*z+(fromPackage?.14*(1-ease(reveal/.25)):0)
    jar.rotation.y=jarAngle+.15*Math.sin(a*pi)+initialTurn*(fromPackage?1:1-a)
    jar.rotation.z=startRoll*(1-ease(reveal/.35))
    jar.scale.setScalar((1.74-a*.84)*jarScale(p))
    shadow.visible=fromPackage||reveal>0
    shadow.material.uniforms.strength.value=fromPackage?1-.65*Math.sin(pi*ease(reveal/.61)):ease((reveal-.14)/.47)
    // Keep the top and rolled lip inside the frustum throughout the twist.
    const capSize=1-.42*(1-lidFade)
    const headroom=(camera.top-.06-jar.position.y)/jar.scale.y
    const sideRoom=(camera.right-.04)/jar.scale.y
    lid.scale.setScalar(capSize)
    lid.position.set(Math.min(unseat*1.32,sideRoom-capSize*1.29),
      Math.min(1.22+1.98*unseat,headroom-((fromPackage?.36:.44)+.39*unseat)*capSize),0)
    lid.rotation.set(.14*unseat,2.05*twist,-.32*unseat)
    lid.visible=lidFade>0
    gold.uniforms.alpha.value=trim.opacity=lidFade
    contact.visible=reveal>.38&&reveal<.97
    contact.material.uniforms.strength.value=Math.sin(pi*ease((reveal-.38)/.59))
    factor=advance(factor,wanted,dt*4)
    separation=advance(separation,divided?1:0,dt*(closed?3.05:detail?1.21:1.88))
    const splitAmount=settle(separation,.037)
    under.visible=z>.3
    under.material.uniforms.strength.value=ease((z-.3)/.68)
    under.scale.setScalar(.76+splitAmount*.36)
    floating.forEach((item,i)=>{
      const direction=[0,-1,1,-1,1][i]
      const progress=clamp((reveal-.35-i*.049)/.45)
      const lift=settle(progress,.039)
      const active=i===chosen
      const focus=active?z:0
      const split=active?splitAmount:0
      item.children.forEach((part,j)=>{
        const sign=j===0?-1:1
        part.position.x=sign*split*1.03
        part.rotation.y=sign*split*1.03
        part.children[1].visible=split>.001
        if(cashewCuts)cashewCuts[i][j].visible=split>.001
      })
      const size=[.63,.48,.48,.385,.385][i]
      const spread=settle((progress-.12)/.88,.047)
      const path=i<3?1.49*spread:.79*spread+.62*Math.sin(pi*progress)**2
      // Leave through the neck first, then fan out, keeping the pieces above the glass.
      const rim=jar.position.y+jar.scale.y*1.02+4*z
      const endY=[1.36,.82,.82,2.07,2.07][i]
      item.position.set(direction*(path+.24*(1-progress))*(1-focus),
        ((rim-.23)*(1-lift)+endY*lift+Math.sin(progress*pi)**2*.48)*(1-focus),.12*Math.sin(pi*progress))
      const scale=(.23+(size-.23)*lift)*(1-z)+(active?(1.83-.79*split)*factor*z:0)
      const width=Math.max(.001,scale)
      item.scale.set(width*(1+.035*Math.sin(i*2.34)),width*(1+.042*Math.sin(i*4.4)),width)
      item.rotation.set(tilt+(.42*(1-lift))+(i===1?-.4:i===2?.35:0)*(1-focus),
        angle+(direction*.44+.28*Math.sin(2*i))*(1-focus)+1.65*(1-lift),upright?.64*(1-split):-.12*(1-split),'YXZ')
      item.visible=progress>0&&(active||z<.99)
    })
    const moving=angle!==aimAngle||tilt!==aimTilt||jarAngle!==turnTarget||flipLeft>0||factor!==wanted||
      separation!==(divided?1:0)||open!==(closed?0:1)||zoom!==(detail?1:0)
    // Preserve the final detail. Only reduce the moving buffer after sustained
    // slow frames, so quick taps and fast GPUs keep native resolution.
    if(moving&&wasMoving&&dt>.024)slowFrames++
    if(!moving)slowFrames=0
    const ratio=!fromPackage&&slowFrames>=3?movingRatio:fullRatio
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
    wasMoving=moving
    // Only the CSS transform moves while the sealed jar travels between hosts.
    const sealed=fromPackage&&!showcase&&reveal===0&&zoom===0&&jarAngle===turnTarget
    if(!sealed||!sealedPainted)renderer.render(scene,camera)
    sealedPainted=sealed
    travel?.(open,pixelsPerUnit)
    if(finishClose&&open===0&&zoom===0){
      const done=finishClose
      finishClose=undefined
      done()
      return
    }
    if(moving)schedule()
  }
  let bufferWidth=0,bufferHeight=0
  function resize(){
    const w=host.clientWidth,h=host.clientHeight
    // ResizeObserver fires once after reparenting. Resizing the drawing
    // buffer again would erase the first rendered frame before presentation.
    if(!w||!h||(w===bufferWidth&&h===bufferHeight))return
    bufferWidth=w;bufferHeight=h
    fullRatio=Math.min(devicePixelRatio,1.5,Math.sqrt((fromPackage?500000:940000)/(w*h)))
    movingRatio=Math.min(fullRatio*.78,Math.sqrt(270000/(w*h)))
    wasMoving=false;slowFrames=0
    renderer.setPixelRatio(fullRatio)
    sealedPainted=false
    renderer.setSize(w,h,false)
    const size=showcase?heroFrustum(w,h):Math.max(2.82,2.36*h/w)
    pixelsPerUnit=h/(size*2)
    camera.top=size;camera.bottom=-size
    camera.right=size*w/h;camera.left=-camera.right
    camera.updateProjectionMatrix()
    schedule()
  }
  const observer=new ResizeObserver(()=>{
    resize()
    if(alive&&frame){cancelAnimationFrame(frame);draw(performance.now())}
  })
  if(!loan)observer.observe(host)
  function notify(){canvas.dataset.view=detail?(divided?'split':'detail'):(closed?'closed':'open');canvas.dataset.selected=String(chosen);report(!closed,detail,divided);schedule()}
  function reset(){
    divided=false
    wanted=1
    aimAngle=Math.round(angle/(pi*2))*pi*2;aimTilt=upright?1.12:p.id==='nastar'?.45:.88
    flipLeft=0
  }
  function toggle(){if(!showcase&&!closed){exit();return}closed=!closed;detail=false;reset();notify()}
  function enlarge(index=0){
    if(closed)return
    if(!detail)chosen=index
    detail=!detail;reset();notify()
  }
  function split(){
    if(!detail)return
    divided=!divided
    // Aim the cut faces towards the camera when the two halves separate.
    aimAngle=Math.round(angle/(pi*2))*pi*2;aimTilt=divided?.32:upright?1.12:p.id==='nastar'?.45:.88
    flipLeft=0;wanted=1
    notify()
  }
  function flip(){if(flipLeft===0)flipLeft=pi;schedule()}
  function spin(dir:number){if(!closed)aimAngle+=dir*.56; if(!detail)turnTarget+=dir*.56; schedule()}
  function scale(ratio:number){
    if(!Number.isFinite(ratio))return
    if(ratio<1&&wanted*ratio<.72){
      if(detail)enlarge()
      else if(!showcase)exit()
      return
    }
    wanted=Math.max(.68,Math.min(2.4,wanted*ratio))
    schedule()
  }
  canvas.onwheel=e=>{
    if(showcase)return
    e.preventDefault()
    if(!detail){if(Math.abs(e.deltaY)>3)exit();return}
    scale(Math.exp(-Math.sign(e.deltaY)*Math.min(.28,Math.abs(e.deltaY)*.0035)))
  }
  const ray=new T.Raycaster()
  const points=new Map<number,T.Vector2>()
  let distance=0,selected=-1,spread=0
  function gap(){
    const [a,b]=Array.from(points.values())
    return a.distanceTo(b)
  }
  canvas.onpointerdown=e=>{
    if(showcase||finishClose||points.size>=2)return
    points.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))
    canvas.setPointerCapture(e.pointerId)
    if(points.size===2){
      distance=999
      spread=gap()
      return
    }
    distance=0
    const b=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)*2/b.width-1,1-(e.clientY-b.top)*2/b.height),camera)
    selected=floating.findIndex(item=>item.visible&&ray.intersectObject(item,true).length>0)
    // A crescent or a thin biscuit should still respond to a tap inside its silhouette.
    if(selected<0&&!closed&&!detail){
      selected=floating.findIndex(item=>{
        const center=item.position.clone().project(camera)
        const dx=e.clientX-b.left-b.width*(center.x+1)/2
        const dy=e.clientY-b.top-b.height*(1-center.y)/2
        return item.visible&&Math.hypot(dx,dy)<Math.max(24,item.scale.x*b.height/(2*camera.top)+8)
      })
    }
  }
  canvas.onpointermove=e=>{
    const prev=points.get(e.pointerId)
    if(!prev)return
    const dx=e.clientX-prev.x,dy=e.clientY-prev.y
    prev.set(e.clientX,e.clientY)
    if(points.size===2){
      const width=gap()
      if(spread>1)scale(width/spread)
      spread=width
      return
    }
    distance+=Math.abs(dx)+Math.abs(dy)
    if(selected!==-1||detail){aimAngle+=dx*.019;aimTilt+=dy*.016}
    else turnTarget+=dx*.018
    schedule()
  }
  canvas.onpointerup=e=>{
    if(!points.delete(e.pointerId)||distance>=6)return
    if(detail)split()
    else if(selected>=0&&!closed)enlarge(selected)
    else if(closed||e.clientY>canvas.getBoundingClientRect().top+canvas.clientHeight*.47)toggle()
  }
  canvas.onpointercancel=e=>{points.delete(e.pointerId);distance=999}
  canvas.addEventListener('webglcontextlost',failed)
  document.addEventListener('visibilitychange',schedule)
  if(!loan){resize();notify()}
  return {prepared,toggle,zoom:enlarge,spin,flip,split,scale,
    turn(delta:number){turnTarget+=delta;schedule()},
    close(done:()=>void){
      finishClose=done
      points.clear()
      closed=true;detail=false;reset()
      if(fromPackage){
        turnTarget=0
        // Idle time spent reading the product is not part of the first return frame.
        last=performance.now()
      }
      schedule()
    },
    move(target:HTMLElement,onTravel?:Travel){
      travel=onTravel
      finishClose=undefined
      canvas.style.removeProperty('transform')
      observer.disconnect()
      host=target
      showcase=host.id==='turntable'
      host.append(canvas)
      observer.observe(host)
      closed=showcase
      if(showcase){open=zoom=separation=0;factor=1}
      bufferWidth=0
      detail=false;reset();points.clear();resize();notify()
      // setSize clears the canvas. Paint the very first frame before reparenting is visible.
      cancelAnimationFrame(frame)
      last=performance.now();draw(last)
      last=performance.now()
    },
    dispose(){
    signalReady()
    alive=false
    cancelAnimationFrame(frame)
    observer.disconnect()
    document.removeEventListener('visibilitychange',schedule)
    canvas.removeEventListener('webglcontextlost',failed)
    if(loan){
      // Remove all borrowed resources before traversing the disposable meshes.
      jar.remove(contact)
      scene.remove(jar,under)
      contact.material.dispose();under.material.dispose()
      canvas.onwheel=canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=canvas.onpointercancel=null
    }
    const resources=new Set<T.BufferGeometry|T.Material>()
    scene.traverse(o=>{
      if(o instanceof T.InstancedMesh)o.dispose()
      if(o instanceof T.Mesh){resources.add(o.geometry);resources.add(o.material)}
    })
    resources.forEach(r=>r.dispose())
    filling?.dispose()
    if(loan){loan.restore();return}
    mark.dispose()
    renderer.dispose();renderer.forceContextLoss()
    canvas.remove()
  }}
}
