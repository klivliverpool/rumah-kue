import {registerHooks} from 'node:module'
import {TextureLoader,Texture} from 'three'
import assert from 'node:assert/strict'
import {products,image} from '../src/catalog.ts'

registerHooks({resolve(spec,ctx,next){
  return next(spec.startsWith('./')&&!spec.endsWith('.ts')&&ctx.parentURL?.endsWith('.ts')?spec+'.ts':spec,ctx)
}})
const {createOven}=await import('../src/oven.ts')
const {biscuit}=await import('../src/biscuit.ts')
const {makePastry}=await import('../src/pastry.ts')
const pending=[]
TextureLoader.prototype.load=function(url,done){
  const texture=new Texture()
  texture.name=url
  pending.push(()=>done(texture))
  return texture
}
globalThis.devicePixelRatio=3
globalThis.ResizeObserver=class{observe(){} disconnect(){}}
let scene,camera,ratio=1,frames=0
const renderer={domElement:{isConnected:true,remove(){}},setPixelRatio(r){ratio=r},getPixelRatio(){return ratio},setSize(w,h){this.domElement.width=Math.floor(w*ratio);this.domElement.height=Math.floor(h*ratio)},render(s,cam){scene=s;camera=cam;frames++},dispose(){},forceContextLoss(){}}
let oven
for(const p of products){
  camera=undefined
  oven=oven?oven.change(p):createOven({clientWidth:390,clientHeight:240},p,renderer)
  assert(camera&&Math.abs(camera.right/camera.top-390/240)<.001,'camera fitted before first frame '+p.id)
  assert.equal(ratio,2)
  const detail=makePastry(p,()=>{})
  while(pending.length)pending.shift()()
  const food=scene.children[0].children[0]
  assert.equal(food.material.fragmentShader,detail.fragmentShader)
  const u=food.material.uniforms
  assert.equal(u.crumb.value.name,detail.uniforms.crumb.value.name)
  assert.equal(u.hasCrumb.value,1)
  if(p.id==='kastengel'||p.id==='chococips'){
    assert.equal(u.crumb.value.name,image('remah-'+p.id))
    assert.equal(u.specialty.value,p.id==='kastengel'?1:2)
  }
  const original=biscuit(p).attributes.position.array
  for(const t of [0,.2,.39,.58,.83,1,.47,.03,1]){
    oven.draw(t)
    scene.updateMatrixWorld()
    scene.traverse(obj=>assert(obj.matrixWorld.elements.every(Number.isFinite)))
    if(t===1){
      assert.equal(u.bakedAmount.value,1)
      assert(food.geometry.attributes.position.array.every((value,i)=>value===original[i]),p.id)
    }
  }
  const before=frames
  oven.draw(1)
  assert.equal(before,frames,'idle kitchen frame')
  detail.dispose()
}
oven.dispose()
const desktop=createOven({clientWidth:760,clientHeight:600},products[0],renderer)
assert(renderer.domElement.width*renderer.domElement.height<=680000)
desktop.dispose()
console.log('PASS 10 kitchen models, 90 forward and reverse scroll samples, matching detail geometry and texture URLs')
