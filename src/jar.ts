import * as T from 'three'
import {pi} from './biscuit'
import {fillJar} from './stack'
import {wrapping} from './packaging'
import {makePastry} from './pastry'
import type {Product} from './catalog'

// A single pass gives the clear wall two soft window reflections, no refraction buffer.
function finish(metal:boolean,satin=false){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:metal,
    uniforms:{satin:{value:satin?1:0},alpha:{value:1},gold:{value:metal?1:0}},
    vertexShader:`varying vec3 n;varying vec2 st;
      void main(){st=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;varying vec2 st;uniform float alpha,gold,satin;
    void main(){
      vec3 N=normalize(n);
      float edge=pow(1.-abs(N.z),2.);
      float light=pow(max(0.,1.-abs(N.x+.58)),16.)+.7*pow(max(0.,1.-abs(N.x-.79)),20.);
      if(gold>.5){
        float brushed=fract(sin(dot(floor(st*vec2(790.,173.)),vec2(17.1,39.7)))*921.77)-.5;
        float ridge=sin(st.x*854.513)*.073+brushed*.048;
        vec3 c=vec3(.84,.5,.18)*(.67+.3*N.y+ridge+.18*sin(N.x*12.))+light*.42;
        if(satin>.5)c=vec3(.84,.5,.18)*(.72+.12*cos(4.*N.x+.5)-.12*N.x+.03*brushed)+light*.22;
        if(N.y>.8){
          vec2 p=st-.5;
          float r=length(p)*2.;
          float gleam=sin(atan(p.y,p.x)*2.-.4);
          float polish=(1.-satin)*sin(r*585.)*.014+brushed*.028;
          float groove=smoothstep(.78,.798,r)-smoothstep(.798,.828,r);
          c=vec3(.90,.55,.22)*(.82+polish+.14*gleam+.042*gleam*gleam-.18*groove+.07*smoothstep(.81,.86,r));
        }
        gl_FragColor=vec4(c,alpha);
      }else{
        float rim=smoothstep(.68,1.,edge);
        gl_FragColor=vec4(mix(vec3(1.,.98,.91),vec3(.31,.18,.08),rim),
          alpha*(.012+.59*edge+.21*light+.039*pow(abs(2.*st.y-1.),12.)));
      }
      #include <colorspace_fragment>
    }`
  })
}


export function lightJar(scene:T.Scene){
  scene.add(new T.HemisphereLight(0xfff8e9,0xffddaa,1.9))
  const sun=new T.DirectionalLight(0xfff5db,2)
  sun.position.set(-3,6,3);scene.add(sun)
}
export function makeJar(scene:T.Scene,p:Product,schedule:()=>void,ready:()=>void,compact=false){
  const jar=new T.Group(), lid=new T.Group()
  scene.add(jar)
  jar.add(lid)
  const body=finish(false), gold=finish(true,['kastengel','chococips','mente','choconut','kacang'].includes(p.id))
  function cylinder(radius:number,height:number,y:number,material:T.Material,parent:T.Group){
    const part=new T.Mesh(new T.CylinderGeometry(radius,radius,height,80,1,parent!==lid),material)
    part.position.y=y
    parent.add(part)
    return part
  }
  const shadow=new T.Mesh(new T.PlaneGeometry(4,4),new T.ShaderMaterial({
    uniforms:{strength:{value:1}},
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float strength;void main(){
      float falloff=1.-smoothstep(.19,.5,length(v-.5));
      gl_FragColor=vec4(.24,.11,.03,falloff*strength*.36);
    }`
  }))
  shadow.rotation.x=-pi/2;shadow.position.set(.09,-1.11,-.1);jar.add(shadow)
  const backing=new T.MeshBasicMaterial({color:p.color,side:T.BackSide}) // shaded inner wall
  backing.color.multiplyScalar(.24)
  cylinder(1.226,2.08,0,backing,jar)
  const base=new T.Mesh(new T.CylinderGeometry(1.221,1.198,.048,80),
    new T.ShaderMaterial({
      vertexShader:`varying vec2 foot;void main(){
        foot=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`varying vec2 foot;void main(){
        float light=smoothstep(.95,1.23,length(foot));
        gl_FragColor=vec4(mix(vec3(.058,.012,.002),vec3(.51,.239,.084),light*light),1.);
        #include <colorspace_fragment>
      }`
    }))
  base.position.y=-1.046
  jar.add(base)
  const wall=cylinder(1.24,2.12,0,body,jar)
  wall.renderOrder=2
  const cap=cylinder(1.255,.296,0,gold,lid)
  cap.renderOrder=4
  const trim=new T.MeshStandardMaterial({color:0xffc477,roughness:.31,metalness:.38,transparent:true})
  const rim=new T.MeshStandardMaterial({color:0xd7b388,metalness:.42,roughness:.15,transparent:true,opacity:.84})
  function ring(parent:T.Group,radius:number,y:number,width:number,material:T.Material){
    const part=new T.Mesh(new T.TorusGeometry(radius,width,6,72),material)
    part.rotation.x=pi/2;part.position.y=y;part.renderOrder=5;parent.add(part)
  }
  ring(lid,1.23,.144,.033,trim);ring(lid,1.23,-.141,.034,trim)
  for(const y of [1.05,.984,-1.027])ring(jar,1.222,y,.022,rim)
  const mark=wrapping(p,ready,compact)
  const band=new T.Mesh(new T.CylinderGeometry(1.243,1.243,.94,112,1,true,-pi,2*pi),
    new T.MeshStandardMaterial({map:mark,roughness:.83}))
  band.position.y=-.035
  jar.add(band)

  const material=makePastry(p,schedule)
  jar.add(fillJar(p,material,compact))

  return {jar,lid,shadow,gold,trim,mark,material}
}
