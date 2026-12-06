// Fixed paper grain and imperfect edges, sampled once so the pen marks don't shimmer.
let seed=426
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const {sin,cos,PI,exp}=Math
function sheet(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h
 return a.getContext('2d')
}
function pen(c,path,color,width){
 const curve=document.createElementNS('http://www.w3.org/2000/svg','path')
 curve.setAttribute('d',path)
 const len=curve.getTotalLength()
 c.fillStyle=color
 for(let i=0;i<len;i+=.62){
  const {x,y}=curve.getPointAtLength(i)
  const r=width*(.58+.31*sin(i*.029)+.14*cos(i*.074))*(.35+.65*Math.min(1,i/14,(len-i)/18))
  c.globalAlpha=.82
  c.beginPath();c.arc(x+rand()-.5,y+rand()-.5,Math.max(.32,r*.65),0,2*PI);c.fill()
  for(let j=0;j<10;j++){
   const a=rand()*PI*2,d=r*(.4+rand()**2*1.35)
   c.globalAlpha=.3+rand()*.6;c.fillRect(x+d*cos(a),y+d*sin(a),.5+rand(),.4+rand()*1.5)
  }
 }
 c.globalAlpha=1
}
const marks=sheet(840,460)
for(let j=0;j<20;j++)for(let i=0;i<25;i++){
 const x=7+13*i,y=124+13*j
 const f=exp(-(((x-104)/71)**2+((y-247)/67)**2))+.75*exp(-(((x-194)/100)**2+((y-304)/42)**2))
 if(f<.038)continue
 marks.fillStyle='rgba(14,84,226,'+Math.min(.85,f*.86+.075)+')'
 marks.beginPath();marks.arc(x,y,Math.min(6.3,1+6*Math.sqrt(f)),0,PI*2);marks.fill()
}
marks.lineWidth=.8;marks.strokeStyle='#1c2150aa'
for(let i=0;i<5;i++){
 marks.beginPath();marks.moveTo(46+i*26,152+i*3);marks.lineTo(46+i*26,298-i*7);marks.stroke()
 marks.beginPath();marks.moveTo(12+i*3,176+i*26);marks.lineTo(177-i*4,176+i*26);marks.stroke()
}
pen(marks,'M53 316 C90 338 194 175 132 217 C60 267 209 209 179 187 C161 174 145 226 181 218 Q191 214 203 194','#1151cf',3.7)
pen(marks,'M226 306 C294 213 398 207 347 274 C308 317 268 285 359 240 C465 191 526 264 559 183 Q584 114 525 177 Q488 240 599 176 C653 138 670 108 684 80','#ff489a',3.9)
pen(marks,'M304 359 C266 300 522 181 500 206 C464 243 363 257 393 235 C431 206 640 128 586 190 C487 300 343 364 460 267 Q570 171 697 123 C780 93 795 56 762 62 C741 65 742 80 770 79','#171122',3.3)
pen(marks,'M596 276 Q678 150 734 165 C782 175 676 247 699 195 Q730 150 840 143','#ff7828',2.2)
pen(marks,'M277 211 Q311 240 339 178 Q311 239 353 235 Q308 243 294 280 Q306 238 277 211Z','#ff459b',3)
const spiral=sheet(320,320)
let path=''
for(let i=0;i<540;i++){
 const a=i*.068,r=4+i*.231+2.6*cos(a*3)+1.6*sin(7*a)
 path+=(i?'L':'M')+(160+r*cos(a))+' '+(160+r*.82*sin(a))
}
pen(spiral,path,'#fff6d8',5.2)
export function orbit(c,t){c.save();c.rotate(t*.29);c.drawImage(spiral.canvas,-.67,-.67,1.34,1.34);c.restore()}
export function accents(c,t){c.save();c.globalCompositeOperation='multiply';c.drawImage(marks.canvas,0,489+4*sin(t));c.restore()}
