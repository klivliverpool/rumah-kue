import * as T from 'three'
import type {Product} from './catalog'
export const pi=Math.PI
export const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)}
// Use identical placements in the kitchen, the split model and the jar.
export function accents(p:Product){
  if(p.id==='kastengel')return Array.from({length:24},(_,i)=>({
    x:(i%2?1:-1)*(.09+.069*Math.floor(i/2)),y:.274+.013*Math.cos(i*3),
    z:.19*Math.sin(4.4*i),angle:.65*Math.sin(i*5),w:.036,h:.03,d:.09+.054*Math.sin(i*3.7)**2
  }))
  if(p.id==='chococips')return Array.from({length:14},(_,i)=>{
    const r=.25+.56*(i/13)**.7,a=i*2.4+.21
    const x=Math.cos(a)*r
    return {x:Math.sign(x)*Math.max(.11,Math.abs(x)),y:.29*(1-r*r)**.23,z:r*Math.sin(a),angle:a,w:.1,h:.088,d:.095}
  })
  return []
}
// A separate projection for the top keeps toppings fixed to the biscuit when rotated.
export function biscuit(p:Product,small=false){
  const g=new T.SphereGeometry(1,small?14:56,small?8:40)
  const pos=g.getAttribute('position')
  const uv=g.getAttribute('uv')
  const filled=p.id==='thumbprint'||p.id==='choconut'
  const flat=filled||['mente','kacang','chococips'].includes(p.id)
  const base=new T.Color(p.color)
  const colors=[]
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
      if(filled&&y>0)Y-=.2*(1-ease((r-.29)/.19))
    }else if(p.id==='salju'){
      const a=x*1.39
      X=Math.sin(a)*.94-z*.29*Math.sin(a)
      Z=-Math.cos(a)*.89+z*.38*Math.cos(a)+.46
      Y=y*.35
      u=.45+x*.16
      v=.6-z*.105
    }else if(p.id==='kastengel'){
      const edge=(n:number)=>Math.sign(n)*Math.abs(n)**.31
      X=edge(x);Y=.27*edge(y);Z=.36*edge(z)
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
    const bottom=base.clone().multiplyScalar(grain*(.7+.26*(y+1)))
    colors.push(bottom.r,bottom.g,bottom.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}
