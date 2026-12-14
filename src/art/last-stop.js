// Small integer grids keep the contours crisp when scaled with image-rendering:pixelated.
const {round,abs,sin,cos,PI} = Math;
function brush(ctx) {
  function box(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(x,y,u,v,color,size=1) {
    const steps=Math.ceil(Math.max(abs(u-x),abs(v-y),1));
    for(let i=0;i<=steps;i++) box(x+(u-x)*i/steps,y+(v-y)*i/steps,size,size,color);
  }
  function oval(x,y,w,h,color) {
    for(let i=-h;i<=h;i++) {
      const r=round(w*Math.sqrt(1-(i/h)**2));
      box(x-r,y+i,r*2+1,1,color);
    }
  }
  function glow(x,y,r,color) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,2*r,2*r,gradient);
  }
  function star(x,y,r,color) {
    box(x-r,y,r*2+1,1,color);
    box(x,y-r,1,r*2+1,color);
  }
  return {box,line,oval,glow,star};
}

export function drawCompass(canvas,angle,time) {
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const {box,line,oval,star}=brush(ctx);
  const ink='#271c40', shade='#a94b46', gold='#fb9a58', cream='#fff0bc';
  // Stepped, extruded fours cut from the same brass as the compass.
  for(const x of [6,106]) {
    function four(offset,pad,color) {
      function bar(left,top,width,height) {
        box(x+left-pad,top+offset-pad,width+2*pad,height+2*pad,color);
      }
      bar(23,5,10,42);
      bar(0,28,39,9);
      for(let i=0;i<6;i++) bar(20-4*i,5+4*i,11,5);
    }
    four(4,2,ink);
    four(0,2,ink);
    four(3,0,shade);
    four(0,0,gold);
    four(-1,0,cream);
    box(x,33,39,3,'#ffbf76');
    box(x+23,33,10,11,'#ffbf76');
    box(x+23,33,3,11,'#ffe497');
    box(x+23,4,10,2,'#fffde8');
    for(let i=0;i<6;i++) box(x+20-i*4,4+i*4,4,2,'#fffde8');
    box(x,28,23,2,'#fffde8');
    box(x+30,6,3,40,'#ffc776');
    box(x+23,44,10,2,gold);
  }
  const x=75,y=25;
  oval(x,y+3,24,24,ink);
  oval(x,y+3,22,22,shade);
  oval(x,y,24,24,ink);
  oval(x,y,22,22,gold);
  oval(x,y-1,21,21,cream);
  oval(x,y,19,19,ink);
  oval(x,y,17,17,'#155371');
  oval(x,y+1,16,16,'#247f8c');
  for(let i=0;i<16;i++) {
    const a=i*PI/8;
    const r=i%4===0?12:15;
    line(x+cos(a)*r,y+sin(a)*r,x+cos(a)*16,y+sin(a)*16,i%4?'#8fdbca':cream);
  }
  for(const side of [0,PI]) {
    const u=cos(angle+side), v=sin(angle+side);
    for(let d=0;d<14;d+=.5) {
      const r=(14-d)*.32;
      const px=x+d*u, py=y+d*v;
      line(px-r*v,py+r*u,px+r*v,py-r*u,side?'#b0eeee':'#ff6151');
      line(px,py,px+r*v,py-r*u,side?'#fff9d8':'#ffb46f');
    }
  }
  oval(x,y,3,3,ink);
  oval(x,y,2,2,gold);
  box(x-1,y-1,2,2,cream);
  for(const [i,j] of [[13,26],[54,8],[94,42],[141,12]]) {
    star(i,j,round(2+sin(time*2+i)), '#fffde5');
  }
}

