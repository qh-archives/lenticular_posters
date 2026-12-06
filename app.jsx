import React,{useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,useMotionValue,useSpring,useAnimationFrame,useTransform} from 'motion/react'
import {ink,plates} from './ink.js'
const $=s=>document.getElementById(s),stage=$('stage'),video=document.querySelector('video'),say=s=>{if($('status').textContent!==s)$('status').textContent=s},clamp=x=>Math.max(-1,Math.min(1,x)),hint='Drag the print or start the camera and tilt your head.';
let canvas,c;
let fine=false,current=-.96,target=-.96,vertical=0,height=0,playing=false,phase=0,ts=0,active=false,ready=false,tracker,stream,baseline,cal=[],token=0,prevFrame=-1,lastTime=0,lastSeen=0,dirty=true,loaded=true;
const W=840,H=1200;
function paint(t,v){
 if(!loaded)return;
 const n=fine?90:26,step=W/n,f=(1+Math.sin(t*Math.PI/2))/2;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
 const depth=fine?0:Math.pow(1-t*t,.5),rise=depth*(2.8+v*4),size=H-24;
 for(let i=0;i<n;i++){
  let x=i*step;
  const mix=fine?Math.max(0,Math.min(1,f+(.5-i/n)*.28*(1-t*t)+.058*Math.sin(6*i/n+3*t)*(1-t*t))):f;
  for(let side=0;side<2;side++){
   const w=step*(side?mix:1-mix);if(w<.06){x+=w;continue}
   let y=12+(side?rise:-rise);
   c.setTransform(1,(side?-2:2)*rise/w,0,1,x,y);
   c.drawImage(plates[side],i*step,0,step,H,0,0,w+.3,size);
   const g=c.createLinearGradient(0,0,w,0),sh=depth*(side?.235:.18);
   if(fine){g.addColorStop(0,'rgba(30,25,66,.16)');g.addColorStop(.33,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(46,27,92,.06)')}
   else{
    g.addColorStop(0,side?'rgba(255,255,255,'+depth*.25+')':'rgba(18,12,45,'+sh+')');
    g.addColorStop(.52,'rgba(28,15,55,'+sh*(side?.41:.15)+')');
    g.addColorStop(1,side?'rgba(15,9,42,'+sh*1.25+')':'rgba(255,255,255,'+depth*.25+')')
   }
   c.fillStyle=g;c.fillRect(0,0,w+.22,size);x+=w
  }
 }
 c.setTransform(1,0,0,1,0,0);
 
 c.clearRect(0,0,W,19);c.clearRect(0,H-19,W,19);

}

function playback(on){playing=on;phase=Math.acos(clamp(-current))}
function togglePlay(){if(active)stop();playback(!playing);if(!playing)target=current;say(playing?'Drag the print to take control.':hint)}
let override=0;function manual(x){if(active)override=performance.now()+1200;if(playing)playback(false);target=clamp(x);vertical=0;if(!active)say(hint)}
let drag=null,moved=false;
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag={x:e.clientX,t:current};moved=false};
stage.onpointermove=e=>{if(!drag||Math.abs(e.clientX-drag.x)<3&&!moved)return;if(!moved)manual(current);moved=true;override=performance.now()+1200;target=clamp(drag.t+2.85*(e.clientX-drag.x)/stage.clientWidth)};
stage.onlostpointercapture=()=>drag=null;
stage.ondblclick=()=>{if(!moved)toggleCamera()}
window.onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
 switch(e.key.toLowerCase()){
  case 'arrowleft':manual(-1);break
  case 'arrowright':manual(1);break
  case ' ':e.preventDefault();togglePlay();break
  case 'c':toggleCamera();break
  case 'r':if(ready)center();break
  case 'l':fine=true;break
  case 'p':fine=false;break
  case 'f':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});break
  case 'escape':if(active)stop();break
 }
}
function stop(message=hint){token++;active=ready=false;stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;stream=null;baseline=null;cal=[];prevFrame=-1;vertical=0;say(message)}
function center(){override=0;cal=[];baseline=null;lastSeen=performance.now();say('Look straight ahead for a moment.')}

