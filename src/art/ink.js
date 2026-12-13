import {registerPixelArt} from './pixel-art.js?v=3';

// Preserve the original brush strokes. Convert their dark paper into transparency
// once, at the same resolution as the pixel sun behind them.
export function loadTerminalBackdrop() {
  const canvas=document.querySelector('#terminal-backdrop');
  if (!canvas.dataset.src) return;
  const image=new Image();
  image.onload=()=>{
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    const {width:w,height:h}=canvas;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(image,0,0,w,h);
    const ink=ctx.getImageData(0,0,w,h);
    for (let i=0;i<ink.data.length;i+=4) {
      const [r,g,b]=ink.data.subarray(i,i+3);
      const level=Math.round((r+g+b)/3);
      ink.data[i+3]=Math.round((level-48)/28)*42;
      ink.data[i]=Math.min(255,r+38);
      ink.data[i+1]=g+27;
      ink.data[i+2]=b+21;
    }
    ctx.clearRect(0,0,w,h);
    const disk=ctx.createLinearGradient(0,22,0,143);
    disk.addColorStop(0,'#da5249');
    disk.addColorStop(1,'#74294438');
    ctx.fillStyle=disk;
    for(let y=-59;y<=59;y++) {
      const radius=Math.floor(Math.sqrt(59*59-y*y));
      if (y!==34 && y!==41 && y!==53 && y!==54) ctx.fillRect(156-radius,81+y,2*radius,1);
    }
    const strokes=document.createElement('canvas');
    strokes.width=w; strokes.height=h;
    strokes.getContext('2d').putImageData(ink,0,0);
    ctx.drawImage(strokes,0,0);
    strokes.className='plain-ink';
    canvas.after(strokes);
    // Paw-print seal.
    ctx.fillStyle='#df5848';
    ctx.fillRect(245,109,12,14);
    ctx.fillStyle='#ffdda5';
    for(const [x,y] of [[247,114],[249,112],[252,112],[254,114],[249,117],[251,117],[250,116],[248,118],[252,118]]) ctx.fillRect(x,y,2,2);
  };
  image.src=canvas.dataset.src;
  delete canvas.dataset.src;
}

const leaf=['...1...', '.1.21.2','1123212','.12221.','1211121','...0...'];
const palette=['#352437','#862f42','#d55844','#ffb65f'];
// A separate low-resolution layer keeps particles sharp in portrait as well.
registerPixelArt('ink-wind',320,180,(ctx,time,day)=>{
  const scale=Math.max(2,Math.round(ctx.canvas.width/390));
  const w=Math.ceil(ctx.canvas.width/scale),h=Math.ceil(ctx.canvas.height/scale);
  let seed=591;
  const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  ctx.save();
  ctx.scale(scale,scale);
  function maple(x,y,flip=false) {
    leaf.forEach((row,dy)=>{
      for(let i=0;i<row.length;i++) {
        if(row[i]==='.') continue;
        ctx.fillStyle=palette[row[i]];
        ctx.fillRect(x+(flip?-i:i),y+dy,1,1);
      }
    });
  }
  function branch(x,y,length,angle,size) {
    ctx.fillStyle=day?'#686184':'#0a0b17';
    for(let i=0;i<length;i++) {
      x+=Math.cos(angle); y+=Math.sin(angle);
      ctx.fillRect(Math.round(x),Math.round(y),size,size);
      if(i%6===0) angle+=(rnd(5)-2)/10;
    }
    if(size>1) {
      branch(x,y,length*.74,angle+.46,size-1);
      branch(x,y,length*.71,angle-.64,size-1);
    } else {
      for(let i=0;i<6;i++) maple(Math.round(x)+rnd(15)-8,Math.round(y)+rnd(10)-4,rnd(2));
    }
  }
  ctx.globalAlpha=day ? .55 : .72;
  const span=Math.min(38,w*.12,h*.16);
  branch(w+2,2,span,2.64,4);
  branch(-5,h-3,span,-.38,4);
  for(let i=0;i<55;i++) {
    const phase=rnd(1000)+time/120;
    const x=Math.round((rnd(w)+Math.sin(phase/9)*7+w)%w);
    const y=Math.round((rnd(h)+phase*.84)%h);
    ctx.globalAlpha=(.45+.27*Math.sin(phase/4))*(day ? .66 : 1);
    if (i<8) maple(x,y,Math.sin(phase/7)>0);
    else {
      ctx.fillStyle=i%2?'#ffaf72':'#e46243';
      ctx.fillRect(x,y,1,1);
      ctx.globalAlpha*=.15;
      ctx.fillRect(x-1,y-1,3,3);
    }
  }
  ctx.restore();
},{responsive:true});
