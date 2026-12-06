import {shapes} from './play.js';
import {weave} from './weave.js';
import circles from './circles.json';
const {PI,sin,cos,abs}=Math,T=PI*2;
const make=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h})
const blue='#1635cc',cream='#fff7df',pink='#ff3784',night='#141668';
function ramp(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function wash(c,y,end,...colors){return ramp(c.createLinearGradient(0,y,0,end),colors)}
function fill(c,clr,path){c.fillStyle=clr;c.fill(typeof path=='string'?new Path2D(path):path)}
function dot(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.fill()}
function paper(){
 let a=make(420,420),c=a.getContext('2d'),p=c.createImageData(420,420);let seed=2242;function rand(){return (seed=seed*16807%2147483647)/2147483647}
 for(let i=0;i<p.data.length;i+=4){let x=i/4%420,y=Math.floor(i/1680),q=rand(),m=cos(T*(x*76+y*28)/420)*cos(T*(y*76-x*28)/420);
 let v=(q-.5)*1.2+m*.38+(rand()-.5)*.5;let pale=v>.0;
 p.data[i]=pale?255:17;p.data[i+1]=pale?247:0;p.data[i+2]=pale?222:65;p.data[i+3]=abs(v)*116+(rand()<.04?50:0)}
 c.putImageData(p,0,0);return a
}
const texture=paper();
function grain(c){
 c.save();c.resetTransform()
 c.fillStyle=c.createPattern(texture,'repeat')
 // Keep the grain in the midtones while leaving the paper nearly white.
 c.globalCompositeOperation='overlay';c.globalAlpha=.48
 c.fillRect(0,0,c.canvas.width,c.canvas.height)
 c.globalCompositeOperation='source-over';c.globalAlpha=.11
 c.fillRect(0,0,c.canvas.width,c.canvas.height)
 c.restore()
}
const src=[null,'word0.png','glyph0.png','glyph1.png','glyph2.png','glyph3.png','word1.png','word2.png'].map(file=>{if(!file)return null;const i=new Image();i.src=file;return i});
export const plates=[make(840,1200),make(840,1200)];
const loaded=Promise.all(src.slice(1).map(i=>i.decode()));
let ok=false;loaded.then(()=>ok=true)
export function ink(side,t,u,v){
 if(!ok)return;
 const c=plates[side].getContext('2d');
 if(side===0){shapes(c,t,u,v,src[1],src);grain(c)}else weave(c);
}
