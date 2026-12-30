import * as T from 'three'
import {accents} from './biscuit'
import type {Product} from './catalog'

// Build geometry once, then share the buffers across the floating biscuits.
export function toppings(p:Product,side:number,seed:number){
  const root=new T.Group()
  let state=seed
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const nut=p.id==='choconut'
  const sugar=p.id==='salju'
  const palm=p.id==='palm'
  const count=nut?249:sugar?590:palm?475:p.id==='thumbprint'?240:0
  const bits=new T.DodecahedronGeometry(1,0)
  const verts=bits.getAttribute('position')
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i)
    const irregular=1+.118*Math.sin(x*5+z*5)*Math.cos(y*7)
    verts.setXYZ(i,x*irregular,Math.max(-.71,y*irregular),z*irregular)
  }
  bits.computeVertexNormals()
  const fragment=new T.MeshStandardMaterial({roughness:.95})
  // Local coordinates ensure the porous nut surface moves with the geometry.
  fragment.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 chunk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nchunk=position;')
    s.fragmentShader='varying vec3 chunk;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 grain=fract(floor(chunk*17.)*.1031);
      grain+=dot(grain,grain.zxy+33.33);
      float fiber=fract((grain.x+grain.y)*grain.z);
      diffuseColor.rgb*=.67+.29*fiber+.12*sin(6.*chunk.y+5.*chunk.z);
    `)
  }
  const specs=new T.InstancedMesh(bits,fragment,count)
  const matrix=new T.Object3D()
  let drawn=0
  for(let i=0;i<count;i++){
    const a=(i*2.39996+rand()*.28)
    const y=1-2*(i+.5)/count,r=Math.sqrt(1-y*y)
    const x=Math.cos(a)*r,z=Math.sin(a)*r
    if(x*side<(nut?.103:p.id==='thumbprint'?.053:.018))continue
    let X=x,Y=y,Z=z
    if(nut){
      if(y<-.36||r<.59)continue
      Y=Math.sign(y)*Math.pow(Math.abs(y),.46)*.46
    }else if(sugar){
      const bend=x*1.39
      X=(.94-z*.29)*Math.sin(bend)
      Z=.46-(.89-z*.38)*Math.cos(bend)
      Y*=.35
    }else if(palm||p.id==='nastar'){
      if(y<-.73)continue
      Y*=palm?.92:.89
    }else if(p.id==='lidah'){
      Y*=.116;Z*=.32
    }else{
      if(r<.53&&y>0)continue
      Y=Math.sign(y)*Math.pow(Math.abs(y),.46)*(p.id==='thumbprint'?.46:.29)
    }
    const scale=(nut?.092:sugar?.017:palm?.033:p.id==='thumbprint'?.064:.018)*(.45+.68*rand())
    const inset=nut?.969:palm||sugar||p.id==='thumbprint'?.995:.997
    matrix.position.set(X*inset,Y*inset,Z*inset)
    matrix.rotation.set(rand()*6,rand()*6,rand()*6)
    matrix.scale.set(scale*(.93+.58*rand()),scale*(.57+rand()*.47),scale*(.6+.45*rand()))
    matrix.updateMatrix()
    specs.setMatrixAt(drawn,matrix.matrix)
    const color=new T.Color(nut?'#e6b872':sugar?'#fffdf8':palm?'#d9954b':p.color)
    specs.setColorAt(drawn++,color.multiplyScalar(.52+rand()*.78))
  }
  specs.count=drawn
  root.add(specs)
  const extras=accents(p).filter(v=>v.x*side>0)
  if(extras.length){
    const cheese=p.id==='kastengel'
    const shape=cheese?new T.SphereGeometry(1,12,16):new T.SphereGeometry(1,12,8)
    if(cheese){
      const vertices=shape.attributes.position
      for(let i=0;i<vertices.count;i++){
        // A curved shred with soft, slightly tapered edges, resting on the wash.
        const u=vertices.getY(i),v=vertices.getX(i),w=vertices.getZ(i)
        const round=(n:number)=>Math.sign(n)*Math.pow(Math.abs(n),.52)
        vertices.setXYZ(i,round(u),-round(v)+.38*Math.sin(u*3.1),round(w)+.24*Math.cos(u*4.4))
      }
      shape.computeVertexNormals()
    }
    const topping=new T.InstancedMesh(shape,new T.MeshStandardMaterial({roughness:cheese?.73:.43}),extras.length)
    extras.forEach(({x,y,z,w,h,d,angle},i)=>{
      matrix.position.set(x,y,z);matrix.rotation.set(cheese?.06*Math.cos(i):.12,angle,cheese?0:.14*Math.sin(i))
      matrix.scale.set(w,h,d);matrix.updateMatrix()
      topping.setMatrixAt(i,matrix.matrix)
      topping.setColorAt(i,new T.Color(cheese?0xffe3a1:0x35222a).multiplyScalar(.84+.22*rand()))
    })
    root.add(topping)
  }
  if(p.id==='kacang'){
    // Two touching hemispheres read as one thin slice until the cookie splits.
    const slice=new T.SphereGeometry(1,16,12,side*Math.PI/2,Math.PI)
    const mat=new T.MeshStandardMaterial({color:0xffe7ce,roughness:.71,side:T.DoubleSide})
    const half=new T.Mesh(slice,mat)
    half.scale.set(.53,.052,.224)
    half.position.set(0,.293,-.22)
    const cap=new T.Mesh(new T.CircleGeometry(1,24),mat)
    cap.rotation.y=side*Math.PI/2
    half.add(cap)
    root.add(half)
  }
  if(p.id==='mente'){
    const path=new T.CatmullRomCurve3(Array.from({length:12},(_,i)=>{
      const t=i/11*1.98
      return new T.Vector3(side*.344*Math.sin(t),.318-.016*t,.055-.32*Math.cos(t))
    }))
    // Slightly toasted, rounded ends. Keep each half attached when the biscuit opens.
    const cashewMat=new T.MeshStandardMaterial({color:0xffedc1,roughness:.56})
    cashewMat.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 kernel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkernel=position;')
      shader.fragmentShader='varying vec3 kernel;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 cell=fract(floor(kernel*96.)*.1031);
        cell+=dot(cell,cell.yzx+33.33);
        float fleck=fract((cell.x+cell.y)*cell.z);
        float fold=sin(88.*length(kernel.xz-vec2(0.,.055))+2.*sin(kernel.y*30.));
        float toast=smoothstep(.57,1.,.55*fleck+.24*fold+.28*sin(26.*kernel.z));
        diffuseColor.rgb*=mix(vec3(.98),vec3(.81,.53,.27),toast)*(.93+.09*fleck+.035*fold);
      `)
    }
    const tube=new T.TubeGeometry(path,24,.153,14,false)
    const pos=tube.attributes.position
    for(let i=0;i<pos.count;i++){
      const t=tube.attributes.uv.getX(i)
      const centre=path.getPointAt(t)
      const point=new T.Vector3().fromBufferAttribute(pos,i)
      const taper=1+side*.18*t+.044*Math.sin(13*t)*Math.sin(Math.PI*t)
      point.sub(centre).multiplyScalar(taper).add(centre)
      pos.setXYZ(i,point.x,point.y,point.z)
    }
    tube.computeVertexNormals()
    const cashew=new T.Mesh(tube,cashewMat)
    const end=new T.Mesh(new T.SphereGeometry(.153*(1+side*.18),14,10),cashewMat)
    end.position.copy(path.getPoint(1))
    const cap=new T.Mesh(new T.CircleGeometry(.153,16),cashewMat)
    cap.position.copy(path.getPoint(0))
    cap.rotation.y=-side*Math.PI/2
    const half=new T.Group()
    half.add(cashew,end,cap)
    half.scale.y=.94
    root.add(half)
  }
  if(nut||p.id==='thumbprint'){
    const cream=new T.SphereGeometry(1,32,20,side===1?Math.PI/2:-Math.PI/2,Math.PI)
    const position=cream.getAttribute('position')
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),z=position.getZ(i),y=position.getY(i)
      const swirl=.12*Math.sin(11*Math.hypot(x,z)+2*Math.atan2(z,x))*(1-y*y)
      position.setY(i,y+Math.max(0,y)*(swirl+.26*y**10))
    }
    cream.computeVertexNormals()
    const chip=new T.Mesh(cream,new T.MeshStandardMaterial({color:0x512011,roughness:.34,side:T.DoubleSide}))
    chip.scale.set(.46,.135,.46)
    chip.position.y=.36
    root.add(chip)
    const center=new T.Mesh(new T.CircleGeometry(1,36),chip.material)
    center.rotation.y=Math.PI/2
    center.scale.set(chip.scale.z,chip.scale.y,1)
    center.position.copy(chip.position)
    center.position.x=side*.001
    root.add(center)
  }
  return root
}