export function makeValley(canvas,day) {
  const unit=Math.max(2,round(canvas.clientHeight/270));
  const w=canvas.width=round(canvas.clientWidth/unit);
  const h=canvas.height=round(canvas.clientHeight/unit);
  const layer=document.createElement('canvas');
  layer.width=w;
  layer.height=h;
  const ctx=layer.getContext('2d');
  const {box,oval,line,glow}=brush(ctx);
  let seed=404;
  const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  const sky=ctx.createLinearGradient(0,0,0,h);
  const stops=day?
    ['#89b6ef','#c6e5ff','#ffefcb','#ffc590','#9275a2']:
    ['#101532','#373367','#a15b88','#ffac7c','#574f85'];
  [0,.35,.54,.65,.85].forEach((position,i)=>sky.addColorStop(position,stops[i]));
  box(0,0,w,h,sky);
  const sunX=round(.824*w),sunY=round(.566*h),sunR=round(Math.min(w*.088,h*.076));
  glow(sunX,sunY,sunR*3.5,'#ffbd6ec7');
  oval(sunX,sunY,sunR,sunR,'#fff6c4');
  const stars=[];
  for(let i=0;i<w*h/300;i++) {
    const x=rand(w), y=rand(.5*h);
    if(day && rand(5)) continue;
    if(i%11===0) stars.push([x,y]);
    else box(x,y,1,1,'#fff1d987');
  }
  // Backlit cloud banks, leaving an opening over the pass.
  for(let i=0;i<30;i++) {
    const x=rand(w+60)-42, y=rand(h*.36)+h*.2;
    if(x>w*.24 && x<w*.68) continue;
    const size=15+rand(48);
    const color=day?'#fffdf3':'#f7a78f';
    ctx.globalAlpha=.24+.6*y/h;
    for(let j=0;j<size;j++) {
      const rise=round((4+2*sin(j*.24)+rand(2))*sin(PI*j/size));
      box(x+j,y-rise,1,rise,day?'#fffae5':'#d98697');
    }
    box(x-5,y,size+9,1,color);
    box(x+6,y+3,size*.57,1,color);
  }
  ctx.globalAlpha=1;
  const hills=day?['#ce99a6','#9184b0','#6578a1','#415984']:['#aa5980','#734678','#4d3968','#302c55'];
  for(let k=0;k<4;k++) {
    let noise=0;
    for(let x=0;x<w;x++) {
      noise=.83*noise+(rand(3)-1)*.75;
      const z=x*.049+k*4;
      const dip=abs(x/w-.5)*2;
      const y=h*(.66+k*.044-.145*dip*dip)+noise+sin(z)*5+sin(z*2.2)*3;
      box(x,y,1,h,hills[k]);
      if(k<2 && rand(5)===0) box(x,y+rand(8),1,1,'#ffcc9355');
    }
  }
  // The lights of Bogotá, seen from the forest above the city.
  for(let k=0;k<3;k++) {
    const wall=(day?['#8179a0','#59638c','#36466d']:['#503661','#302b50','#201f3e'])[k];
    for(let x=0;x<w;) {
      const width=3+rand(7);
      const top=round(h*(.732+k*.047)+rand(10)-rand(14));
      box(x,top,width,h,wall);
      box(x,top,width,1,'#f8a17d80');
      if(!rand(5)) box(x+1,top-5,1,5,wall);
      for(let y=top+2;y<h*.88;y+=3) {
        for(let dx=1;dx<width-1;dx+=2) {
          if(rand(3)===0) box(x+dx,y,1,1,rand(2)?'#ffd186':'#cd8786');
        }
      }
      x+=width+rand(2);
    }
  }
  const pine=(x,y,size,color)=>{
    box(x-1,y-size,2,size,color);
    for(let j=2;j<size*.9;j++) {
      const r=round(j*(.215-(j%6)*.018));
      box(x-r,y-size+j,r*2+1,1,color);
    }
  };
  for(let k=0;k<2;k++) {
    const color=day?['#326079','#183b53'][k]:['#192541','#10152d'][k];
    for(let x=0;x<w;x+=2+rand(5)) {
      const edge=(abs(x/w-.5)*2)**3;
      const y=h*(.885+.045*k-edge*.13);
      box(x,y,8,h,color);
      pine(x,y,round(6+rand(16)+edge*rand(48)),color);
    }
  }
  const dark='#191930';
  const ground=round(h*.91);
  // A wooden rail and matching lamps frame the sleeping pets.
  box(0,ground,w,h,day?'#14374b':'#10132b');
  box(0,ground-14,w,4,dark);
  box(0,ground-14,w,1,'#ae6970');
  for(let x=round(w/2)-Math.ceil(w/100)*50+25;x<w;x+=50) {
    box(x-2,ground-17,5,20,dark);
    box(x-2,ground-17,5,2,'#865059');
  }
  const lamps=[round(w*.1),round(w*.9)];
  for(const x of lamps) {
    box(x-3,ground-23,7,26,dark);
    box(x-2,ground-24,2,24,'#744354');
    box(x-5,ground-24,11,2,dark);
    box(x-4,ground-35,9,11,dark);
    box(x-3,ground-34,7,9,'#ff8a42');
    box(x-2,ground-33,5,7,'#ffdf85');
    box(x-1,ground-31,3,5,'#fff6bd');
    box(x-6,ground-36,13,2,dark);
    for(let j=0;j<5;j++) box(x-j,ground-41+j,j*2+1,1,dark);
    glow(x,ground-29,20,'#ff985e80');
  }
  const grass=day?['#22535a','#328275','#72ae77','#d2dc87']:['#13203b','#1a4155','#267070','#63a57e'];
  for(let x=0;x<w;x+=2) {
    const edge=abs(x/w-.5)*2;
    const y=ground+2+rand(3)-round(8*edge**3);
    oval(x,y,5,3+rand(3),grass[rand(3)]);
    if (rand(5)===0) {
      box(x,y-6,1,6,grass[3]);
      oval(x,y-6,2,1,rand(2)?'#f79b93':'#ffd479');
      box(x,y-6,1,1,'#fff8ad');
    }
    box(x,y+rand(10),rand(5),1,grass[rand(3)]);
  }
  // Two suspended cabins travel in opposite directions along a sagging cable.
  const compact=w<h || canvas.clientHeight<530;
  const cable=x=>h*(compact
    ? .55+.085*x/w+.07*sin(PI*x/w)
    : .395+.21*x/w+.19*sin(PI*x/w));
  for(let x=0;x<w;x++) {
    box(x,cable(x),1,1,dark);
    box(x,cable(x)+3,1,1,'#332746b0');
  }
  const screen=canvas.getContext('2d');
  const pen=brush(screen);
  function cabin(x,y,color) {
    pen.box(x-2,y-1,5,3,dark);
    pen.box(x,y,1,7,dark);
    pen.box(x-5,y+6,11,13,dark);
    pen.box(x-7,y+8,15,9,dark);
    pen.box(x-6,y+8,13,9,color);
    pen.box(x-4,y+7,9,1,'#ffcb8e');
    pen.box(x-6,y+9,13,5,dark);
    for(const dx of [-5,-1,3]) {
      pen.box(x+dx,y+9,3,4,'#ffe7a3');
      pen.box(x+dx,y+12,3,1,'#f69961');
    }
    pen.box(x-4,y+15,9,1,'#ffc18e');
    pen.glow(x,y+10,11,'#ffbb6240');
  }
  return time=>{
    screen.drawImage(layer,0,0);
    stars.forEach(([x,y],i)=>{
      screen.globalAlpha=.63+.37*sin(i+time*1.8);
      pen.star(x,y,round(1+sin(i+time*1.8)),'#fff2cc');
    });
    screen.globalAlpha=1;
    const phase=(time*.018+.188)%1;
    for(const [p,color] of [[phase,'#e55647'],[1-phase,'#388692']]) {
      const x=round(p*(w+22)-11);
      cabin(x,cable(x),color);
    }
    for(const x of lamps) pen.glow(x,ground-29,round(13+2*sin(time*3+x)),'#ffad5e8f');
    for(let i=0;i<26;i++) {
      const x=(i*67)%w+4*sin(time*.7+i);
      const y=ground-i%8*4+3*cos(time+i*.72);
      screen.globalAlpha=.55+.45*sin(time*1.6+i*5);
      pen.glow(x,y,4,'#ffbc5699');
      pen.box(x,y,1,1,'#fff1a6');
    }
    screen.globalAlpha=1;
  };
}
