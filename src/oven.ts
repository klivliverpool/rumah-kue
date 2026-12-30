import * as T from 'three'
import {worktop} from './worktop'
import {biscuit,ease,pi} from './biscuit'
import {toppings} from './crumbs'
import {makePastry} from './pastry'
import type {Product} from './catalog'
export type Oven={draw(t:number):void;dispose():void;change(p:Product):Oven}
export function createOven(host:HTMLElement,p:Product,
  r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})):Oven{
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.1,18)
  cam.position.set(0,4.7,5);cam.lookAt(0,0,0)
  const root=new T.Group()
  const g=biscuit(p),pos=g.getAttribute('position')
  const original=pos.array.slice()
  const sphere=new T.SphereGeometry(1,56,40).getAttribute('position')
  let prev=0,lastShape=-1
  const crust=makePastry(p,()=>draw(prev))
  const food=new T.Mesh(g,crust)
  root.add(food)
  const sides=[toppings(p,-1,726),toppings(p,1,726)]
  root.add(...sides)
  const jamShape=new T.SphereGeometry(.38,32,22)
  const fruit=jamShape.getAttribute('position')
  for(let i=0;i<fruit.count;i++){
    const x=fruit.getX(i),y=fruit.getY(i),z=fruit.getZ(i)
    const fibre=1+.047*Math.sin(x*82+y*44)*Math.cos(z*51)+.051*Math.sin(z*25+x*16)
    fruit.setXYZ(i,x*fibre,y*fibre,z*fibre)
  }
  jamShape.computeVertexNormals()
  const jamSurface=new T.MeshStandardMaterial({color:0xa44409,roughness:.39})
  jamSurface.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 flecks;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflecks=position;')
    s.fragmentShader='varying vec3 flecks;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float v=sin(dot(floor(flecks*vec3(69.,128.,77.)),vec3(39.,4.,86.)));
      diffuseColor.rgb*=.8+.45*v+.42*sin(flecks.x*61.+flecks.z*28.);
    `)
  }
  const jam=new T.Mesh(jamShape,jamSurface)
  root.add(jam)
  const nozzle=new T.Mesh(new T.CylinderGeometry(.33,.067,.93,32),new T.MeshStandardMaterial({color:0xffedc9}))
  root.add(nozzle)
  const porcelain=new T.MeshStandardMaterial({color:0xfff3d6,roughness:.38})
  const gold=new T.MeshStandardMaterial({color:0xd79043,roughness:.37,metalness:.13})
  const tray=new T.Group()
  const profile=[[.001,-.93],[1.23,-.93],[1.48,-.88],[1.6,-.8],[1.62,-.73],[1.60,-.695],[1.54,-.7],[1.28,-.78],[1.14,-.80],[.001,-.8]]
  tray.add(new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),84),porcelain))
  for(const [radius,y,thickness] of [[1.6,-.692,.015],[1.355,-.752,.008]]){
    const rim=new T.Mesh(new T.TorusGeometry(radius,thickness,6,84),gold)
    rim.rotation.x=pi/2
    rim.position.y=y
    tray.add(rim)
  }
  const shadow=new T.Mesh(new T.PlaneGeometry(2.65,2.4),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{opacity:{value:1}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float opacity;void main(){gl_FragColor=vec4(.28,.11,.025,.56*opacity*(1.-smoothstep(.12,.5,length(v-.5))));}`
  }))
  shadow.rotation.x=-pi/2;shadow.position.set(.11,-.77,.09)
  const sun=new T.DirectionalLight(0xfff5db,2)
  sun.position.set(-3,6,3)
  const ambient=new T.HemisphereLight(0xfff8e9,0xffddaa,1.9)
  scene.add(root,sun,ambient,tray,shadow)
  const moveTools=worktop(scene,tray,p)
  const lidah=p.id==='lidah',nastar=p.id==='nastar'
  let bottom=0
  function draw(t:number){
    const shape=lidah?ease(t/.48):ease((t-.19)/.33)
    const heat=ease((t-(['palm','mente','kacang','kastengel','chococips'].includes(p.id)?.65:.48))/.24)
    const support=moveTools(t)
    const finish=ease((t-.74)/.175)
    const flatten=nastar?ease(t/.16):1
    if(shape+flatten!==lastShape){
      lastShape=shape+flatten
      bottom=0
      const startWidth=nastar?.59+.39*flatten:['mente','kacang'].includes(p.id)?.98:.69
      const startY=nastar?.51-.37*flatten:.49
      for(let i=0;i<pos.count;i++){
        const x=sphere.getX(i),y=sphere.getY(i),z=sphere.getZ(i)
        let px=x*startWidth,py=y*startY,pz=z*startWidth
        if(lidah){
          const length=.06+.94*ease(t/.48)
          px=length*x+length-1
          py=.11*y;pz=.13*z
        }
        const X=T.MathUtils.lerp(px,original[3*i],shape)
        const Y=T.MathUtils.lerp(py,original[3*i+1],shape)
        const Z=T.MathUtils.lerp(pz,original[3*i+2],shape)
        bottom=Math.min(Y,bottom)
        pos.setXYZ(i,X,Y,Z)
      }
      pos.needsUpdate=true
      g.computeVertexNormals()
    }
    crust.uniforms.bakedAmount.value=p.id==='salju'?ease((t-.71)/.17):heat
    root.position.y=-.78-bottom+support.offset+.38*support.out
    root.rotation.y=t*1.55-.75+.15*Math.sin(t*pi*4)
    root.rotation.x=(lidah?.15:.32)*support.out
    jam.visible=nastar&&shape<.92&&t>.164
    jam.scale.setScalar(ease((t-.164)/.094))
    jam.position.y=.48+1.22*(1-ease((t-.1)/.19))-.4*shape
    nozzle.visible=lidah&&shape<1
    nozzle.position.set(-.91+1.91*ease(t/.48),.57+shape*1.8,0)
    const dust=ease((t-(p.id==='salju'?.71:p.id==='choconut'?.24:.42))/.17)
    const toppingProgress=p.id==='chococips'?ease((t-.31)/.2)
      :p.id==='kastengel'?ease((t-.49)/.14)
      :['choconut','thumbprint'].includes(p.id)?finish:heat+.7*dust
    sides.forEach(side=>{
      side.children.forEach((obj,i)=>{
        const added=i===0?dust:toppingProgress
        obj.visible=added>.02
        if(p.id==='chococips'){obj.scale.setScalar(.7+.3*added);obj.position.y=.085*(1-added)}
        else if(i===0){obj.position.y=(1-added)*1.42;obj.scale.setScalar(1+.28*(1-added))}
        else{
          obj.userData.rest??=obj.position.y
          obj.position.y=obj.userData.rest+(1-Math.min(1,added))*1.34
        }
      })
    })
    shadow.scale.setScalar(.83+.13*shape-.19*finish-.09*support.offset)
    shadow.material.uniforms.opacity.value=1-.4*support.offset
    sun.intensity=2+support.fire*1.7
    sun.color.setHex(0xfff5db)
    sun.color.g-=.38*support.fire;sun.color.b-=.41*support.fire
    r.render(scene,cam)
  }
  if(!r.domElement.isConnected)host.append(r.domElement)
  let lastWidth=0,lastHeight=0
  function resize(){
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h||(w===lastWidth&&h===lastHeight))return
    lastWidth=w;lastHeight=h
    // Render up to 2x on small phones, cap larger drawing buffers at 0.68 MP.
    const ratio=Math.min(devicePixelRatio,2,Math.sqrt(680000/(w*h)))
    if(r.getPixelRatio()!==ratio)r.setPixelRatio(ratio)
    if(r.domElement.width!==Math.floor(w*r.getPixelRatio())||r.domElement.height!==Math.floor(h*r.getPixelRatio()))r.setSize(w,h,false)
    cam.top=Math.max(1.84,1.84*h/w)+.08;cam.bottom=-cam.top-.03
    cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
    draw(prev)
  }
  // On a flavour change the reused canvas already has dimensions. Fit the
  // new camera before rendering instead of waiting for ResizeObserver.
  resize()
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  function release(){
    // Keep the WebGL context and shader cache alive between flavour changes.
    observer.disconnect()
    scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
  }
  return {
    draw(t){if(t!==prev){prev=t;draw(t)}},
    change(next){release();return createOven(host,next,r)},
    dispose(){release();r.dispose();r.forceContextLoss();r.domElement.remove()}
  }
}
