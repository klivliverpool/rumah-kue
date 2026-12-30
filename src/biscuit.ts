import * as T from 'three'
import type {Product} from './catalog'
export const pi=Math.PI
export const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)}
// Use identical placements in the kitchen, the split model and the jar.
export function accents(p:Product){
  if(p.id==='kastengel'){
    // The paired shreds meet at the centre plane so each broken half keeps its topping.
    const strands=[[-.17,.12,.72,.55],[.015,-.085,.62,.81],[.16,.145,.79,.47],[-.06,.19,.48,.68]]
    return strands.flatMap(([z,angle,left,right],i)=>[-1,1].map(side=>{
      const length=side<0?left:right
      return {x:side*length*.5,y:.322+.006*i,z:z-side*length*.5*Math.tan(angle),
        angle,w:length*.5/Math.cos(angle),h:.014+.002*(i%2),d:.028+.005*(i%3)}
    }))
  }
  if(p.id==='chococips'){
    // Irregular dark pieces just peeking out from under a domed crust.
    return [[-.66,.28,.165,.09],[-.38,-.55,.11,.065],[.24,-.64,.15,.09],
      [.45,.08,.09,.055],[.68,.47,.128,.081],[-.2,.04,.078,.041],[.16,.41,.066,.05],
      [-.42,.69,.073,.046],[.82,-.26,.102,.063]].map(([x,z,w,d],i)=>{
        const r2=x*x+z*z
        return {x,y:.31*(1-r2)**.34-.044-.019*(i%3),z,angle:i*1.81,w,h:.098,d}
      })
  }
  return []
}
// A separate projection for the top keeps toppings fixed to the biscuit when rotated.
// The oven deforms its own vertices. Keep an untouched template for each
// product and size, then copy the buffers for independent edits and disposal.
const templates=new WeakMap<Product,Map<boolean,T.SphereGeometry>>()
// Bend one closed surface, then select triangles only after normals are shared.
// The equator is exactly on x=0 for both pieces, including the low-detail jar.
export function cashewShape(side=0,compact=false){
  const rings=compact?16:48
  const g=new T.SphereGeometry(1,compact?10:24,rings)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    const t=2*g.attributes.uv.getY(i)-1
    const a=t*1.96
    const x=pos.getX(i),z=pos.getZ(i)
    // A broad kernel with a plump end and a slightly flatter inner curve.
    const radius=.216*(1+.165*t+.033*Math.sin(8*t)) * Math.sqrt(1+t*t+t**4)
    const bend=.356-x*radius
    pos.setXYZ(i,bend*Math.sin(a),.306-.024*t*t+z*radius*.74,.05-bend*Math.cos(a))
  }
  g.computeVertexNormals()
  // Smooth the duplicated UV edges of the sphere as well.
  const n=g.attributes.normal,w=g.parameters.widthSegments
  for(let row=1;row<rings;row++){
    const first=row*(w+1),last=first+w
    const normal=new T.Vector3().fromBufferAttribute(n,first).add(new T.Vector3().fromBufferAttribute(n,last)).normalize()
    for(const i of [first,last])n.setXYZ(i,normal.x,normal.y,normal.z)
  }
  if(side){
    const half=g.index!.count/2
    g.setDrawRange(side>0?0:half,half)
  }
  return g
}

export function biscuit(p:Product,small=false){
  let variants=templates.get(p)
  if(!variants){variants=new Map();templates.set(p,variants)}
  let model=variants.get(small)
  if(!model){model=shape(p,small);variants.set(small,model)}
  return Object.assign(new T.BufferGeometry().copy(model),{parameters:model.parameters})
}
function shape(p:Product,small:boolean){
  // The Mente silhouette needs a sample on the centre line even at jar scale.
  const segments=small?(['mente','kacang'].includes(p.id)?16:14):56
  const g=new T.SphereGeometry(1,segments,small?8:40)
  const pos=g.getAttribute('position')
  const uv=g.getAttribute('uv')
  const filled=p.id==='thumbprint'||p.id==='choconut'
  const flat=filled||['mente','kacang','chococips'].includes(p.id)
  const base=new T.Color(p.color)
  const colors=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const r=Math.hypot(x,z)
    const irregular=.016*Math.sin(5*x+4*z)*Math.sin(3*y-2*x)+.013*Math.sin(9*z-2*y)
    const rough=1+irregular+(p.id==='nastar'?.58:1)*(.011*Math.sin(22*x+6*z)*Math.cos(17*y-4*x)+.014*Math.cos(13*z+9*x))
    let X=x,Y=y,Z=z
    let u=.5+x*.397,v=.5-z*.397
    if(flat){
      const thick=filled?.46:.29
      Y=Math.sign(y)*Math.pow(Math.abs(y),.46)*thick
      // The owner's Mente has a gently concave inner edge under the cashew.
      if(p.id==='mente'&&z>0)Z=z*(1-.54*Math.exp(-5*x*x))
      if(p.id==='kacang'&&z>0)Z=z*(1-.78*Math.exp(-3*x*x))
      if(p.id==='chococips'){
        Y=y>0?.31*y**.68:-.205*Math.abs(y)**.43
        X*=1+.029*Math.sin(z*7);Z*=.97+.022*Math.cos(x*8)
      }
      if(filled&&y>0)Y-=.2*(1-ease((r-.29)/.19))
    }else if(p.id==='salju'){
      const a=x*1.39
      X=Math.sin(a)*.94-z*.29*Math.sin(a)
      Z=-Math.cos(a)*.89+z*.38*Math.cos(a)+.46
      Y=y*.35
      u=.45+x*.16
      v=.6-z*.105
    }else if(p.id==='kastengel'){
      const edge=(n:number,k:number)=>Math.abs(n)<1e-6?0:Math.sign(n)*Math.abs(n)**k
      const radial=Math.sqrt(Math.max(0,1-y*y))
      const profile=radial>.0001?radial**.29:0
      X=profile*edge(x/(radial||1),.54)
      Z=.43*profile*edge(z/(radial||1),.54)
      Y=.322*edge(y,.3)
      if(y>0)Y+=.008*Math.sin(X*7+Z*4)
    }else if(p.id==='lidah'){
      Y=.116*y
      Z=.32*z
      u=.5+x*.39+z*.099
      v=.5+x*.39-z*.099
    }else{
      Y=Math.max(-.69,y*.92)
      if(p.id==='nastar')Y*=.91
    }
    pos.setXYZ(i,X*rough,Y*rough,Z*rough)
    uv.setXY(i,u,v)
    const grain=.95+.05*Math.sin(93*x+55*y+137*z)
    const shade=grain*(.7+.26*(y+1))
    colors[3*i]=base.r*shade
    colors[3*i+1]=base.g*shade
    colors[3*i+2]=base.b*shade
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}
