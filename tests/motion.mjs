import assert from 'node:assert/strict'
import {OrthographicCamera,Vector3} from 'three'
import {heroFrustum,heroFlightScale,flightEnd,packageFlight,exitDistance,swipeDirection,trackPose,layout,wheelGesture} from '../src/motion.ts'
import {products} from '../src/catalog.ts'

for(const [w,h,stage] of [[245,282,68],[490,565,141],[304,350,92]]){
  const hero=h/(2*heroFrustum(w,h))
  for(const t of [0,.01,.04,.08])assert(Math.abs(heroFlightScale(t,hero/stage)*stage-hero)<1e-6)
  for(let i=0;i<=100;i++){
    const unit=heroFlightScale(i/100,hero/stage)*stage
    assert(unit>=Math.min(hero,stage)-1e-6&&unit<=Math.max(hero,stage)+1e-6)
  }
}
const wheel=wheelGesture()
const tail=[[0,65],[70,37],[120,21],[235,7],[360,10],[455,5],[580,.25],[681,9]]
assert.deepEqual(tail.map(([t,x])=>wheel(t,x)),[1,0,0,0,0,0,0,0])
assert.equal(wheel(1100,-8),0)
assert.equal(wheel(1110,-20),-1)
assert.equal(wheel(1500,120,true),0)
assert.equal(wheel(1570,120),0)
assert.equal(wheel(2050,120),1)

for(const x of [-410,0,410]){
  const path=Array.from({length:121},(_,i)=>packageFlight(i/120,x,205,.35,-6))
  assert.deepEqual(path[0],{x,y:205,rotation:-6,scale:.35,veil:0})
  const lifted=packageFlight(.1*flightEnd,x,205,.35,-6)
  assert.equal(lifted.x,x)
  assert(lifted.y<205)
  const settled=packageFlight(flightEnd,x,205,.35,-6)
  assert.deepEqual(settled,{x:0,y:0,rotation:0,scale:1,veil:1})
  for(const t of [.001,flightEnd-.001]){
    const pose=packageFlight(t,x,205,.35,-6)
    const endpoint=t<flightEnd/2?path[0]:settled
    assert(Math.hypot(pose.x-endpoint.x,pose.y-endpoint.y)<.1)
  }
  assert.equal(Math.abs(path.at(-1).x),0)
  assert.equal(path.at(-1).scale,1)
  assert.equal(path.at(-1).veil,1)
  for(let i=1;i<path.length;i++){
    assert(Math.abs(path[i].scale-path[i-1].scale)<.03)
    assert(path[i].veil>=path[i-1].veil)
  }
}
let exits=0,packages=0
for(const [w,h] of [[320,568],[360,740],[390,844],[412,915],[530,700],[600,1024],[768,1024],[800,600],[820,1180],[1024,768],[1366,768],[1440,900],[1920,1080]]){
  const height=w<=800?(h<=700?Math.min(.68*w,.35*h):w<=530?Math.min(.75*w,.38*h):Math.min(.47*h,.64*w,440)):Math.max(340,Math.min(h*.55,w*.39,595))
  const width=height*490/565
  const leave=exitDistance(w,width,height)
  const span=Math.min(w*.81,Math.max(width*1.42,w*.52))
  for(const dir of [-1,1]){
    for(let deg=-90;deg<=90;deg++){
      const angle=deg*Math.PI/180
      const half=(Math.abs(width*Math.cos(angle))+Math.abs(height*Math.sin(angle)))/2
      const x=w/2-dir*leave
      assert(dir===1?x+half<=-45:x-half>=w+45)
      exits++
    }
    assert.equal(swipeDirection(dir*span*.6,0,span),-dir)
    assert.equal(swipeDirection(dir*15,dir*1.5,span),-dir)
    assert.equal(swipeDirection(dir*14,dir*2,span),0)
    assert.equal(swipeDirection(dir*30,0,span),0)
    assert.equal(swipeDirection(dir*60,-dir*2,span),0)
    for(let i=0;i<=60;i++)assert(!/NaN|Infinity/.test(trackPose(dir*span*i/60,span)))
  }
  const W=w<=800?Math.min(530,w*(w<=380?.93:.89)):w<=970?w*.92*.49:Math.min(w*.88,1410)*.54
  const H=w<=800?Math.min(w*.51,290):w<=970?w*.28:Math.max(325,Math.min(w*.31,550))
  for(let count=1;count<=products.length;count++){
    const {half,unit,slots}=layout(count,W,H)
    const cam=new OrthographicCamera(-half*W/H,half*W/H,half,-half,.1,60)
    cam.position.set(0,4,20)
    cam.lookAt(0,0,0)
    cam.updateMatrixWorld()
    const occupied=[]
    for(const slot of slots){
      const v=new Vector3(slot.x*2.62,slot.y,slot.z).project(cam)
      const x=(1+v.x)*W/2,y=(1-v.y)*H/2
      const width=unit*2.54,height=unit*2.6
      assert(width>=44&&height>=44)
      assert(x-width/2>=0&&x+width/2<=W&&y-height/2>=0&&y+height/2<=H)
      for(const prev of occupied)assert(Math.abs(prev.x-x)>=width||Math.abs(prev.y-y)>=height)
      occupied.push({x,y})
    }
    packages++
  }
}
console.log('PASS',exits,'rotated exit bounds,',packages,'package layouts with separate tap targets, swipe and flick thresholds')

