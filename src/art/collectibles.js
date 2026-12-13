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
    const progress = name==='pixel-mail' ? Math.max(0,Math.sin(time/530)) : 0;
    const lift = Math.round(7*progress);
    if (lift) {
      ctx.fillStyle='#425181';
      for(let y=0;y<5;y++) ctx.fillRect(dx+y*2,dy-y,21-y*4,1);
      ctx.fillStyle='#fff7e0';
      ctx.fillRect(dx+3,dy+1-lift,15,11);
      ctx.fillStyle='#bb7365';
      ctx.fillRect(dx+5,dy+3-lift,7,1);
      ctx.fillRect(dx+5,dy+5-lift,11,1);
    }
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{
      if (key === '.' || (lift && (key==='w'||(y===0 && x>0 && x<20)))) return;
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
  if (ctx.canvas.closest('#panorama')) day = ctx.canvas.parentElement.hasAttribute('day');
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
  // A cable car climbs the hillside towards the chapel.
  const track = x => Math.round(72-(x-205)*.53 + 3*Math.sin((x-205)*Math.PI/56));
  const ink = day?'#374675':'#2f254d';
  ctx.fillStyle=ink;
  for (let x=205;x<=261;x++) ctx.fillRect(x,track(x),1,1);
  const x=207+Math.round(25*(1-Math.cos(time/7400)));
  const y=track(x);
  ctx.fillRect(x,y,1,3);
  ctx.fillRect(x-3,y+3,7,5);
  ctx.fillStyle=day?'#bf4955':'#e87a64';
  ctx.fillRect(x-2,y+4,5,3);
  ctx.fillStyle=day?'#daf4ff':'#ffe9a9';
  ctx.fillRect(x-2,y+4,2,2);
  ctx.fillRect(x+1,y+4,2,2);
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
