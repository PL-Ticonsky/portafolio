import {registerPixelArt} from './pixel-art.js?v=3';

function painter(ctx) {
  return (x,y,w,h,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
}

function glow(ctx,x,y,r,color) {
  const halo=ctx.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,color);
  halo.addColorStop(1,color.slice(0,7)+'00');
  ctx.fillStyle=halo;
  ctx.fillRect(x-r,y-r,r*2,r*2);
}

// The still layer is regenerated only for a new size or palette.
function grove(w,h,day) {
  const layer=document.createElement('canvas');
  layer.width=w;
  layer.height=h;
  const ctx=layer.getContext('2d');
  const box=painter(ctx);
  const mid=Math.floor(w/2);
  let seed=71;
  const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  const sky=ctx.createLinearGradient(0,0,0,h);
  const tones=day?['#a9c9ea','#e4eaff','#fdf0cf','#7dbcca']:['#131831','#253357','#483c64','#156480'];
  tones.forEach((color,i)=>sky.addColorStop(i/3,color));
  box(0,0,w,h,sky);
  const meadow=day?['#2b4466','#387481','#599f87','#a3ca82','#ffdc8c']:['#0e172c','#113048','#18556a','#419280','#98d79b'];
  const stone=day?['#394366','#69728d','#9e9ab4','#e3d5c5']:['#10182e','#222d50','#38456a','#726180'];
  const floor=171;
  function tuft(x,y,r,color){
    for(let j=-r;j<=r;j++){
      const length=Math.floor(Math.sqrt(r*r-j*j)*1.45)+rand(3);
      box(x-length,y+j,length*2,1,color);
    }
  }
  // Distant forest and shafts of light.
  for(let layer=0;layer<3;layer++){
    ctx.globalAlpha=.12+layer*.065;
    const color=day?'#5674a0':'#141537';
    for(let x=0;x<w;x+=5+rand(10)){
      const y=rand(37)+8*layer;
      const thick=rand(6)+2;
      box(x,y,thick,floor-y,color);
      for(let i=0;i<6;i++) tuft(x+rand(16)-8,y+rand(14),rand(9)+5,color);
      tuft(x,floor-rand(13),10+rand(16),color);
    }
  }
  ctx.globalAlpha=1;
  for(const s of [-1,1]) {
    for(let j=0;j<6;j++){
      const x0=mid+s*(rand(mid)+12);
      const width=rand(18)+3;
      for(let y=0;y<135;y++) {
        ctx.globalAlpha=.065*(1-y/135);
        box(x0-s*y*.46,y,width,1,day?'#fffcdd':'#81cced');
      }
    }
  }
  ctx.globalAlpha=1;
  // A quiet clearing at the centre keeps the contact details legible.
  const mist=ctx.createRadialGradient(mid,99,8,mid,99,Math.max(90,Math.min(147,w*.46)));
  mist.addColorStop(0,day?'#fffaf4':'#111429');
  mist.addColorStop(.52,day?'#fff9f1ea':'#14162beb');
  mist.addColorStop(1,day?'#f8f1ef00':'#16152800');
  box(0,0,w,h,mist);
  box(0,floor,w,h-floor,day?'#78a2bd':'#132444');
  glow(ctx,mid,182,60,day?'#cdfffadd':'#298a9999');
  for(const dir of [-1,1]) {
    const x=mid+dir*Math.floor(w*.28);
    for(let i=0;i<22;i++) {
      box(x+rand(7),floor+i,rand(10)+2,1,day?'#fff6b975':'#fdb56968');
    }
  }
  for(let j=0;j<Math.floor(w*1.5);j++){
    const x=rand(w),y=floor+rand(h-floor);
    box(x,y,1+rand(15),1,rand(2)?'#c2fefa38':'#1a21454a');
  }

  function vine(x,y,len) {
    for(let i=0;i<len;i++){
      const a=x+Math.round(1.6*Math.sin(i*.23));
      box(a,y+i,1,1,meadow[2]);
      if(i%4===2){
        const sign=i%8===2?1:-1;
        box(a+sign,y+i,sign*2,2,meadow[2]);
        box(a+sign*2,y+i+2,sign*2,1,meadow[3]);
      }
    }
  }
  function pillar(x,y,width,base){
    for(let i=0;i<base-y;i+=9){
      const l=x+(rand(3)-1);
      box(l,y+i,width,9,stone[0]);
      box(l+1,y+i,width-4,8,stone[1]);
      box(l+1,y+i,2,7,stone[2]);
      box(l+width-5,y+i,1,7,stone[2]);
      if(rand(3)===0) box(l+4,y+i+1,2,3,stone[0]);
      if(i%36===0){
        box(l-2,y+i,width+4,3,stone[0]);
        box(l-1,y+i,width+2,1,stone[2]);
        box(l,y+i+1,Math.floor(width*.4),1,stone[3]);
      }
    }
    box(x-4,y-3,width+8,6,stone[0]);
    box(x-3,y-3,width+6,3,stone[2]);
    box(x-4,y-4,width+8,1,stone[3]);
    for(let i=-3;i<=width+3;i++) box(x+i,y-6,1,rand(5)+2,meadow[2]);
    vine(x+width-3,y-5,12+rand(18));
    vine(x+3,y-6,26+rand(17));
  }
  function lantern(x,y) {
    for(let i=0;i<y-7;i+=3) box(x,i,1,2,stone[1]);
    box(x-1,y-7,3,3,stone[0]);
    box(x-3,y-5,7,10,stone[0]);
    box(x-4,y-4,9,1,'#e69458');
    box(x-4,y+4,9,1,'#df804e');
    box(x-2,y-3,5,7,'#fb9249');
    box(x-1,y-2,3,5,'#fff6bd');
    box(x,y+5,1,3,'#ffc078');
    glow(ctx,x,y,18,day?'#ffae4980':'#ff883890');
  }
  for(const side of [-1,1]) {
    ctx.save();
    if(side===1) { ctx.translate(w,0); ctx.scale(-1,1); }
    const bank=Math.floor(w*.29);
    if(w>=260) {
      pillar(Math.round(w*.14),side===1?108:84,15,168);
      pillar(Math.round(w*.065),side===1?62:76,20,174);
    }
    // Overhanging branches, ivy and pendant lights.
    for(let x=0;x<bank;x++){
      const edge=Math.round(34*(1-x/bank)**2+4*Math.sin(x*.12));
      box(x,0,1,Math.max(0,edge),meadow[0]);
      if(x%6===0) tuft(x,edge,3+rand(5),meadow[rand(2)]);
      if(x%15===1) vine(x,edge,4+rand(23));
    }
    lantern(Math.floor(w*(w<184 ? .105 : .22)),side===1?41:50);
    if(w>300) lantern(Math.floor(w*.11),side===1?51:62);
    for(let x=0;x<bank;x+=5){
      const y=182-Math.round((1-x/bank)**1.8*39)+rand(4);
      const r=3+rand(7);
      box(x,y,7,h-y,meadow[0]);
      tuft(x,y,r,meadow[1]);
      tuft(x,y-3,r-1,meadow[2]);
      for(let j=0;j<9;j++){
        const k=x+rand(10)-4, a=y-r+rand(9);
        box(k,a,2,1,meadow[3]);
        if(rand(7)===0){
          const color=rand(2)?'#ff9991':'#b8b1ff';
          box(k-1,a-2,3,1,color);
          box(k,a-3,1,3,color);
          box(k,a-2,1,1,'#fff1ad');
        }
      }
    }
    for(let x=0;x<bank+11;x+=6) tuft(x,h-7+rand(9),6+rand(6),meadow[rand(2)]);
    ctx.restore();
  }
  return layer;
}

