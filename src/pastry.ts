import * as T from 'three'
import {image,type Product} from './catalog'

// Tile order in the 4 × 2 atlas of details from the owner's eight photographs.
const tileOrder=['nastar','palm','mente','lidah','salju','thumbprint','kacang','choconut']
const pastryVertex=`
  varying vec2 vUV;
  varying vec3 n, crust, pt;
  varying float variation;
  varying vec3 local;
  void main(){
    pt=position; vUV=uv; crust=color;
    vec4 p=vec4(position,1.);
    vec3 norm=normal;
    variation=1.;local=position;
    #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      local=p.xyz;
      mat3 basis=mat3(instanceMatrix);
      norm=basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
      variation=.87+.23*fract(dot(instanceMatrix[3].xyz,vec3(9.24,37.53,11.97)));
    #endif
    n=normalMatrix*norm;
    gl_Position=projectionMatrix*modelViewMatrix*p;
  }`
const pastryFragment=`
  uniform sampler2D crumb;
  uniform vec2 tile;
  uniform float hasCrumb, glaze, powder, specialty;
  uniform float peanut, gloss, sideCut, bakedAmount;
  uniform vec3 doughColor;
  varying vec2 vUV;
  varying vec3 n, crust, pt;
  varying float variation;
  varying vec3 local;
  float hash(vec3 p){
    p=fract(p*.1031);
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  // Interpolated local noise follows the crust, including the split halves.
  float flecks(vec3 p){
    vec3 cell=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
    return mix(mix(mix(hash(cell),hash(cell+x),f.x),mix(hash(cell+y),hash(cell+x+y),f.x),f.y),
      mix(mix(hash(cell+z),hash(cell+x+z),f.x),mix(hash(cell+y+z),hash(cell+x+y+z),f.x),f.y),f.z);
  }
  void main(){
    #ifndef USE_INSTANCING
    if(pt.x*sideCut<0.) discard;
    vec2 patchUV=abs(fract((pt.xy+pt.zy*.68)*1.41)*2.-1.);
    vec2 sampleAt=(tile+vec2(.31,.49)+.44*(patchUV-.5))/vec2(4.,2.);
    // Restrict sampling to bare crumb on the owner's photographs, away from toppings.
    // The side of the bar under the cheese occupies x=275..355, y=263..281
    // in the 576 x 768 source. TextureLoader flips the vertical axis.
    if(specialty>.5) sampleAt=vec2(.547,.646)+(patchUV-.5)*vec2(.14,.024);
    if(specialty>1.5) sampleAt=vec2(.448,.442)+(patchUV-.5)*vec2(.087,.035);
    vec3 crumbColor=texture2D(crumb,sampleAt).rgb;

    #else
    vec3 crumbColor=crust;
    #endif
    vec3 skin=crust;
    float baked=smoothstep(-.22,-.12,pt.y+.025*hash(floor(pt*41.))+.04*sin(pt.z*10.)+.027*cos(pt.x*16.));
    float grain1=hash(floor(pt*68.));
    float grain2=hash(floor(pt*21.));
    float pore=1.-smoothstep(.03,.14,grain1*.7+grain2*.3);
    float textureWeight=(specialty == 1. ? .43 : specialty > 1.5 ? .34 : .21) * hasCrumb;
    if(tile.y<.5&&tile.x>2.5)textureWeight=0.;
    if(tile.x==2. && tile.y==1.){
      // Use the Mente tile for fine surface variation without painting a second nut.
      float crumbLight=dot(crumbColor,vec3(.299,.587,.114));
      crumbColor=crust*(.81+.5*crumbLight);
      textureWeight=.72*hasCrumb;
      skin*=.82+.17*smoothstep(.04,.28,pt.y);
    }
    skin=mix(skin,crumbColor,textureWeight);
    skin=mix(skin,mix(vec3(1.,.726,.338),vec3(1.,.38,.012),baked),glaze*.89);
    if(specialty>.5&&specialty<1.5){
      float rim=pow(abs(pt.x),3.6)+pow(abs(pt.z/.43),3.6);
      float edge=smoothstep(.51,.88,rim+.07*grain2+.045*sin(pt.x*20.+pt.z*8.));
      baked=smoothstep(.246,.31,pt.y+.012*grain2)*(1.-edge);
      vec3 wash=mix(vec3(1.,.49,.043),vec3(.95,.31,.012),.3+.27*grain2+.35*edge);
      skin=mix(skin,wash,baked*.89);
      skin*=1.-.052*(1.-baked)*sin(pt.y*38.+pt.x*2.+grain1);
    }
    if(specialty>1.5)skin*=mix(vec3(.73,.54,.39),vec3(1.05,1.04,.98),smoothstep(-.08,.21,pt.y));
    skin=mix(skin,vec3(1.,.951,.87),powder*.68);
    if(peanut>.5){
      baked=smoothstep(.17,.24,pt.y+.014*grain2);
      skin=mix(skin, mix(vec3(.92,.76,.48),vec3(.98,.43,.043),baked),.85);
    }
    float egg=baked*(specialty==1.?1.:max(glaze,peanut));
    float smoothCoat=specialty==1.?egg:max(glaze,egg);
    skin*=mix(.83+.21*grain1+.13*grain2-.24*pore,.96+.054*grain1+.025*grain2,egg);
    #ifdef USE_INSTANCING
      skin*=variation*(.88+.17*clamp(pt.y,-1.,1.));
      if(tile.x==1. && tile.y==1.)skin*=.83+grain2*.6;
    #endif
    float roughness=.7-.43*smoothCoat;
    vec3 N=normalize(n);
    #ifndef USE_INSTANCING
      vec3 grainNormal=vec3(hash(floor(pt*77.)),hash(floor(pt*119.)),hash(floor(pt*87.)))-.5;
      N=normalize(N+grainNormal*mix(.29,.09,smoothCoat));
      float mottling=flecks(pt*4.7)+.32*flecks(pt*13.);
      float toast=smoothstep(.60,1.13,mottling-.1*pt.y);
      float crumbPore=1.-smoothstep(.14,.32,flecks(pt*33.));
      float hairline=1.-smoothstep(.002,.022+fwidth(mottling)*.21,abs(mottling-.74));
      float fissure=hairline*smoothstep(.47,.79,flecks(pt*8.6))*(1.-smoothCoat*.91);
      skin*=mix(vec3(1.06,1.08,1.07),vec3(.89,.64,.48),toast*(1.-.8*powder));
      skin*=.94+.1*smoothstep(-.5,.6,pt.y)-fissure*.34-crumbPore*(.35-.24*smoothCoat);
      roughness=clamp(roughness+.22*(mottling-.5)+.14*pore,.17,.95);
      N=normalize(N+grainNormal*.5*(crumbPore+fissure));
    #endif
    vec3 L=normalize(vec3(-.44,.8,.65));
    float lit=.44+.61*max(0.,dot(N,L))+.09*N.y;
    float spec=pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),mix(68.,16.,roughness))*gloss;
    float grain=hash(floor(pt*145.))-.5;
    skin*=.93+.14*hash(floor(pt*48.));
    vec3 H=normalize(L+vec3(0,0,1));
    #ifdef USE_INSTANCING
      vec3 bend=normalize(N+.07*(vec3(grain,grain1-.5,grain2-.5)));
    #else
      vec3 bend=normalize(N+.037*sin(pt.zxy*31.)+.022*sin(pt.xyz*65.));
    #endif
    float window=pow(max(0.,dot(bend,H)),97.)+pow(max(0.,dot(bend,normalize(vec3(.43,.57,.69)))),180.);
    vec3 result=skin*(lit+.07*grain)+spec;
    result+=egg*(window*(.68-.49*roughness)+.115*pow(1.-abs(dot(N,vec3(0,0,1))),2.));
    #ifdef USE_INSTANCING
      // Contact darkening at intersections and scattered light from the clear wall.
      result*=.50+.50*smoothstep(0.,.77,N.z);
      float lightFromTop=smoothstep(.78,1.03,local.y);
      float exposure=smoothstep(.72,1.23,length(local.xz));
      float base=smoothstep(-1.04,-.88,local.y);
      float bounce=smoothstep(-.5,.23,pt.y);
      result*=mix(.33,1.,max(exposure,lightFromTop))*(.38+.62*base);
      result*=mix(vec3(.65,.38,.19),vec3(1.),.18+.82*bounce);
      result+=vec3(.035,.013,.002)*pow(1.-abs(N.z),2.);
      result*=mix(.65,1.,smoothstep(-.92,-.54,local.y)+lightFromTop*.25);
      // The recessed sides and the row just below the lip receive less light.
      float occlusion=(1.-smoothstep(.89,1.18,length(local.xz)))*(1.-lightFromTop);
      result*=1.-.32*occlusion-.13*smoothstep(.84,1.04,local.y)*exposure;
    #endif
    #ifndef USE_INSTANCING
      // Unbaked dough stays matte. At the end of the scroll the two views
      // evaluate the exact same crust, crumb texture and egg-wash highlights.
      vec3 raw=doughColor*(.96+.085*grain+.13*grain2)*(.54+.5*max(0.,dot(N,L)));
      result=mix(raw,result,bakedAmount);
    #endif
    gl_FragColor=vec4(result,1.);
    #include <colorspace_fragment>
  }`


