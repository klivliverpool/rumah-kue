import * as T from 'three'
import {registerHooks} from 'node:module'
import sharp from 'sharp'
registerHooks({resolve(s,c,next){return next(s.startsWith('./')&&!s.endsWith('.ts')&&!s.endsWith('.json')&&c.parentURL?.endsWith('.ts')?s+'.ts':s,c)}})
const {products}=await import('../src/catalog.ts')
const {biscuit}=await import('../src/biscuit.ts')
const {toppings}=await import('../src/crumbs.ts')
const {fillJar}=await import('../src/stack.ts')
// Offline orthographic rasterizer for the two new cookies. Project the same
// instanced meshes as the interactive viewer and keep the nearest fragment.
const dir='public/img/'
const clamp=n=>Math.min(255,Math.max(0,Math.round(n)))
function render(group,w,h,slope,unit,y0,cheese){
  const result=Buffer.alloc(w*h*4),depth=new Float32Array(w*h).fill(-100)
  const view=new T.Matrix4().makeRotationX(slope)
  group.updateMatrixWorld(true)
  group.traverse(o=>{
    if(!o.isMesh||!o.visible)return
    const g=o.geometry,{position:v,normal:n}=g.attributes,idx=g.index
    for(let instance=0;instance<(o.isInstancedMesh?o.count:1);instance++){
      let world=view.clone().multiply(o.matrixWorld)
      const color=o.material.color.clone()
      if(o.isInstancedMesh){
        const m=new T.Matrix4();o.getMatrixAt(instance,m);world.multiply(m)
        if(o.instanceColor)o.getColorAt(instance,color)
      }
      color.convertLinearToSRGB()
      const normal=new T.Matrix3().getNormalMatrix(world)
      const vertices=Array.from({length:v.count},(_,i)=>{
        const a=new T.Vector3().fromBufferAttribute(v,i).applyMatrix4(world)
        const b=new T.Vector3().fromBufferAttribute(n,i).applyMatrix3(normal).normalize()
        const l=Math.max(0,.74*b.y-.43*b.x+.52*b.z)
        return [w*.5+a.x*unit,y0-a.y*unit,a.z,.51+.56*l+.06*b.y+.1*b.z,Math.pow(l,22)*12,v.getY(i),v.getX(i),v.getZ(i)]
      })
      for(let f=0;f<(idx?.count??v.count);f+=3){
        const [A,B,C]=[0,1,2].map(i=>vertices[idx?idx.getX(f+i):f+i])
        const x1=B[0]-A[0],x2=C[0]-A[0],y1=B[1]-A[1],y2=C[1]-A[1],den=x1*y2-x2*y1
        if(den>=-1e-7)continue
        const endX=Math.min(w,Math.ceil(Math.max(A[0],B[0],C[0]))),endY=Math.min(h,Math.ceil(Math.max(A[1],B[1],C[1])))
        for(let y=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1])));y<endY;y++)
        for(let x=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0])));x<endX;x++){
          const dx=x-A[0],dy=y-A[1],u=(dx*y2-dy*x2)/den,t=(x1*dy-y1*dx)/den,r=1-u-t
          if(Math.min(r,u,t)<-.00001)continue
          const z=r*A[2]+u*B[2]+t*C[2],i=y*w+x
          if(z<depth[i])continue
          depth[i]=z
          // A repeating sine pattern aliases into diagonal stripes at phone sizes.
          const hash=(x,y)=>{
            let h=Math.imul(x,1597334677)^Math.imul(y,3812015801)
            h=Math.imul(h^(h>>>16),0x45d9f3b)
            return ((h^(h>>>16))>>>0)/2147483648-1
          }
          const grain=hash(x,y),pores=hash(x>>1,y>>1)
          const l=r*A[3]+u*B[3]+t*C[3]+.095*grain+.039*pores+.029*hash(x>>2,y>>2)
          const b=(A[4]*r+B[4]*u+C[4]*t)*(o.material.roughness<.5?7:.8)
          const pt=k=>r*A[k]+u*B[k]+t*C[k]
          const crust=o.material.vertexColors
          const top=cheese&&crust&&pt(5)>.28+.012*grain&&Math.abs(pt(6))**3.6+Math.abs(pt(7)/.43)**3.6<.74+.08*pores
          const gloss=top?Math.max(0,pores+.2*grain)**5*32:0
          const tone=top?[255,172,20]:[255*color.r,255*color.g,255*color.b]
          const toast=crust&&!cheese?Math.min(1,.82+.9*pt(5)):1
          result.set([...tone.map(c=>clamp(c*(top?.98+.03*grain+.036*pores:l)*toast+b+gloss)),255],4*i)
        }
      }
    }
  })
  return result
}
const logo=await sharp(dir+'logo.webp').resize(139,119).ensureAlpha().raw().toBuffer()
const palette={kastengel:['#48240d','#92511a'],chococips:['#231c26','#543744']}
for(const p of products.filter(p=>['kastengel','chococips'].includes(p.id))){
  const cheese=p.id==='kastengel'
  const material=new T.MeshStandardMaterial({color:p.color,roughness:.85,vertexColors:true})
  const root=new T.Group()
  root.add(new T.Mesh(biscuit(p),material),toppings(p,1,726),toppings(p,-1,726))
  root.rotation.y=cheese?.35:-.32
  const img=render(root,800,800,cheese?.88:1.02,350,412,cheese)
  const pic=sharp(img,{raw:{width:800,height:800,channels:4}})
  await pic.clone().webp({quality:90}).toFile(dir+p.id+'.webp')
  await pic.clone().resize(156).webp({quality:88}).toFile(dir+'mini-'+p.id+'.webp')
  // Composite at 2x, then downsample the complete jar and its alpha mask.
  const S=2,w=620*S,h=715*S
  const buf=render(fillJar(p,material),w,h,.207,220*S,345*S,cheese)
  const [deep,light]=palette[p.id].map(c=>new T.Color(c).convertLinearToSRGB().toArray().map(x=>255*x))
  const text=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="540" height="82"><text x="270" y="61" font-family="Georgia,serif" font-style="italic" font-size="49" fill="#ffefcf" text-anchor="middle">'+p.name+'</text></svg>')).ensureAlpha().raw().toBuffer()
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){
    const y=Y/S,x=X/S
    const i=Y*w+X,j=i*4,t=(x-310)/274,c=Math.sqrt(Math.max(0,1-t*t)),v=y-345-56*c,light1=Math.pow(1-Math.abs(t+.58)/2,32)+.7*Math.pow(1-Math.abs(t-.79)/2,40)
    const mix=(col,f=1)=>{for(let k=0;k<3;k++)buf[j+k]=clamp(buf[j+k]*(1-f)+col[k]*f);buf[j+3]=255}
    if(y>210&&(Math.abs(t)>1||v>=205)){buf[j+3]=0;continue}
    if(Math.abs(t)<=1&&y>116&&v<205){
      if(!buf[j+3])mix([110,68,39])
      if(Math.abs(t)>.76)mix([160,117,75],.22*(Math.abs(t)-.76)/.24)
      mix([255,246,225],.03+.21*light1+.49*Math.pow(t,6))
      if(v>193||Math.abs(t)>.985)mix([236,190,142],.4+.44*Math.min(1,Math.max(0,(v-193)/12)))
      if(Math.abs(v)<=102){
        const k=.85*Math.cos(v*.015)
        mix(deep.map((a,i)=>a*(1-k)+k*light[i]+4*light1))
        if(Math.abs(Math.abs(v)-96)<1.45)mix([226,180,111])
        const lx=Math.floor(x)-241,ly=Math.round(v+94)
        if(lx>=0&&lx<139&&ly>=0&&ly<101+8*((lx-69)/69)**2){
          const a=(ly*139+lx)*4;mix(logo.subarray(a,a+3),logo[a+3]/255)
        }
        const tx=Math.floor(x)-40,ty=Math.round(v-5)
        if(tx>=0&&tx<540&&ty>=0&&ty<82){const a=4*(ty*540+tx);mix(text.subarray(a,a+3),text[a+3]/255)}
        if(Math.abs(Math.abs(x-310)-118)<5&&Math.abs(v+29)+1.6*Math.abs(Math.abs(x-310)-118)<8)mix([255,235,182])
      }
    }
    const q=(x-310)/278,edge=Math.sqrt(Math.max(0,1-q*q)),b=y-81-58*edge
    if(Math.abs(q)<1&&b>=0&&b<72){
      const l=.88+.072*Math.cos(4*t+.5)+.14*light1-.09*t+.06*Math.exp(-((b-6)**2)/35)
      mix([232*l,183*l,117*l])
      if(b>56)mix([155,91,38],.43+.19*Math.cos((b-64)*.4))
    }
    const r=Math.hypot(q,(y-81)/59)
    if(r<1){
      const l=.955+.068*Math.sin(2*Math.atan2(y-81,x-310)-.4)-.065*Math.exp(-((r-.796)**2)*1800)
      mix([247*l,202*l,141*l])
      if(r>.949)mix([185,117,45],.54+.35*Math.cos((r-1)*63))
    }
  }
  const jar=sharp(buf,{raw:{width:w,height:h,channels:4}})
  await jar.clone().resize(620).webp({quality:91}).toFile(dir+'cover-'+p.id+'.webp')
  await jar.clone().resize(300).webp({quality:88}).toFile(dir+'thumb-'+p.id+'.webp')
  console.log(p.id)
}
