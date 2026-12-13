import {registerPixelArt} from './pixel-art.js?v=3';

// A corner of ivy drapes over the picture frame. The leaves are drawn
// at native pixel resolution, with a subtle breeze along the hanging tip.
registerPixelArt('about-sparks', 60, 72, (ctx, time, day) => {
  const inks = day ? ['#253456','#257266','#47a780','#bde38c'] : ['#192039','#287268','#68b991','#d0ec9f'];
  const leaf = [
    '  000  00 ',
    ' 012200320',
    '0112323220',
    '011123220 ',
    ' 01113220 ',
    '  0112320 ',
    '   001230 ',
    '     0010 ',
    '       00 '
  ];
  function pixel(x,y,color) {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,1,1);
  }
  const breeze = y => Math.round(Math.sin(time/780+y/20)*y*.028);
  const curve = y => 9+Math.round(2.5*Math.cos(y/5))+breeze(y);
  for(let x=10;x<55;x++) {
    const y=6+Math.round(2*Math.sin(x/6));
    pixel(x,y,inks[0]);
    pixel(x,y+1,inks[2]);
  }
  for(let y=5;y<65;y++) {
    pixel(curve(y),y,inks[0]);
    pixel(curve(y)+1,y,inks[2]);
  }
  function drawLeaf(x,y,side) {
    leaf.forEach((line,row)=>[...line].forEach((key,col)=>{
      if(key!==' ') pixel(x+side*col,y+row,inks[key]);
    }));
  }
  for(const x of [12,24,35,47]) drawLeaf(x,Math.round(6+2*Math.sin(x/6)),1);
  for(const y of [4,13,22,31,40,49,59]) drawLeaf(curve(y),y,y%2?1:-1);
  for(const [x,y] of [[18,5],[9,25],[40,8],[13,46]]) {
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) pixel(x+dx,y+dy,'#faf0ca');
    pixel(x,y,'#f38b68');
  }
});