export function makePastry(p:Product,redraw:()=>void){
  const specialty=p.id==='kastengel'?1:p.id==='chococips'?2:0
  const tile=tileOrder.indexOf(specialty?'kacang':p.id)
  const material=new T.ShaderMaterial({
    vertexColors:true,vertexShader:pastryVertex,fragmentShader:pastryFragment,
    uniforms:{specialty:{value:specialty},bakedAmount:{value:1},doughColor:{value:new T.Color(p.id==='mente'?0x957261:p.id==='choconut'?0x623220:0xffda93)},
      peanut:{value:p.id==='kacang'?1:0},sideCut:{value:0},tile:{value:new T.Vector2(tile%4,1-Math.floor(tile/4))},glaze:{value:p.id==='nastar'?1:0},powder:{value:p.id==='salju'?1:0},
      crumb:{value:null},hasCrumb:{value:0},gloss:{value:p.id==='nastar'?.076:specialty===1?.047:.026}}
  })
  let live=true
  const crumb=new T.TextureLoader().load(image(specialty?'remah-'+p.id:'remah'),tex=>{
    if(!live)return
    tex.colorSpace=T.SRGBColorSpace
    material.uniforms.hasCrumb.value=1
    redraw()
  })
  material.uniforms.crumb.value=crumb
  material.addEventListener('dispose',()=>{live=false;crumb.dispose()})
  return material
}
