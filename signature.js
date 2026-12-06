// Original continuous pen strokes, in the 840 × 1200 print coordinate system.
const lines=[
 // I, entrance and return
 'M13 617 C-3 645 46 660 87 614 C115 581 137 536 173 518 ',
 'M61 558 C82 525 161 500 194 516 C211 526 184 549 166 551 Q153 550 170 537',
 // n
 'M88 622 Q108 615 132 595 L109 625 C136 604 152 588 156 596 C159 600 137 622 150 622 Q164 624 208 591',
 // P
 'M217 562 C213 542 299 500 351 514 C410 530 345 590 297 584 C269 579 324 557 345 563',
 'M323 530 C295 554 263 613 232 635 C211 650 177 656 181 641 C183 634 198 630 207 634',
 // a
 'M392 594 C383 575 341 600 343 617 C345 629 375 611 394 591 C383 603 371 622 386 620 Q400 618 424 598',
 // ss
 'M421 601 Q449 568 444 587 C440 595 429 596 434 604 C450 620 420 627 414 616 Q429 631 450 611 L477 591 Q499 571 487 588 C480 597 475 594 482 605 C495 624 466 623 462 616 Q477 626 507 603',
 // i n
 'M503 606 L529 587 C524 594 503 618 517 618 Q529 621 561 595 L542 620 C565 600 585 582 590 588 C593 592 568 614 582 616 Q599 619 632 591',
 'M540 564 L546 556',
 // g with a low, open loop
 'M679 591 C671 575 625 593 624 610 C623 627 658 603 682 586 C663 612 630 672 600 674 C579 673 615 641 665 618 C711 597 713 592 732 601 Q765 615 842 566'
];
// One punch diameter, with short runs of close marks and longer hand advances.
let seed=17376
function random(){return (seed=seed*16807%2147483647)/2147483647}
const holes=[],radius=7.1
for(const [index,d] of lines.entries()){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',d)
 const length=path.getTotalLength()
 let last=null,advance=0,cluster=0
 for(let i=0;i<=length;i+=.5){
  const p=path.getPointAtLength(i),u=p.x+(index>=3?22:0)
  const x=-17+1.153*u+.026*p.y,y=130-.012*u+.889*p.y-.078*x
  if(last)advance-=Math.hypot(x-last.x,y-last.y)
  last={x,y}
  if(advance>0)continue
  // Allow tight turns and crossings without punching through a previous hole.
  if(holes.some(([a,b])=>Math.hypot(x-a,y-b)<2*radius+1.1))continue
  holes.push([x,y,radius])
  if(cluster===0){
   advance=2*radius+5.5+random()*7.5
   cluster=1+Math.floor(random()*3)
  }else{
   advance=2*radius+1.1+random()**2*3.8
   cluster--
  }
 }
}
// Cut the printed stock, including any seams that cross the handwriting.
const apertures=new Path2D()
for(const [x,cy,r] of holes){
 apertures.moveTo(x+r,cy)
 apertures.arc(x,cy,r,0,Math.PI*2)
 apertures.closePath()
}
export function signature(c){
 c.save()
 c.globalCompositeOperation='destination-out'
 c.fillStyle='#000'
 c.fill(apertures)
 // Only the openings expose the paper edge and the shadow it casts below.
 const stock=new Path2D()
 stock.rect(-20,-20,880,1240)
 stock.addPath(apertures)
 c.globalCompositeOperation='destination-over'
 c.translate(-.45,-1.15)
 c.fillStyle='#e7dace'
 c.fill(stock,'evenodd')
 c.translate(1.8,3.35)
 c.filter='blur(1.05px)'
 c.fillStyle='rgba(63,0,29,.69)'
 c.fill(stock,'evenodd')
 c.filter='none'
 c.fillStyle='#ff318a'
 c.fillRect(-20,-20,880,1240)
 c.restore()
}
