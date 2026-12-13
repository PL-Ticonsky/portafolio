// A continuous panorama. The street and skyline share world coordinates with
// the traffic, birds and cable car, even when the visitor pans or resizes.
const W=1080, H=336;
const campusX=372;
export const campusCentre=campusX/W;
const cable=x=>Math.round(156-(x-610)*.66+8*Math.sin(Math.PI*(x-610)/120));
const avenue=y=>Math.round(543-(y-211)*.47);
const lane=y=>Math.round(2+(y-211)*.25);

function brush(ctx) {
  return (x,y,w,h,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
}

// Calle 40. Draw the lettering on the pixel grid as well, so it remains
// legible at every zoom level without relying on a loaded font.
function drawCampus(ctx,day) {
  ctx.save();
  ctx.translate(campusX-60,205);
  const box=brush(ctx);
  const ink=day?'#283251':'#1c1936';
  const brick=day?'#d2a476':'#ad6964';
  const stone=day?'#ffe0ab':'#f4b574';
  const shadow=day?'#976956':'#673951';
  const light=day?'#fff2cf':'#ffe294';
  const glass=day?'#6093a7':'#49406a';
  const glint=day?'#aedce1':'#aa8aa4';

  // Two brick wings with recessed windows, concrete bands and sunshades.
  for(const [x,w,top] of [[0,34,13],[47,73,4]]) {
    box(x,top,w,92-top,shadow);
    box(x,top,w-6,88-top,brick);
    box(x-1,top-2,w+2,2,ink);
    box(x,top-2,w-6,1,stone);
    box(x+5,top-5,15,3,shadow);
    box(x+6,top-5,13,1,brick);
    for(let y=top+3;y<62;y+=10) {
      box(x,y-2,w-6,1,stone);
      for(let k=x+4;k<x+w-12;k+=12) {
        box(k,y,9,6,ink);
        for(let pane=0;pane<3;pane++) {
          const lit=(k+y+pane*3)%7<2;
          box(k+pane*3,y+1,2,4,lit?light:glass);
          box(k+pane*3,y+1,2,1,lit?stone:glint);
        }
        box(k-1,y-1,11,1,light);
        box(k,y+6,9,1,shadow);
      }
    }
  }
  // Rounded glass stairwell, with stepped reflections on the curved face.
  for(let i=0;i<29;i++) {
    const curve=Math.round(5*Math.sqrt(1-((i-14)/14)**2));
    const color=i<4 || i>24 ? ink : i<9 || i>18 ? glass : day?'#7eb3bf':'#686290';
    box(24+i,curve-4,1,75,color);
    box(24+i,curve-4,1,2,stone);
    for(let y=4;y<63;y+=10) {
      box(24+i,y+curve,1,1,ink);
      box(24+i,y+curve+1,1,1,glint);
    }
    if(i%5===2) box(24+i,curve-2,1,65,glint);
    if(i>3 && i<24) box(24+i,32-i,1,4,'#fff3cc44');
  }
  // Stone arcade along the street.
  box(0,65,116,27,brick);
  box(0,66,116,3,shadow);
  for(const x of [3,59,70,81,92,103]) {
    box(x,74,9,15,stone);
    box(x+1,73,7,15,stone);
    box(x+2,72,5,15,stone);
    box(x+1,76,7,13,ink);
    box(x+2,74,5,14,glass);
    box(x+3,74,2,13,glint);
    box(x+1,87,7,2,shadow);
  }
  box(18,70,36,21,ink);
  for(let x=23;x<52;x+=6) box(x,75,5,12,glass);
  for(let i=0;i<4;i++) box(22-i,86+i*2,30+i*2,1,stone);
  for(const x of [15,52]) {
    box(x,68,6,24,shadow);
    box(x,68,4,24,stone);
    box(x+1,68,1,24,light);
  }
  box(0,63,118,3,stone);
  box(11,59,50,12,shadow);
  box(12,58,48,11,stone);
  box(14,57,44,2,light);
  const letters={
    U:[5,5,5,5,7],D:[6,5,5,5,6],C:[7,4,4,4,7],A:[2,5,7,5,5],
    L:[4,4,4,4,7],E:[7,4,6,4,7],4:[5,5,7,1,1],0:[7,5,5,5,7],
  };
  [...'UD CALLE 40'].forEach((letter,index)=>{
    letters[letter]?.forEach((row,y)=>{
      for(let x=0;x<3;x++) if(row & (4>>x)) box(15+4*index+x,61+y,1,1,ink);
    });
  });
  box(-2,92,124,4,shadow);
  box(-2,92,124,1,stone);
  box(-2,96,124,2,ink);
  // Red parasol and people outside the building.
  box(81,82,1,13,ink);
  for(let i=0;i<5;i++) {
    box(80-i*2,80+i,3+i*4,1,'#dc434b');
    box(81-i,80+i,2+i,1,'#ff7861');
  }
  for(const x of [29,37,76,87,102]) {
    box(x,87,2,3,ink);
    box(x-1,89,4,4,x%3?ink:light);
    box(x-1,93,1,2,ink);
    box(x+1,93,1,2,ink);
  }
  ctx.restore();
}
function landscape(ctx,day) {
  let seed=138;
  const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  const rect=brush(ctx);
  const ink=day?'#242d52':'#141329', shade=day?'#434977':'#2d2345';
  const haze=day?'#887aa0':'#94587c', amber=day?'#fff2bc':'#ffbf73';
  const sky=ctx.createLinearGradient(0,0,0,159);
  const colors=day?['#548ce2','#8fc5fa','#ffdfca','#fff5bd']:['#181c4a','#5a428a','#eb7793','#ffce75'];
  colors.forEach((color,i)=>sky.addColorStop(i/3,color));
  rect(0,0,W,H,sky);
  const glow=ctx.createRadialGradient(596,111,16,596,111,140);
  glow.addColorStop(0,'#ffed95cc');
  glow.addColorStop(1,'#ff9e6400');
  rect(0,0,W,185,glow);
  for(let i=0;i<630;i++){
    const x=rand(W),y=rand(91);
    if(day) continue;
    rect(x,y,1,1,'#ffdfc870');
    if(i%21===0) {
      rect(x-1,y,3,1,'#fff6cf');
      rect(x,y-2,1,5,'#fff6cf');
    }
  }
  function oval(x,y,rx,ry,color) {
    for(let i=-ry;i<=ry;i++){
      const r=Math.round(rx*Math.sqrt(1-(i/ry)**2));
      rect(x-r,y+i,2*r+1,1,color);
    }
  }
  oval(596,111,30,30,'#fffbd1');
  for(let i=0;i<30;i++){
    const left=rand(W), base=26+rand(105), size=28+rand(115);
    const tall=3+rand(12);
    for(let j=0;j<size;j++){
      const a=j/size*Math.PI;
      const h=Math.round((.76+.2*Math.cos(9*a)+.1*Math.sin(17*a))*tall*Math.sin(a)+rand(2));
      rect(left+j,base-h,1,h,day?'#fffcfa':base<70?'#9a5a90':'#e9878b');
      if(h>2) rect(left+j,base-2,1,2,day?'#ffe7d9':'#ffad8e');
    }
    rect(left-5,base,size+11,1,day?'#fff':'#ffcca2');
    rect(left+size*.17,base+3,size*.48,1,day?'#fff':'#ffbd9c');
  }

  // Three ridgelines of the Cerros Orientales, dotted with hillside barrios.
  function hills(points,wall,shade,lit) {
    for(let i=1;i<points.length;i++){
      const [l,a]=points[i-1], [r,b]=points[i];
      for(let x=l;x<r;x++){
        const y=Math.round(a+(b-a)*(x-l)/(r-l)+2*Math.sin(x/6)+Math.sin(x/2)-rand(3));
        rect(x,y,1,H-y,wall);
        const edge=Math.max(0,Math.floor((b-a)*.34+Math.sin(x/8)*4+rand(5)));
        rect(x,y,1,edge,shade);
        const density=Math.sin(x/18)*9+Math.sin(x/5)*2;
        for(let k=0;k<density;k++){
          const top=y+6+rand(50);
          rect(x,top,1+rand(2),1,lit && rand(4)===0 ? amber:shade);
        }
      }
    }
  }
  hills([[0,57],[117,105],[220,69],[348,125],[402,99],[505,139],[592,129],[621,141],[762,62],[835,106],[977,68],[W,106]],day?'#b2a5ce':'#ac6085','#ffbd9b55',false);
  hills([[0,103],[80,118],[184,94],[319,136],[410,117],[459,146],[527,154],[620,140],[680,113],[734,81],[760,94],[838,53],[915,117],[W,68]],day?'#7982b4':'#654073',haze,true);
  hills([[0,145],[100,116],[190,145],[302,126],[394,156],[476,143],[593,174],[691,144],[772,106],[841,90],[951,154],[1050,107],[W,101]],day?'#526492':'#443362',day?'#7784a2':'#835070',true);

  // Monserrate chapel and the two stations.
  for(let x=610;x<=730;x++) rect(x,cable(x),1,1,shade);
  rect(724,76,27,5,shade);
  rect(730,69,15,8,'#ffd6ae');
  rect(739,69,6,8,haze);
  rect(729,67,17,2,shade);
  rect(731,61,5,10,'#ffe8ce');
  rect(732,63,2,3,shade);
  rect(730,60,7,2,shade);
  rect(733,54,1,7,shade);
  rect(731,56,5,1,shade);
  for(let x=731;x<744;x+=4) rect(x,72,2,4,shade);

  const windows=day?['#abc4de','#92add4','#ffdfba']:['#ffcd87','#ff9774','#ffe8ac'];
  function block(x,floor,w,h,front,side,pitch=4) {
    const y=floor-h;
    rect(x,y,w,h,front);
    const edge=Math.floor(w*.32);
    rect(x,y,edge,h,side);
    rect(x,y,w,1,'#ffd9b277');
    rect(x+2,y-2,w*.54,2,front);
    if(rand(4)===0) rect(x+3,y-5,1,5,front);
    const panes=rand(3)+1;
    for(let row=y+2;row<floor-1;row+=pitch) {
      if(panes===3) rect(x,row,w,1,side);
      for(let col=x+1;col<x+w-1;col+=pitch){
        const lit=rand(10)<3;
        const color=lit?windows[rand(3)]:col<x+edge?front:side;
        rect(col,row,Math.min(pitch-1,panes),pitch>=5?2:1,color);
      }
    }
  }
  for(let x=-4;x<W;x+=5) block(x,202,6+rand(4),21+rand(27),day?'#74759c':'#714567',day?'#a799b0':'#b1687e',3);
  for(let x=-4;x<W;x+=12) block(x,217,13+rand(5),30+rand(33),day?'#596390':'#51385e',haze);
  // Glass offices, curved brick terraces and the stepped towers of Bacatá.
  for(const [x,h,w] of [[83,77,31],[126,110,24],[245,92,27],[315,76,24],[376,122,31],[411,98,19],[505,80,17],[665,84,23],[845,113,25],[884,81,30],[983,95,24]]){
    block(x,226,w,h,shade,day?'#7785a6':'#765179',4);
    for(let k=0;k<4;k++) rect(x+w-2-k*2,226-h+k*6,1,h-k*6,'#ffc3a94a');
  }
  for(const x of [203,928,977]){
    for(let j=0;j<16;j++){
      const y=208-4*j;
      const start=x+Math.floor(j*.85);
      rect(start,y,32-j,4,shade);
      rect(start+1,y,29-j,2,day?'#c2836f':'#a05562');
      rect(start+2,y,10,1,'#ffc49b');
      if(j%3) rect(start+12,y+2,3,1,amber);
    }
  }
  // Torre Colpatria with an illuminated crown and antenna.
  block(458,225,28,129,shade,ink,4);
  for(let i=0;i<7;i++) rect(458+4*i,96,1,126,day?'#b29795':'#99647b');
  for(let i=0;i<3;i++) rect(458,95+i*3,28,3,['#ffcf58','#567cf5','#ef5355'][i]);
  rect(462,91,20,4,ink);
  rect(466,86,11,5,shade);
  rect(471,62,1,25,ink);
  rect(471,61,1,2,'#ff694a');
  rect(475,74,1,14,ink);
  for(let x=0;x<W;x+=17) block(x,229,18+rand(5),21+rand(33),shade,day?'#73678b':'#61415f',4);
  function tree(x,y,r) {
    rect(x-1,y-r,2,r,ink);
    const green=day?['#28365a','#39656e','#60907b']:['#1e1b37','#342345','#573651'];
    oval(x,y-r,r,r,green[0]);
    for(let j=0;j<9;j++){
      const a=rand(2*r)-r, b=rand(r)-r;
      oval(x+a,y-r+b,Math.ceil(r*.48),Math.ceil(r*.5),green[rand(2)+1]);
    }
  }
  // La Candelaria, tiled roofs, balconies and church towers.
  function house(x,y,w) {
    const wall=day?['#c79e90','#f3ce9b','#989ac1','#ad735c']:['#77425b','#b46b68','#615078','#874855'];
    rect(x,y-18,w,19,wall[rand(4)]);
    rect(x,y-18,w,3,'#21183699');
    for(let k=3;k<w-4;k+=6){
      rect(x+k,y-13,4,6,shade);
      rect(x+k+1,y-12,2,4,rand(3)?amber:ink);
      rect(x+k-1,y-7,6,2,ink);
    }
    for(let k=0;k<5;k++){
      rect(x-k,y-23+k,w+2*k,1,k%2?'#bc5c4c':'#8e4549');
      for(let i=1;i<w;i+=4) rect(x+i-k,y-23+k,2,1,'#ff976e');
    }
  }
  rect(0,223,W,113,shade);
  for(let x=0;x<W;x+=24) {
    if(x<505 || x>553) house(x,239+rand(6),25);
    if(x<486 || x>572) tree(x,248,5+rand(7));
  }
  for(let x=-12;x<W;x+=25) {
    if(x>440 && x<560) continue;
    if(x>570 && x<751 || x<170 || x>913) house(x,265+rand(6),29);
    else block(x,276,26,27+rand(43),shade,day?'#756081':'#603954',5);
  }
  function cathedral(x,y) {
    const plaster=day?'#ffd7ab':'#c88471';
    rect(x,y-44,60,44,plaster);
    for(let j=0;j<=11;j++) rect(x+30-j*2,y-56+j,1+j*4,1,j===11?amber:plaster);
    for(const dx of [0,47]){
      rect(x+dx,y-63,13,63,plaster);
      oval(x+dx+6,y-64,5,7,shade);
      rect(x+dx+6,y-77,1,9,ink);
      rect(x+dx+4,y-75,5,1,ink);
      for(const v of [62,47]){
        rect(x+dx-1,y-v,15,2,amber);
        rect(x+dx+4,y-v+4,5,8,shade);
        rect(x+dx+6,y-v+5,2,6,amber);
      }
    }
    for(let j=0;j<4;j++) rect(x-1,y-34+2*j,62,1,j%2?shade:amber);
    for(let j=0;j<3;j++){
      const u=x+13+17*j;
      oval(u,y-16,5,6,shade);
      rect(u-5,y-16,11,16,shade);
      rect(u-3,y-17,7,3,amber);
      rect(u-8,y-24,2,23,amber);
    }
    oval(x+30,y-43,4,4,shade);
    oval(x+30,y-43,2,2,amber);
  }
  cathedral(622,269);
  for(let x=0;x<W;x+=12){
    if(x<437 || x>563) tree(x,281+rand(6),6+rand(6));
  }
  for(let x=-5;x<W;x+=32){
    if(x<417 || x>547) block(x,324,33,36+rand(27),ink,shade,6);
  }
  // A broad avenue receding into the centre.
  for(let y=211;y<H;y++) {
    const middle=avenue(y), s=lane(y);
    rect(middle-s-5,y,2*s+11,1,shade);
    rect(middle-s-1,y,2*s+3,1,day?'#726485':'#37223e');
    rect(middle-s,y,2*s+1,1,ink);
    rect(middle-1,y,2,1,'#ee9c65');
    if(y%8<4) for(const sign of [-1,1]) rect(middle+sign*s*.52,y,1,1,'#fff0bf99');
  }
  for(const sign of [-1,1]){
    for(let i=0;i<9;i++){
      const y=216+i*6+i*i;
      const x=avenue(y)+sign*(lane(y)+6+i);
      tree(x,y,3+i);
      const top=y-7-i*3;
      const post=x-sign*(6+i);
      rect(post,top,1,y-top,shade);
      rect(post,top,-sign*(i+2),1,ink);
      rect(post-sign*i,top,2+Math.ceil(i/4),2,'#fff7b7');
      rect(post-sign*i-1,top-1,5,4,'#ffc47945');
    }
  }
  // Rooftops and telephone wires in the foreground.
  for(let x=-5;x<W;x+=28){
    if(x>410 && x<548) continue;
    tree(x,338,9+rand(13));
    if(rand(3)===0) {
      rect(x,294,36,48,ink);
      rect(x-1,294,38,2,shade);
      rect(x+5,284,16,10,ink);
      rect(x+22,258,1,37,ink);
      rect(x+12,264,22,1,ink);
    }
  }
  for(const [start,end] of [[0,290],[290,420],[705,860],[860,1079]]) {
    rect(start,236,4,110,ink);
    rect(start-6,244,16,3,ink);
    for(let x=start;x<end;x++) {
      const a=(x-start)/(end-start);
      for(const n of [0,1]) rect(x,245+4*n+(19+n*4)*Math.sin(a*Math.PI),1,1,ink);
    }
  }
  drawCampus(ctx,day);
  for(const [x,y,r] of [[309,300,12],[428,300,9],[322,320,11],[407,317,8],[347,332,11]]) tree(x,y,r);
  // Palo on the lookout.
  rect(690,311,155,25,ink);
  rect(688,308,158,3,shade);
  rect(688,307,158,1,haze);
  oval(731,296,9,11,ink);
  oval(729,285,8,6,ink);
  for(let i=0;i<6;i++){
    rect(722,276+i,1+i,1,ink);
    rect(736-i,276+i,1+i,1,ink);
  }
  for(let i=0;i<25;i++) rect(735+i,304-2*Math.cos(i*.27)-Math.max(0,i-16),2,3,ink);
}

function movingDetails(ctx,time,day) {
  ctx.clearRect(0,0,W,H);
  const rect=brush(ctx);
  const ink=day?'#283a61':'#231936';
  const t=time/1000;
  if(!day){
    for(let i=0;i<47;i++){
      const x=(i*139)%W,y=(i*29)%76;
      const pulse=Math.sin(t*2+i*8);
      if(pulse<0) continue;
      rect(x,y,1,1,'#fff6d1');
      if(pulse>.92) {
        rect(x-1,y,3,1,'#fff6d1');
        rect(x,y-1,1,3,'#fff6d1');
      }
    }
    if(Math.cos(t*4)>.5) rect(470,60,3,3,'#ff986b');
  }
  for(let i=0;i<8;i++) {
    const x=W-((t*13+469+i*9)%W);
    const y=43+Math.sin(x/39)*6+Math.sin(i*13)*11;
    const wing=Math.round(Math.sin(t*5+i));
    rect(x,y,1,1,ink);
    rect(x-2,y+wing,2,1,ink);
    rect(x+1,y+wing,2,1,ink);
  }
  for(const phase of [0,Math.PI]) {
    const x=670+Math.round(55*Math.sin(t*.15+phase+.8)),y=cable(x);
    rect(x,y,1,4,ink);
    rect(x-5,y+4,11,8,ink);
    rect(x-4,y+5,9,6,'#e65843');
    for(let i=-4;i<=2;i+=3) rect(x+i,y+5,2,3,'#fff1bb');
  }
  // Vehicles accelerate in screen space as they approach the viewer.
  for(let i=0;i<25;i++){
    const sign=i%2?1:-1;
    const progress=(t*.078+i*.379)%1;
    const depth=(sign>0?progress:1-progress)**2;
    const y=Math.round(212+depth*134);
    const x=avenue(y)+sign*Math.round(lane(y)*(i%4<2?.27:.75));
    const w=1+Math.round(depth*4);
    const bus=i%6===1;
    const color=bus?'#d83f43':i%3?'#96738d':'#ffc251';
    const h=bus?3*w:w;
    rect(x-w,y-h,2*w+1,h,color);
    rect(x-w+1,y-h+1,2*w-1,bus?w:1,ink);
    for(const s of [-1,1]) rect(x+s*w-1,y,2,1+Math.round(depth),sign>0?'#fff8bf':'#ff5552');
  }
}

export function mountDistricts(host) {
  const still=host.querySelector('.city');
  const live=host.querySelector('.traffic');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  for(const layer of [still,live]) {
    layer.width=W;
    layer.height=H;
  }
  const ctx=live.getContext('2d');
  let day, timer;
  function update() {
    clearInterval(timer);
    if (!host.open || document.hidden) return;
    const paint=()=>movingDetails(ctx,motion.matches?performance.now():0,day);
    paint();
    if(motion.matches) timer=setInterval(paint,80);
  }
  document.addEventListener('visibilitychange',update);
  motion.addEventListener('change',update);
  host.addEventListener('close',update);
  return light=>{
    if(day!==light) landscape(still.getContext('2d'),light);
    day=light;
    update();
  };
}
