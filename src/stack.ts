import * as T from 'three'
import {accents,biscuit,pi} from './biscuit'
import type {Product} from './catalog'

// Fit pieces inside the clear wall (inner radius 1.22). The rings are staggered
// between layers. A repeatable seed also keeps the catalogue renders in sync.
function jarCashew(){
  const curve=new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>{
    const angle=(i-6)*.33
    return new T.Vector3(.344*Math.sin(angle),.318-.016*Math.abs(angle),.055-.32*Math.cos(angle))
  }))
  const g=new T.SphereGeometry(1,8,14)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    const t=(pos.getY(i)+1)/2
    const centre=curve.getPointAt(t),dir=curve.getTangentAt(t)
    const r=.153*(.82+.36*t)
    const x=pos.getX(i)*r,z=pos.getZ(i)*r
    const width=Math.pow(Math.max(.00001,4*t*(1-t)),-.31)
    pos.setXYZ(i,centre.x-dir.z*x*width,centre.y+z*width*.94,centre.z+dir.x*x*width)
  }
  g.computeVertexNormals()
  return g
}

export function fillJar(p:Product,material:T.ShaderMaterial,compact=false){
  const root=new T.Group()
  let seed=748
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const jitter=()=>random()-.5
  const upright=p.id==='lidah',nut=p.id==='choconut',thumb=p.id==='thumbprint'
  const withNut=p.id==='mente'||p.id==='kacang'
  const extras=accents(p)
  const layers=upright?1:p.id==='kastengel'?8:withNut||extras.length?9:thumb||nut?6:p.id==='salju'?8:4
  const rings=upright?[[39,.91],[17,.39]]:[[9,.906],[3,.347]]
  const count=layers*rings.reduce((n,[number])=>n+number,0)
  const dough=new T.InstancedMesh(biscuit(p,true),material,count)
  const piece=new T.Object3D(),bits=new T.Object3D(),transform=new T.Matrix4()
  root.add(dough)
  // Separate lightweight batches for raised chocolate centres and chopped nuts.
  const chocolate=nut||thumb?new T.InstancedMesh(new T.SphereGeometry(1,12,7),
    new T.MeshStandardMaterial({color:0x572411,roughness:.35}),count):null
  const nutsPerCookie=nut?(compact?24:40):withNut?1:extras.length
  const nuts=nutsPerCookie?new T.InstancedMesh(p.id==='mente'?jarCashew():p.id==='kacang'?new T.SphereGeometry(1,10,6):extras.length&&p.id==='kastengel'?new T.BoxGeometry(2,2,2):new T.IcosahedronGeometry(1,0),
    new T.MeshStandardMaterial({roughness:.86}),count*nutsPerCookie):null
  if(chocolate)root.add(chocolate)
  if(nuts)root.add(nuts)
  let n=0,crumb=0
  const toasted=new T.Color(0xfac16e)
  for(let j=0;j<layers;j++){
    const pitch=2.03/layers
    for(const [number,radius] of rings){
      // The centre below the top two rows is occluded by the paper and outer ring.
      if(radius<.5&&j<layers-2)continue
      for(let k=0;k<number;k++){
        const a=k*2*pi/number+j*.35+.12+(radius<.5?pi/9:0)+jitter()*.036
        const r=radius+jitter()*.032
        const y=upright?-.012:layers===4&&j===0?-.81:-1.025+pitch*(j+.5)
        piece.position.set(Math.sin(a)*r,y+pitch*.092*jitter(),Math.cos(a)*r)
        if(upright){
          piece.rotation.set(.042*jitter(),a+.18+.22*jitter(),pi/2+.025*jitter(),'YXZ')
          piece.scale.set(1.012+.008*jitter(),.593,.866)
        }else{
          const lean=layers===4?(j===0?.12:.38)+.45*jitter():.085+.154*jitter()
          const width=(nut?.278:.298)+.019*jitter()
          piece.rotation.set(lean,a+(p.id==='salju'?pi:.0),.21*jitter(),'YXZ')
          piece.scale.set(width,p.id==='salju'?.335:layers===4?.318:width,width)
        }
        piece.updateMatrix()
        dough.setMatrixAt(n,piece.matrix)
        if(chocolate){
          bits.position.set(0,.36,0)
          bits.scale.set(.46,.14,.46)
          bits.rotation.set(0,0,0)
          bits.updateMatrix()
          chocolate.setMatrixAt(n,transform.multiplyMatrices(piece.matrix,bits.matrix))
        }
        if(nuts){
          for(let h=0;h<nutsPerCookie;h++){
            if(extras.length){
              const {x,y,z,w,h:height,d,angle}=extras[h]
              bits.position.set(x,y,z);bits.scale.set(w,height,d);bits.rotation.set(0,angle,0)
            }else if(nut){
              const theta=h*2.39996+.48*jitter()
              const v=.78-1.1*(h+.5)/nutsPerCookie,rad=Math.sqrt(1-v*v)
              bits.position.set(Math.sin(theta)*rad*.97,Math.sign(v)*Math.abs(v)**.46*.45,Math.cos(theta)*rad*.97)
              const scale=.091+.062*jitter()
              bits.scale.set(scale*(1.21+.47*jitter()),scale*(.98+.43*jitter()),scale*.89)
              bits.rotation.set(random()*pi,random()*pi,random()*pi)
            }else if(p.id==='kacang'){
              bits.position.set(0,.293,-.22)
              bits.rotation.set(0,0,0)
              bits.scale.set(.53,.052,.224)
            }else{
              bits.position.set(0,0,0)
              bits.rotation.set(0,0,0)
              bits.scale.setScalar(1)
            }
            bits.updateMatrix()
            nuts.setMatrixAt(crumb,transform.multiplyMatrices(piece.matrix,bits.matrix))
            nuts.setColorAt(crumb++,toasted.setHex(p.id==='chococips'?0x35222a:p.id==='kastengel'?0xffefbc:p.id==='kacang'?0xffe7ce:withNut?0xffedc1:0xf6bc6d).multiplyScalar(.83+jitter()*.54))
          }
        }
        n++
      }
    }
  }
  dough.count=n
  if(chocolate)chocolate.count=n
  if(nuts)nuts.count=crumb
  return root
}
