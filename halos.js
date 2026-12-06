// A curved trail of overlapping ink separations, printed once at canvas resolution.
const {sin,cos,hypot,atan2,PI}=Math
const inks=[
 ['#ff7d12','#ff4b00','#ff004d','#ff0ab3','#ff78dd','#ad74ff','#44ddff','#7af5ff'],
 ['#ff3241','#fa0029','#ff0082','#ff25c1','#d089ff','#7354ff','#40cbff','#75f9f6'],
 ['#fff627','#ffbf0d','#ff601a','#ff3276','#ff67bc','#ee92ff','#8f87ff','#5fdbff'],
 ['#3323d5','#5819ed','#9820ff','#f548f2','#ffa5cf','#ffcb8b','#deff5d','#98ffcf']
].map(row=>row.map(s=>[1,3,5].map(j=>parseInt(s.slice(j,j+2),16))))
const stops=[0,.28,.406,.49,.61,.69,.78,1]
let seed=832;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
const layer=document.createElement('canvas');layer.width=840;layer.height=1200
const c=layer.getContext('2d'),p=c.createImageData(840,1200)
const dots=[
 [9,1136,39,1],[156,1037,133,0],[292,908,42,1],[403,866,72,2],
 [544,847,63,1],[639,827,28,0],[750,845,78,3],[840,904,24,2],
 [311,1092,24,2],[396,1108,47,3],[496,1082,34,0],[554,1034,20,1],
 [779,1116,34,0],[808,1032,21,1]
]
for(const [i,[x,y,r,id]] of dots.entries()){
 const colors=inks[id],angle=i*2.34-1.12
 for(let j=Math.max(0,y-r);j<Math.min(1200,y+r);j++)for(let l=Math.max(0,x-r);l<Math.min(840,x+r);l++){
  const dx=(l-x)/r,dy=(j-y)/r,d=hypot(dx,dy)
  if(d>=1)continue
  const noise=(rnd()+rnd()+rnd()-1.5)
  const wobble=.018*sin(atan2(dy,dx)*3+i)+.009*cos(d*28+i)+noise*.045
  const drift=(1-d)*.23
  const f=Math.max(0,Math.min(.999,hypot(dx-drift*cos(angle),dy-drift*sin(angle))+wobble))
  let n=0;while(f>stops[n+1])n++
  const a=(f-stops[n])/(stops[n+1]-stops[n]),k=(j*840+l)*4
  for(let channel=0;channel<3;channel++)p.data[k+channel]=colors[n][channel]*(1-a)+colors[n+1][channel]*a+noise*34
  p.data[k+3]=Math.max(0,Math.min(255,(1-f)*985+noise*52,255*(1-d)*10))
 }
}
c.putImageData(p,0,0)
function glint(x,y,r,angle,col){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);c.fillStyle=col
 c.fill(new Path2D('M0 -1 C.08 -.14 .14 -.07 .74 0 C.13 .06 .07 .15 0 1 C-.08 .14 -.14 .07 -.74 0 C-.13 -.06 -.07 -.15 0 -1'));c.restore()
}
c.lineWidth=1.8;c.strokeStyle='#392aff';c.beginPath();c.ellipse(153,1040,214,44,-.43,0,2*PI);c.stroke()
c.strokeStyle='#fff7e0';c.beginPath();c.ellipse(153,1040,214,44,-.43,.99,2.19);c.stroke()
glint(339,948,22,.24,'#272bfa');glint(182,1006,25,.18,'#fff7e0')
glint(77,916,41,.27,'#3253ff');glint(44,945,14,-.12,'#ff3684')
glint(458,1005,24,.32,'#ff318a');glint(347,1150,17,-.2,'#4632e5')
glint(748,842,16,.12,'#fffbde')
export default layer
