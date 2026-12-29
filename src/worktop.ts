import * as T from 'three'
import {ease,pi} from './biscuit'
import type {Product} from './catalog'

// Three supports move underneath the biscuit in response to scroll.
// All meshes stay resident while scrolling, including when reversing direction.
export function worktop(scene:T.Scene,plate:T.Group,p:Product){
  const board=new T.Mesh(new T.CylinderGeometry(1.54,1.56,.145,80),new T.ShaderMaterial({
    vertexShader:`varying vec3 q;varying vec3 n;
      void main(){q=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 q;varying vec3 n;
      void main(){
        float edge=length(q.xz);
        float plank=q.z+.034*sin(q.x*3.+sin(q.z*5.))+.018*sin(q.x*5.+q.z);
        float grain=.018*sin(plank*230.)+.026*sin(plank*104.)+.056*cos(plank*21.);
        float tint=.79+grain+.085*sin(5.*plank);
        float notch=smoothstep(1.37,1.393,edge)-smoothstep(1.393,1.412,edge);
        vec3 c=vec3(.64,.322,.117)*(tint-.27*notch)*(.71+.37*n.y-.15*n.x);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }))
  board.rotation.y=.29
  board.position.y=-.88
  const pan=new T.Group()
  const metal=new T.MeshStandardMaterial({color:0x988679,roughness:.53,metalness:.28})
  function rounded(w:number,h:number,r:number,depth:number,mat:T.Material){
    // A beveled rectangle only needs a short strip around the perimeter.
    const g=new T.CylinderGeometry(1,1,depth,36,1,false,pi/36)
    const points=g.getAttribute('position')
    for(let i=0;i<points.count;i++){
      const x=points.getX(i),z=points.getZ(i)
      points.setXYZ(i,x*r+Math.sign(x)*(w-r),points.getY(i)+depth/2,z*r+Math.sign(z)*(h-r))
    }
    const m=new T.Mesh(g,mat)
    pan.add(m)
    return m
  }
  rounded(1.49,1.22,.2,.115,metal).position.y=-.94
  const paper=new T.MeshStandardMaterial({color:0xffefc4,roughness:1})
  rounded(1.38,1.12,.14,.022,paper).position.y=-.824
  for(const s of [-1,1]){
    const rail=new T.Mesh(new T.BoxGeometry(.046,.135,2.14),metal)
    rail.position.set(1.462*s,-.785,0)
    pan.add(rail)
    const lip=new T.Mesh(new T.BoxGeometry(2.68,.135,.046),metal)
    lip.position.set(0,-.785,1.193*s)
    pan.add(lip)
  }
  const glow=new T.Mesh(new T.PlaneGeometry(4.8,3.9),new T.ShaderMaterial({
    depthWrite:false,transparent:true,uniforms:{heat:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float heat;void main(){
      float d=length((v-.5)*vec2(1.12,1.));
      gl_FragColor=vec4(.99,.36,.028,.63*heat*(1.-smoothstep(.15,.5,d)));
    }`
  }))
  glow.rotation.x=-.76
  glow.position.set(0,-1.7,-1.8)
  scene.add(board,pan,glow)
  const late=['mente','kacang','palm','kastengel','chococips'].includes(p.id)
  const start=late?.54:.37
  const end=late?.785:.677
  return (t:number)=>{
    const into=ease((t-start)/.146)
    const out=ease((t-end)/.139)
    const fire=Math.sin(pi*ease((t-start-.045)/(end-start+.09)))
    board.position.x=-4*into
    board.visible=into<1
    pan.position.x=4.4*(1-into-out)
    pan.rotation.y=.14-.28*into+.26*out
    pan.visible=into>0&&out<1
    paper.color.setRGB(1,.83-.29*fire,.57-.33*fire)
    plate.visible=out>0
    plate.position.x=4.3*(1-out)
    glow.visible=fire>.002
    glow.material.uniforms.heat.value=fire
    const lift=Math.sin(pi*into)+Math.sin(pi*out)
    const fall=.85*(1-ease(t/.115))-.065*Math.sin(pi*ease((t-.085)/.079))
    return {offset:fall+lift*.36,out,fire}
  }
}
