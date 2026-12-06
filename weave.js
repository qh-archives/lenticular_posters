import {signature} from './signature.js'
const W=840,H=1200,L=120
const rows=[
 '1101101',
 '0011010',
 '1010110',
 '1101011',
 '1000110',
 '0001001',
 '0110010',
 '1001101',
 '0010110',
 '0101000'
]
function compose(){
 const sheet=document.createElement('canvas')
 sheet.width=W;sheet.height=H
 const k=sheet.getContext('2d')
 k.fillStyle='#1536ef'
 function line(text,x,y,size,tracking,style=''){
  k.font=style+' '+size+'px "Times New Roman",serif'
  k.letterSpacing=tracking+'px'
  k.fillText(text,x,y)
 }
 line('In Passing',-12,104,171,-11)
 line('Passing',702,104,151,-9,'italic')
 line('In Passing',142,215,142,-9)
 line('Passing',-49,321,154,-8,'italic')
 line('In Passing',460,302,146,-8)
 line('Passing',-52,464,182,-13)
 line('In Passing',521,446,160,-9)
 line('In Passing',-45,818,166,-10)
 line('In Passing',461,804,159,-10,'italic')
 line('In Passing',-37,939,186,-12)
 line('Passing',625,939,174,-10)
 line('Passing',-33,1038,148,-9,'italic')
 line('In Passing',502,1058,158,-10)
 line('In Passing',-68,1198,188,-12)
 line('In Passing',561,1198,169,-11)
 // Let fragments enter the signature band from the adjoining rows.
 k.save()
 k.beginPath();k.rect(0,480,W,240);k.clip()
 k.clearRect(0,480,W,240)
 k.globalAlpha=.88
 line('Passing',-91,551,130,-8,'italic')
 line('In Passing',451,537,113,-7)
 line('Passing',253,743,123,-7)
 k.restore()
 // Set the small impressions on their own slips.
 for(const [x,y] of [[606,179],[249,1007],[737,685]]){
  k.clearRect(Math.floor(x/L)*L,Math.floor(y/L)*L,L,L)
  line('In Passing',x,y,29,-1.5,'italic')
  line('In Passing',x+17,y+24,28,-1.6)
 }
 return sheet
}
// Sample the same Bézier as the fine pink line. The two inks bleed
// slightly out of register, with a fixed stipple around each edge.
const arc='M811 163 C805 403 705 739 522 1179'
function inkTrail(c,rnd){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',arc)
 for(const [distance,r,blue] of [[0,39,false],[68,23,true],[145,62,false],[226,34,false],[308,52,true],[365,20,false]]){
  const {x,y}=path.getPointAtLength(distance)
  const pad=Math.ceil(r*1.2),size=2*pad
  const dot=document.createElement('canvas')
  dot.width=dot.height=size
  const ctx=dot.getContext('2d'),im=ctx.createImageData(size,size)
  const colors=blue?[[27,49,245],[54,84,255],[255,67,170],[255,152,207],[78,192,255]]:
   [[255,17,116],[255,42,149],[253,108,218],[61,89,255],[92,208,255]]
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const u=(i-pad)/r,v=(j-pad)/r
   const noise=rnd()+rnd()-1
   const d=Math.hypot(u-.065,v+.055)*.7+Math.hypot(u*1.08,v)*.3+noise*.095
   if(d>=1.09)continue
   const f=Math.min(3.999,Math.max(0,(d-.31)*6.35)),n=Math.floor(f)
   const k=4*(j*size+i)
   for(let m=0;m<3;m++)im.data[k+m]=colors[n][m]+(colors[n+1][m]-colors[n][m])*(f-n)+noise*34
   im.data[k+3]=255*Math.min(1,(1.09-d)*2.35)*(.96+noise*(d<.46?.08:.45))
  }
  ctx.putImageData(im,0,0)
  c.drawImage(dot,x-pad,y-pad)
 }
}
let rendered
export function weave(c){
 if(rendered===c)return
 const type=compose()
 let seed=218
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 // Fade the ink beneath each seam independently, keeping the tile faces clean.
 c.fillStyle='#fffdf7';c.fillRect(0,0,W,H)
 let index=0
 function seam(x,y,dx,dy){
  const g=c.createLinearGradient(x,y,x+dx,y+dy),phase=++index*17.3
  for(let i=0;i<=48;i++){
   const t=i/48
   const pressure=.43+.36*Math.sin(t*16+phase)+.23*Math.cos(t*31-phase*.71)+.09*Math.sin(t*97+phase)
   g.addColorStop(t,'rgba(9,8,8,'+Math.max(.018,Math.min(.98,pressure))+')')
  }
  c.fillStyle=g;c.fillRect(x-(dx?0:8),y-(dy?0:8),dx||16,dy||16)
 }
 for(let x=L;x<W;x+=L)seam(x,0,0,H)
 for(let y=L;y<H;y+=L)seam(0,y,W,0)
 const tiles=new Path2D()
 for(let j=0;j<10;j++)for(let i=0;i<7;i++){
  const x=i*L,y=j*L
  const tile=new Path2D()
  tile.roundRect(x+.68,y+.68,L-1.36,L-1.36,[5+rnd()*4,5+rnd()*4,5+rnd()*4,5+rnd()*4])
  tiles.addPath(tile)
  c.save();c.clip(tile)
  c.fillStyle=['#fffdf6','#fdfbf4','#fdfcf7','#fefcf6'][Math.floor(rnd()*4)]
  c.fillRect(x,y,L,L)
  if(rows[j][i]==='1'){
   c.translate(x+60,y+60);c.rotate((rnd()-.5)*.034)
   c.globalAlpha=.91+rnd()*.09
   c.drawImage(type,-x-60+rnd()*5-2,-y-60+rnd()*6-3)
  }
  c.restore()
 }
 c.save();c.clip(tiles)
 c.strokeStyle='rgba(255,56,146,.82)';c.lineWidth=1.55
 c.stroke(new Path2D('M-12 290 Q38 160 113 65 M636 -20 C509 213 269 459 147 817 C20 1190 372 1272 622 912 M609 919 L624 907 L623 927 '+arc))
 inkTrail(c,rnd)
 c.restore()
 signature(c)
 // A fixed, light paper tooth and small breaks in the printed ink.
 const image=c.getImageData(0,0,W,H),d=image.data
 for(let i=0;i<d.length;i+=4){
  const blue=d[i+2]-d[i]>60
  const noise=(rnd()+rnd()-1)*(blue?35:12)
  const wear=blue?(rnd()<.023?112:rnd()**4*40):0
  for(let j=0;j<3;j++)d[i+j]+=noise+wear
 }
 c.putImageData(image,0,0)
 rendered=c
}