// The vertical meridian of the actual deformed sphere is the cut profile.
export function crossSection(shape:T.BufferGeometry & Pick<T.SphereGeometry,'parameters'>,p:Product){
  const {widthSegments:w,heightSegments:h}=shape.parameters
  const pos=shape.getAttribute('position')
  const points:T.Vector2[]=[]
  for(let j=0;j<2;j++)for(let k=0;k<h;k++){
    const i=(j===0?k:h-k)*(w+1)+(j===0?w/4:3*w/4)
    points.push(new T.Vector2(-pos.getZ(i),pos.getY(i)))
  }
  // Interpolate across each horizontal slice, keeping its two rim vertices fixed.
  const vertices:number[]=[],faces:number[]=[]
  const columns=40
  for(let row=0;row<=h;row++){
    const a=points[row],b=points[(2*h-row)%(2*h)]
    for(let i=0;i<=columns;i++){
      const t=i/columns
      const z=-T.MathUtils.lerp(a.x,b.x,t)
      const y=T.MathUtils.lerp(a.y,b.y,t)
      const crag=Math.sin(47*y+13*z)*Math.sin(35*z-8*y)+.6*Math.sin(86*z+71*y)
      const ridge=.019*crag*Math.sin(t*Math.PI)*Math.sin(Math.PI*row/h)
      vertices.push(ridge,y,z)
      const k=row*(columns+1)+i
      if(row<h&&i<columns)faces.push(k,k+1,k+columns+1,k+1,k+columns+2,k+columns+1)
    }
  }
  const cap=new T.BufferGeometry()
  cap.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  cap.setIndex(faces)
  const dark=p.id==='choconut'
  const chips=p.id==='chococips'
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{chips:{value:chips?1:0},toasted:{value:['palm','kacang','choconut'].includes(p.id)?1:0},filling:{value:null as T.Texture|null},loaded:{value:0},pineapple:{value:p.id==='nastar'?1:0},base:{value:p.id==='mente'?new T.Vector3(.48,.345,.28):dark?new T.Vector3(.42,.22,.13):new T.Vector3(1,.81,.49)}},
    vertexShader:`varying vec2 q; varying vec3 vView;
      void main(){q=position.zy;vView=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 vView; varying vec2 q;uniform float pineapple,loaded,toasted,chips;uniform sampler2D filling;uniform vec3 base;
      float hash(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        float c=noise(q*34.)*.44+noise(q*83.)*.36+noise(q*12.)*.2;
        float pore=smoothstep(.18,.33,c);
        vec3 cake=base*(.8+.38*c)*(.79+.21*pore);
        float radius=length((q+vec2(0.,.053))*vec2(.81,.98))+.12*(c-.5)+noise(q*8.)*.07;
        float strands=noise(q*vec2(35.,100.)+noise(q*7.)*6.);
        vec3 jam=mix(vec3(.39,.1,.012),vec3(1.,.69,.1),strands*.87+c*.54-.21);
        vec2 coords=vec2(.42,.43)+q*vec2(.56,.49);
        vec3 fibers=texture2D(filling,coords).rgb;
        jam=mix(jam,fibers,.92*loaded);
        cake=mix(cake,jam,pineapple*(1.-smoothstep(.42,.46,radius)));
        float crumb=noise(17.*q+noise(q*29.));
        float pit=smoothstep(.66,.81,crumb);
        vec3 face=normalize(cross(dFdx(vView),dFdy(vView)));
        float shade=.81+.19*abs(dot(face,normalize(vec3(-.4,.32,1.))));
        cake*=.96+.11*noise(q*140.)-.14*pit;
        cake=mix(cake,vec3(.84,.59,.28),toasted*smoothstep(.68,.86,noise(q*11.+noise(q*31.)))*.67);
        if(chips>.5){
          float spots=min(length((q-vec2(.31,.046))*vec2(.8,1.3)),length(q-vec2(-.48,-.057)));
          cake=mix(cake,vec3(.085,.034,.022),1.-smoothstep(.073,.097,spots+.03*(c-.5)));
        }
        gl_FragColor=vec4(cake*(.92+.12*q.y)*shade,1.);
      }`
  })
  return new T.Mesh(cap,mat)
}
