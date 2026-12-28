import * as T from 'three'
import type {Product} from './catalog'
export const pi=Math.PI
export const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)}
// A separate projection for the top keeps toppings fixed to the biscuit when rotated.
export function biscuit(p:Product,small=false){
  const g=new T.SphereGeometry(1,small?14:56,small?8:40)
  const pos=g.getAttribute('position')
  const uv=g.getAttribute('uv')
  const flat=['mente','kacang','thumbprint'].includes(p.id)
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
      const thick=p.id==='thumbprint'?.46:.29
      Y=Math.sign(y)*Math.pow(Math.abs(y),.46)*thick
      if(p.id==='thumbprint'&&y>0)Y-=.2*(1-ease((r-.29)/.19))
    }else if(p.id==='salju'){
      const a=x*1.39
      X=Math.sin(a)*.94-z*.29*Math.sin(a)
      Z=-Math.cos(a)*.89+z*.38*Math.cos(a)+.46
      Y=y*.35
      u=.45+x*.16
      v=.6-z*.105
    }else if(p.id==='choconut'){
      Y=y*.78-.13*(1-ease(r/.5))*Math.max(y,0)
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
