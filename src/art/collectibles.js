import {registerPixelArt} from './pixel-art.js?v=3';

// Artwork uses a shared indexed palette, with one canvas pixel per cell.
const award = [
'...bbbb.....rrrr...',
'....bbbb...rrrr....',
'.....bbbb.rrrr.....',
'......bbbrrrr......',
'.......brrrr.......',
'......ggggggg......',
'.....gyyyyyyyg.....',
'....gywwyyyyyyg....',
'...gywyyywyyyyyg...',
'...gyyyywwwyyyyg...',
'...gyywwwwwwwyyg...',
'...gyyywwwwwyyyg...',
'...gyyywwywwyyyg...',
'....gyyyyyyyyyg....',
'.....ggyyyyygg.....',
'......ggggggg......'
];
const letter = [
'kkkkkkkkkkkkkkkkkkkkk',
'kwwwwwwwwwwwwwwwwwwwk',
'kkwwwwwwwwwwwwwwwwwkk',
'kbkkwwwwwwwwwwwwwkkbk',
'kbbbkkwwwwwwwwwkkbbbk',
'kbbbbbkkwwwwwkkbbbbbk',
'kbbbbbbbrrrrrbbbbbbbk',
'kbbbbbkkrrrrrkkbbbbbk',
'kbbbkkbbbrrrbbbkkbbbk',
'kbkkbbbbbbrbbbbbbkkbk',
'kkbbbbbbbbbbbbbbbbbkk',
'kkkkkkkkkkkkkkkkkkkkk'
];
function sprite(name, rows) {
  registerPixelArt(name, 40, 24, (ctx,time,day) => {
    const palette = {k:'#30334f',w:'#fff5dc',b:'#92b0f0',g:'#c77946',y:'#ffcc63',r:'#f27c86'};
    const bob = Math.round(Math.sin(time/465));
    const dx = Math.floor((40-rows[0].length)/2), dy = (24-rows.length)/2 + bob;
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{
      if (key === '.') return;
      ctx.fillStyle = key==='y' && (x+y)===Math.floor(time/85)%45 ? palette.w : palette[key];
      ctx.fillRect(x+dx,y+dy,1,1);
    }));
    ctx.fillStyle = day?'#176251':'#ffdea1';
    for(const [x,y] of [[4,13],[9,4],[34,7],[31,19]]) {
      const r = Math.round(1+Math.sin(time/300+x));
      ctx.fillRect(x-r,y,r*2+1,1);
      ctx.fillRect(x,y-r,1,r*2+1);
    }
  });
}
sprite('pixel-award',award);
sprite('pixel-mail',letter);

registerPixelArt('sky-life',300,110,(ctx,time,day)=>{
  const tick = Math.floor(time/120);
  if(!day) {
    for(let i=0;i<24;i++) {
      ctx.globalAlpha = .45+.45*Math.sin(time/640+i*15);
      ctx.fillStyle='#ffe8c7';
      const x=105+(i*43)%191, y=4+(i*17)%31;
      ctx.fillRect(x,y,1,1);
      if(i%5===0 && ctx.globalAlpha>.6) {
        ctx.fillRect(x-1,y,3,1);
        ctx.fillRect(x,y-1,1,3);
      }
    }
    const step = Math.floor(time/48)%180;
    for(let i=0;i<10 && step<36;i++) {
      ctx.globalAlpha = (1-i/10)*(1-step/36);
      ctx.fillRect(257-3*(step-i), step-i,3,1);
    }
  }
  ctx.globalAlpha=1;
  ctx.fillStyle=day?'#2c5258':'#372342';
  for(const [offset,elevation] of [[0,0],[9,4],[18,8],[14,-2],[26,1]]) {
    const x=310-(tick+offset)%250;
    const y=31+elevation+Math.round(Math.sin(x/24)*5);
    const wing = [1,0,-1,0][(tick+offset)%4];
    ctx.fillRect(x,y,1,1);
    ctx.fillRect(x-2,y-wing,2,1);
    ctx.fillRect(x+1,y-wing,2,1);
  }
});

registerPixelArt('pixel-pc',48,42,(ctx,time,day)=>{
  function box(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  const ink=day?'#31453c':'#0e1022';
  const body=day?'#86b6ac':'#8788bc';
  const highlight=day?'#c1e0cc':'#d4d5ff';
  const green='#96f4b1';
  const y=Math.round(Math.sin(time/450));
  box(5,38,39,2,'#10122155');
  ctx.save();
  ctx.translate(0,y);
  box(6,4,35,30,ink);
  box(8,2,31,32,ink);
  box(8,4,31,28,body);
  box(8,4,28,26,highlight);
  box(11,7,22,18,ink);
  box(12,8,20,16,'#19293d');
  for(const x of [16,26]) box(x,12,2,time%3400<110 && time!==null ? 1 : 4,green);
  box(19,19,6,1,green);
  box(18,18,1,1,green);
  box(25,18,1,1,green);
  box(12,27,9,1,body);
  box(31,27,2,2,'#fb896d');
  box(3,34,38,4,ink);
  box(5,33,33,3,body);
  for(let i=0;i<10;i++) box(6+i*3,33,2,2,highlight);
  box(41,12,5,1,green);
  box(43,10,1,5,green);
  ctx.restore();
});