const backgrounds=new WeakMap();
registerPixelArt('contact-sparks',1,1,(ctx,time,day)=>{
  const {width,height}=ctx.canvas;
  const h=200, w=Math.max(1,Math.round(width*h/height));
  let cached=backgrounds.get(ctx);
  if(!cached || cached.day!==day || cached.layer.width!==w) {
    cached={day,layer:grove(w,h,day)};
    backgrounds.set(ctx,cached);
  }
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(cached.layer,0,0,width,height);
  ctx.save();
  ctx.scale(width/w,height/h);
  const box=painter(ctx);
  const t=time/1000;
  for(let i=0;i<60;i++){
    const edge=i%2?w:0;
    const x=edge+(i%2?-1:1)*((i*73)%(w*.34)+6*Math.sin(i+t*.6));
    const y=17+(i*37)%153+Math.sin(t*.75+i*.32)*6;
    if(y>44 && y<163 && Math.abs(x-w/2)<Math.min(62,w*.38)) continue;
    const pulse=.5+.5*Math.sin(i+t*1.5);
    ctx.globalAlpha=pulse*.85;
    const color=day?'#fff9c5':'#ffe38d';
    if(pulse>.74) glow(ctx,x,y,4,'#ffc15980');
    box(x,y,1,1,color);
  }
  ctx.globalAlpha=1;
  for(let i=0;i<30;i++){
    const x=w/2+((i*37)%115)-57+Math.sin(i+t)*4;
    if(Math.abs(x-w/2)>w*.23) continue;
    box(x,173+i%25,2+i%7,1,day?'#ddfaffaa':'#63c3c688');
  }
  ctx.restore();
},{responsive:true});

