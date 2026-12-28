// Follow one reversible path from the selected jar to its detail stage.
export function packageFlight(t:number,x:number,y:number,scale:number,tilt:number){
  if(t>=.62)return {x:0,y:0,scale:1,rotation:0,veil:1}
  const phase=(v:number)=>{
    const u=Math.min(1,Math.max(0,v))
    return u*u*(3-2*u)
  }
  const path=phase(t/.49)
  const lift=Math.sin(Math.PI*phase(t/.48))
  const pulse=Math.sin(Math.PI*phase(t/.52))
  const settle=Math.sin(Math.PI*phase((t-.37)/.24))
  return {
    x:x*(1-path)-Math.sign(x)*5*settle,
    y:y*(1-path)-lift*Math.min(64,27+Math.abs(y)*.14)+3*settle,
    scale:scale+(1-scale)*path+.065*pulse-.016*settle,
    rotation:tilt*(1-path)-Math.sign(x)*3*lift,
    veil:phase((t-.07)/.41)
  }
}

// A rotating rectangle fits inside its circumcircle.
export function exitDistance(viewWidth:number,width:number,height:number){
  return Math.ceil((viewWidth+Math.hypot(width,height))/2)+46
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