async function load(){
 const {FaceLandmarker}=await import('./vision.js');
 return FaceLandmarker.createFromOptions({wasmLoaderPath:'./vision_wasm_internal.js',wasmBinaryPath:'./vision_wasm_internal.wasm'},{baseOptions:{modelAssetPath:'./face.task',delegate:'CPU'},runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:.45,minTrackingConfidence:.45})
}
async function toggleCamera(){
 if(active){stop();return}
 playback(false);const id=++token;active=true;say('Allow camera access. Video stays on this device.');
 try{
 const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
 if(id!==token){st.getTracks().forEach(t=>t.stop());return}
 stream=st;video.muted=true;video.srcObject=st;await video.play();if(id!==token)return;
 say('Loading the on-device tracker…');tracker??=await load();if(id!==token)return;
 center();ready=true;st.getVideoTracks()[0].onended=()=>{if(id===token)stop('Camera off. Drag to change views.')};
 }catch(e){console.warn(e);if(id===token)stop(e.name==='NotAllowedError'?'Camera blocked. Open in your browser and allow camera access, or drag the print.':'Camera unavailable. Try Chrome or drag the print.')}
};
function track(t){
 if(video.readyState<2||prevFrame===video.currentTime)return;prevFrame=video.currentTime;
 let p=tracker.detectForVideo(video,t).faceLandmarks[0];
 if(!p){if(t-lastSeen>550){say('Move into view to continue.')}return}
 lastSeen=t;
 const a=p[33],b=p[263],mid=(a.x+b.x)/2,span=Math.max(.05,b.x-a.x);
 let angle=Math.atan2((b.y-a.y)*video.videoHeight,span*video.videoWidth);
 const gaze=((p[468].x-a.x)/Math.max(.01,p[133].x-a.x)+(p[473].x-p[362].x)/Math.max(.01,b.x-p[362].x))/2;
 const z=[mid,p[1].y,angle,(p[1].x-mid)/span,gaze];
 if(!baseline){cal.push(z);if(cal.length<10)return;baseline=z.map((_,i)=>cal.reduce((s,r)=>s+r[i],0)/cal.length)}
 const [x,y,roll,yaw,eyes]=z.map((q,i)=>q-baseline[i]);
 const horizontal=-x*12,tilt=-roll*6.2,turn=-yaw*3.4;
 const raw=horizontal+tilt+turn-clamp(eyes*7)*.10;
 // Ignore small shifts near center and allow a wider range of head movement.
 const look=clamp(Math.sign(raw)*Math.max(0,Math.abs(raw)-.15)/1.60);
 if(t>=override&&!drag){target=look;vertical=clamp(y*6)}
 say('Tracking on · Lean or tilt to change prints.')
}
function Print(){
 const ref=useRef(null),raw=useMotionValue(-.96),v=useMotionValue(0);
 const angle=useSpring(raw,{stiffness:330,damping:34,mass:.69}),tilt=useSpring(v,{stiffness:160,damping:24});
 const rotateY=useTransform(angle,[-1,-.6,0,.6,1],[0,3,0,-3,0]),rotateX=useTransform(tilt,[-1,1],[-3,3]);
 const clock=useRef([0,0]);
 useEffect(()=>{canvas=ref.current;c=canvas.getContext('2d')},[]);
 useAnimationFrame(()=>{
 const t=performance.now();if(!c||document.hidden)return;
 if(active&&ready&&t-lastTime>36){lastTime=t;try{track(t)}catch(e){console.warn(e);stop('Camera interrupted. Start again to resume.')}}
 if(t-ts<28)return;let dt=Math.min(75,t-ts);ts=t;
 if(playing){phase+=dt*.00062;target=clamp(-1.16*Math.cos(phase))}
 raw.set(target);v.set(vertical);current=clamp(angle.get());height=clamp(tilt.get());
 for(let i=0;i<2;i++){const amount=(1+(i?current:-current))/2;
 clock.current[i]+=dt*(.00022+.00088*amount);
 if(amount>.001)ink(i,clock.current[i],current,height)}
 paint(current,height)
 });
 return <motion.canvas ref={ref} width={840} height={1200} style={{rotateX,rotateY}} aria-label="In Passing, two animated risograph posters of 2026."/>
}
createRoot($('art')).render(<Print/>)
// Request camera access on first display, including a restored page.
window.addEventListener('pageshow',()=>{if(!active&&!playing)toggleCamera()})
window.addEventListener('pagehide',()=>stop());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active&&stream)video.play().catch(()=>stop('Restart the camera to resume.'))})
