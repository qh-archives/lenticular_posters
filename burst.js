const {cos,sin,PI}=Math
function shine(c,x0,y0,x1,y1,colors){
 const g=c.createLinearGradient(x0,y0,x1,y1)
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
 return g
}
const cyan=['#1d6499','#51edff','#c2ffff','#43dbff','#176b98'],rose=['#98258a','#ff4da8','#ffecfe','#ff80c7','#b1308c'],lime=['#178769','#93ff46','#fdffa0','#9aff42','#36b293']
const burst=document.createElement('canvas');burst.width=840;burst.height=1200
const c=burst.getContext('2d')
c.translate(676,1009)
for (const [x,y,w,colors] of [[-166,-126,8,cyan],[-47,-237,7,rose],[96,-246,8,cyan],[144,-67,6,lime],[171,17,6,cyan],[130,157,7,rose],[-11,145,7,lime],[-142,199,6,rose],[-189,76,7,cyan],[-244,-12,6,rose]]){
 c.save();c.rotate(Math.atan2(y,x));const len=Math.hypot(x,y)
 c.beginPath();c.moveTo(49,0);c.lineTo(len,-w);c.arc(len,0,w,-PI/2,PI/2);c.closePath()
 c.fillStyle=shine(c,0,-w,0,w,colors);c.fill();c.restore()
}
const lengths=[220,94,149,84,178,105,134,92,232,88,151,97,184,82,179,106]
const path=new Path2D()
for(let i=0;i<32;i++){
 const a=PI*i/16-.145,r=i%2?56+(i*13)%12:lengths[i/2]
 path.lineTo(cos(a)*r,sin(a)*r*.87)
}
path.closePath()
c.lineJoin='round'
for(const [s,cols,edge] of [
 [1,['#ecfc25','#9bff34','#0eb581','#b5ff2c','#ffff80'],'#98cc51'],
 [.83,['#02a7a6','#51ffdb','#21c897','#50fdaa'],'#0eac99'],
 [.70,['#ff71cf','#ffbadf','#ff86c3','#ffc3ef'],'#eb73ae'],
 [.42,['#94fffb','#aaffcd','#64e7ff'],'#fff4f6'],
 [.22,['#fffbea','#ffffff'],'#fffdf9']]){
 c.save();c.scale(s,s);c.lineWidth=2;c.strokeStyle=edge;c.stroke(path);c.fillStyle=shine(c,-95,-65,109,59,cols);c.fill(path);c.restore()
}
export default burst
