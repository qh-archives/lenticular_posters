import burst from './burst.js'
import halos from './halos.js'
import {accents} from './marks.js'
const {sin,cos,PI,abs,pow}=Math, tau=PI*2
const tile=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const sky=tile(168,68),brush=sky.getContext('2d'),data=brush.createImageData(168,68);
const hues=[[37,94,255],[40,208,254],[119,78,254],[253,65,174],[255,123,79],[255,227,70],[121,240,156],[37,94,255]]
function spectrum(c,t,u,v){
 const a=data.data
 for(let x=0;x<168;x++){
  const k=x/168,center=32+6*sin(k*6.6+t*1.15)+4*cos(10*k-t*.7)+v*3
  for(let y=0;y<68;y++){
   const frac=(k*.79+.12*sin(t*.7)+y*.005+.085*u+1)%1*7,idx=Math.floor(frac),f=(1-cos(PI*(frac-idx)))*.5
   const w=(y-center)/(12+4*sin(t*.6+5*k)),intensity=Math.exp(-w*w)*.93*Math.min(1,y/9,(67-y)/9)
   const i=(y*168+x)*4
   for(let j=0;j<3;j++)a[i+j]=hues[idx][j]*(1-f)+hues[idx+1][j]*f
   a[i+3]=255*intensity
  }
 }
 brush.putImageData(data,0,0);c.save();c.globalCompositeOperation='multiply';c.drawImage(sky,0,461,840,345);c.restore()
}
function disc(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
const words=[[0,333,420,222,1],[372,238,144,302,6],[296,440,200,316,7]].map(([x,y,w,h,i])=>({x,y,w,h,i,ctx:tile(w,h).getContext('2d')}));
function haze(c,images){
 for(let j=0;j<3;j++){
  const {x,y,w,h,i,ctx:k}=words[j],img=images[i]
  const f=[.50,.44,.47][j]
  const grad=()=>j===0?k.createLinearGradient(0,0,w,0):j===1?k.createLinearGradient(0,h,0,0):k.createLinearGradient(0,0,0,h);
  k.clearRect(0,0,w,h);k.drawImage(img,0,0,w,h,0,0,w,h);
  const blend=grad();blend.addColorStop(f-.13,'#000');blend.addColorStop(f+.13,'transparent')
  k.globalCompositeOperation='destination-out';k.fillStyle=blend;k.fillRect(0,0,w,h)
  k.globalCompositeOperation='source-over';
  c.drawImage(k.canvas,x,y)
  k.clearRect(0,0,w,h);k.drawImage(img,0,h,w,h,0,0,w,h);
  k.globalCompositeOperation='destination-in';k.fillStyle=blend;k.fillRect(0,0,w,h);k.globalCompositeOperation='source-over';
  c.drawImage(k.canvas,x,y)
 }
}
export function shapes(c,t,u,v,base,images){
 c.fillStyle='#fffefa';c.fillRect(0,0,840,1200);
 c.save();c.beginPath();c.rect(0,0,840,516);c.clip();
 for(let i=2;i<6;i++)c.drawImage(images[i],0,-80)
 c.restore()
 spectrum(c,t*.58,u,v);
 c.save();c.globalAlpha=.75;accents(c,0);c.restore();
 haze(c,images);c.drawImage(burst,0,0);c.drawImage(halos,0,0)
}