// Retain the upright emblem and its orbit. The central portion passes behind
// the text. The exposed tip meets the water at the same height in both modes.
registerPixelArt('contact-sword',201,200,(ctx,time,day)=>{
  const t=time/1000;
  const box=painter(ctx);
  const ink=day?'#38335a':'#11112c';
  const gold=day?'#ba6231':'#fca864';
  const light=day?'#ffe49c':'#ffe6a4';
  const blue=day?'#42478a':'#6871cc';
  const mint=day?'#21869c':'#63f1da';
  ctx.save();
  ctx.translate(100,0);
  for(let i=0;i<360;i++){
    const a=Math.PI*i/180;
    if(i%45>39 || i%45<6) continue;
    ctx.globalAlpha=.21+.25*Math.max(0,Math.cos(a*2-t))**6;
    box(Math.sin(a)*81,99+Math.cos(a)*81,1,1,day?blue:'#a89aea');
    if(i%4===0) box(Math.sin(a)*78,99+Math.cos(a)*78,1,1,mint);
  }
  ctx.globalAlpha=1;
  function star(x,y,r,c){
    box(x-r,y,2*r+1,1,c);
    box(x,y-r,1,2*r+1,c);
    box(x-1,y-1,3,3,c);
    box(x,y,1,1,'#fffde2');
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const x=Math.sin(a)*81,y=99+Math.cos(a)*81;
    if(i===0 || i===4) continue;
    star(x,y,Math.round(3+Math.sin(t*2+i)),gold);
  }
  // Faceted silver-blue blade.
  for(let y=32;y<=183;y++) {
    const r=y<161?6:Math.ceil((183-y)*.27);
    const sweep=(t*38)%235;
    const shimmer=Math.abs(y-sweep)<3;
    box(-r-1,y,2*r+3,1,ink);
    box(-r,y,2*r+1,1,day?'#70abc7':'#b9c7ff');
    box(-r,y,r,1,blue);
    box(-r,y,1,1,mint);
    box(r,y,1,1,'#ecfffa');
    box(0,y,1,1,shimmer?'#fffde5':mint);
    if(shimmer) box(-r+1,y,r*2,1,'#ffffff88');
  }
  // Close the bezel above and below the gem as well as along the diagonals.
  function gem(y,r) {
    for(let i=-r-1;i<=r+1;i++) {
      const d=Math.min(r+2,r+3-Math.abs(i));
      box(-d,y+i,2*d+1,1,ink);
    }
    for(let i=-r;i<=r;i++) {
      const d=r-Math.abs(i);
      box(-d-1,y+i,2*d+3,1,i>0?gold:light);
      if(d>0) box(1-d,y+i,2*d-1,1,i<0?'#9bf8dc':'#168a9c');
    }
    box(-1,y-2,2,3,'#fffbe3');
  }
  box(-4,9,9,24,ink);
  box(-3,10,7,20,blue);
  box(-3,10,2,20,day?'#292d62':'#353366');
  for(let i=12;i<=24;i+=4) {
    box(-3,i+1,7,1,ink);
    box(-3,i,7,1,gold);
    box(1,i,2,1,light);
  }
  box(-5,12,11,3,ink);
  box(-4,13,9,1,gold);
  gem(8,4);
  // Mirror around the central pixel. A full silhouette under the gold
  // closes the stair steps and the vertical edge at each wing tip.
  for(const sign of [-1,1]) {
    for(let feather=2;feather>=0;feather--) {
      const length=37-feather*7;
      for(let pass=0;pass<2;pass++) {
        for(let i=0;i<length;i++){
          const x=sign*i;
          const y=28+feather*4-Math.round(14*(i/length)**2);
          const b=Math.ceil(5*Math.sin((i+2)/(length+2)*Math.PI)) + 2;
          if(pass===0) {
            box(x-1,y-1,3,b+3,ink);
            continue;
          }
          box(x,y,1,b+1,feather===0?gold:blue);
          box(x,y,1,2,feather===0?light:'#b7deff');
          if(i>8 && i<length-4) box(x,y+3,1,1,feather===0?'#a24e40':mint);
        }
      }
    }
  }
  gem(32,7);
  glow(ctx,0,32,16,'#6affec60');
  star(0,31,Math.round(1.7+Math.sin(t*2)), '#ffffdc');
  for(let i=0;i<3;i++) {
    const phase=(t*.4+i/3)%1;
    const radius=5+phase*29;
    ctx.globalAlpha=1-phase;
    for(let k=0;k<96;k++){
      const angle=k*Math.PI/48;
      box(radius*Math.sin(angle),184+radius*.17*Math.cos(angle),2,1,'#bcfff5');
    }
  }
  ctx.globalAlpha=1;
  glow(ctx,0,184,15,'#67ffe7a3');
  ctx.restore();
});
