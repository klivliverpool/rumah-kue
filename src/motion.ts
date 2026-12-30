// Match the 620 × 715 closed jar frame in both the hero and the first viewer frame.
export const heroFrustum=(width:number,height:number)=>Math.max(2.83,2.4*height/width)
export function heroFlightScale(progress:number,ratio:number){
  // Keep the closed jar at shelf size until the lid starts twisting.
  const t=Math.min(1,Math.max(0,(progress-.08)/.6))
  return ratio+(1-ratio)*t*t*(3-2*t)
}

// Follow one reversible path from the selected jar to its detail stage.
export const flightEnd=.4
export function packageFlight(t:number,x:number,y:number,scale:number,tilt:number){
  if(t>=flightEnd)return {x:0,y:0,scale:1,rotation:0,veil:1}
  const phase=(v:number)=>{
    const u=Math.min(1,Math.max(0,v))
    return u*u*(3-2*u)
  }
  const u=t/flightEnd
  // Leave the shelf vertically before moving sideways. Reverse the same
  // path to lower the jar straight down into its original slot.
  const path=phase((u-.12)/.88)
  const lift=u<.38?phase(u/.38):1-phase((u-.38)/.62)
  return {
    x:x*(1-path),
    y:y*(1-path)-lift*Math.min(64,27+Math.abs(y)*.14),
    scale:scale+(1-scale)*phase(u),
    rotation:tilt*(1-path),
    veil:phase((path-.05)/.95)
  }
}

// A rotating rectangle fits inside its circumcircle.
export function exitDistance(viewWidth:number,width:number,height:number){
  return Math.ceil((viewWidth+Math.hypot(width,height))/2)+46
}

// Include the fractional tail of a trackpad gesture in the idle interval.
export function wheelGesture(){
  let last=-Infinity,travel=0,committed=false
  return (now:number,delta:number,blocked=false)=>{
    if(now-last>300){travel=0;committed=false}
    last=now
    if(blocked)committed=true
    if(committed)return 0
    travel+=delta
    if(Math.abs(travel)<26)return 0
    committed=true
    return Math.sign(travel)
  }
}

export function swipeDirection(dx:number,speed:number,span:number){
  const projected=dx+speed*85
  if(Math.abs(dx)<=14||Math.abs(projected)<=Math.min(94,span*.16)||Math.sign(projected)!==Math.sign(dx))return 0
  return dx<0?1:-1
}

export function trackPose(x:number,span:number){
  const t=Math.min(1,Math.abs(x)/span)
  return 'translate3d('+x+'px,'+(-12*Math.sin(t*Math.PI))+'px,0) rotate('+(-10+Math.sign(x)*t*19)+'deg) scale('+(1-.095*t)+')'
}

// Orthographic camera units for the compact preview. Each row is centred independently.
export function layout(count:number,width:number,height:number){
  const cols=count>4?Math.ceil(count/2):count
  const half=Math.max(count>4?3.52:1.95,cols*1.44*height/width)
  const unit=height/(half*2)
  const slots=Array.from({length:count},(_,i)=>{
    const row=Math.floor(i/cols),n=row?count-cols:cols
    const x=i%cols-(n-1)/2
    return {x,y:count>4?(row?-1.37:1.37):-.1,z:-Math.abs(x)*.18}
  })
  return {half,unit,slots}
}
