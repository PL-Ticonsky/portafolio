// A continuous panorama. The street and skyline share world coordinates with
// the traffic, birds and cable car, even when the visitor pans or resizes.
const W=1080, H=336;
const campusX=372;
const gateX=campusX-14, gateY=208;
export const campusCentre=campusX/W;
const cable=(x,line=0)=>Math.round(156-(x-610)*.66+(8+line*16)*Math.sin(Math.PI*(x-610)/120));
const avenue=y=>Math.round(543-(y-211)*.47);
const lane=y=>Math.round(2+(y-211)*.25);

function brush(ctx) {
  return (x,y,w,h,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
}

// Two wings recede from the curved glass corner on Calle 40.
// Project one column at a time to keep the stepped edges on the pixel grid.
function drawCampus(ctx,day) {
  ctx.save();
  ctx.translate(gateX,gateY);
  const box=brush(ctx);
  const ink=day?'#263459':'#1b172f';
  const shadow=day?'#5d5874':'#3d2947';
  const stone=day?'#e4c292':'#ba7867';
  const trim=day?'#ffdfaa':'#ffaf79';
  const glow=day?'#fff3cd':'#ffdc8c';
  const glass=day?'#53849c':'#43456d';
  const shine=day?'#c1e5e0':'#a792b5';
  const ground=x=>Math.round(90-(x>0?x*.16:-x*.21));
  let seed=296;
  const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);

  // Street, paving slabs and curb wrapping the corner.
  for(let x=-60;x<96;x++) {
    const y=ground(x);
    box(x,y,1,28,ink);
    box(x,y,1,9,day?'#87819a':'#56374f');
    box(x,y+3,1,2,shadow);
    box(x,y+9,1,1,x%17<3?shadow:stone);
    box(x,y+11,1,2,shadow);
    if(Math.abs(x%21)<10) box(x,y+21,1,1,day?'#c7b899':'#785265');
  }
  for (const side of [-1,1]) {
    const west=side<0, length=west?41:76;
    const brick=west?(day?'#987679':'#6c4253'):(day?'#c89572':'#975862');
    const strip=west?shadow:stone;
    function column(u,top,end,color) {
      const x=u*side;
      const roof=(west?11:1)+u*.08;
      const y=v=>Math.round(roof+v*(ground(x)-roof)/90);
      box(x,y(top),1,y(end)-y(top),color);
    }
    for(let i=0;i<length;i++){
      column(i,0,90,brick);
      column(i,-3,0,shadow);
      column(i,-4,-3,west?stone:trim);
      if(i>13 && i<32) column(i,-7,-4,shadow);
      if(i===13 || i===length-2) column(i,0,90,strip);
      for(let j=0;j<19;j++) {
        const y=rand(90);
        column(i,y,y+1,'#58294525');
      }
    }
    let start=west?9:15;
    while(start<length-6) {
      const span=Math.min(length-start-1,Math.round(15-start*.085));
      for(let row=0;row<6;row++) {
        const top=row*11;
        const lit=rand(10)<(west?2:4);
        for(let k=0;k<span;k++){
          const u=start+k;
          column(u,top,top+1,strip);
          if(k<2) continue;
          column(u,top+2,top+9,shadow);
          const pane=lit?glow:(west?shadow:glass);
          column(u,top+4,top+8,k%4===2?ink:pane);
          if(k%4!==2) column(u,top+7,top+8,lit?trim:shine);
          column(u,top+2,top+4,ink);
          column(u,top+1,top+2,west?brick:day?trim:'#e29573');
        }
      }
      // Arched openings on the ground floor.
      for(let k=0;k<span;k++) {
        const u=start+k;
        const rise=Math.round(5*Math.sqrt(Math.max(0,1-(2*k/span-1)**2)));
        column(u,66,89,strip);
        column(u,67,69,brick);
        if(k<2 || k>span-2) continue;
        column(u,77-rise,89,shadow);
        column(u,79-rise,89,k===Math.floor(span*.5)?ink:glass);
        if(k===3) column(u,79-rise,89,trim);
      }
      start+=span;
    }
  }

  // Reflect the warm sky and the cool silhouettes opposite the stairwell.
  for(let x=-12;x<=12;x++) {
    const curve=Math.sqrt(1-(x/12)**2);
    const top=Math.round(4*curve);
    const side=x<-6 || x>9;
    box(x,top-4,1,69,side?ink:glass);
    box(x,top-5,1,2,side?stone:trim);
    if(!side) {
      box(x,top,1,19,day?'#79b5c8':'#826582');
      box(x,top+19,1,3,day?'#a0ced1':'#bf807f');
      box(x,top+31+rand(7),1,32,day?'#41627e':'#323253');
      box(x,top+13-x,1,5,'#fff5cf35');
    }
    for(let y=7;y<63;y+=11) box(x,y+top,1,1,ink);
    if([-11,-8,-3,3,8,11].includes(x)) box(x,top-2,1,68,side?shadow:shine);
    if(x===4 || x===5) box(x,top,1,63,'#c1e6fc42');
  }
  // Recessed entrance, steps and the small UD monogram on the stone lintel.
  box(-15,68,32,22,ink);
  for(let x=-10;x<=10;x+=5) {
    box(x,75,4,10,glass);
    box(x,75,4,2,stone);
    box(x,71,3,1,glow);
  }
  for(let i=0;i<4;i++) box(-10-i,84+2*i,22+i*2,1,i%2?stone:(day?'#b88e80':'#865765'));
  for(const x of [-16,13]) {
    box(x,67,5,22,shadow);
    box(x+1,68,3,21,stone);
    box(x+3,68,1,21,trim);
  }
  box(-18,62,38,8,stone);
  box(-19,61,40,1,trim);
  box(-18,69,38,2,shadow);
  ['1010110','1010101','1010101','1010101','1110110'].forEach((line,row)=>{
    for(let i=0;i<line.length;i++) if(line[i]==='1') box(i-3,63+row,1,1,ink);
  });

  // Students, a street vendor and lamp posts.
  for(const x of [-25,-7,4,22,26,42,50,66]){
    const y=ground(x)+rand(5);
    box(x,y-7,2,2,ink);
    box(x-1,y-5,3,3,rand(4)?ink:trim);
    box(x-1,y-2,1,3,ink);
    box(x+1,y-2,1,3,ink);
  }
  const parasol=ground(38);
  box(38,parasol-9,1,13,ink);
  for(let i=0;i<5;i++) {
    box(37-2*i,parasol-10+i,4*i+3,1,'#b3324d');
    box(37-i,parasol-10+i,2*i+2,1,'#ff7162');
  }
  for(const x of [-19,57]) {
    const y=ground(x)+7;
    box(x,y-25,1,25,ink);
    box(x-5,y-25,6,1,ink);
    box(x-6,y-24,5,2,glow);
    if(!day) {
      const light=ctx.createRadialGradient(x-4,y-23,1,x-4,y-23,13);
      light.addColorStop(0,'#ffa95f88');
      light.addColorStop(1,'#ffa95f00');
      box(x-17,y-36,27,27,light);
    }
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
  const colors=day?['#548ce2','#8fc5fa','#ffdfca','#fff5bd']:['#12173b','#533779','#ec7690','#ffcf75'];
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
  // Uneven cloud banks with warm lower edges and small detached wisps.
  for(let i=0;i<30;i++){
    const left=rand(W), base=26+rand(105), size=28+rand(115);
    const tall=4+rand(15);
    const far=base<69;
    const middle=day?'#fff1e9':far?'#85518b':'#d2748d';
    const edge=day?'#fffbe4':far?'#fca18d':'#ffcf92';
    for(let j=0;j<size;j++){
      const a=j/size*Math.PI;
      const bottom=Math.round(Math.sin(a*4+i)*.54);
      const puff=(offset,radius)=>Math.sqrt(Math.max(0,1-((a/Math.PI-offset)/radius)**2));
      const lobes=Math.max(.48*puff(.28,.21),puff(.5+.12*Math.cos(i),.19),.6*puff(.73,.15));
      const h=Math.max(1,Math.round((lobes*.73+Math.sin(a)*.22)*tall+rand(2)));
      const y=base+bottom;
      rect(left+j,y-h,1,h,middle);
      if(h>3) rect(left+j,y-h,1,Math.round(h*.54),day?'#fffdf9':far?'#614484':'#b26991');
      if(h>6) rect(left+j,y-h,1,1,day?'#ffffff':'#ffb58a99');
      if(j<size*.55 || h>4) rect(left+j,y-1,1,1,edge);
    }
    rect(left-4,base,size*.17,1,edge);
    rect(left+size*.19,base+3,size*.38,1,edge);
    rect(left+size*.62,base+3,5,1,edge);
  }
  // The sun is low at x=596. Break the light into facets on the slopes
  // facing it, leaving the wooded slopes on the other side in shade.
  function hills(points,wall,light,rim) {
    for(let i=1;i<points.length;i++){
      const [l,a]=points[i-1], [r,b]=points[i];
      for(let x=l;x<r;x++){
        const u=(x-l)/(r-l);
        const y=Math.round(a+(b-a)*u+1.6*Math.sin(x/6)+Math.sin(x/2)-rand(3));
        rect(x,y,1,H-y,wall);
        if ((596-x)*(b-a)<=0) continue;
        const fold=Math.sin(3*x/17)+.45*Math.sin(x/2.7);
        const depth=Math.round(Math.abs(b-a)*.52*Math.sin(Math.PI*u)**.6*(.72+.29*fold));
        if(depth<2) continue;
        rect(x,y,1,depth,light);
        if(fold>0) rect(x,y,1,1+rand(2),rim);
        if(depth>6 && rand(3)===0) rect(x,y+depth+1,1,2,light);
      }
    }
  }
  hills([[0,57],[117,105],[220,69],[348,125],[402,99],[505,139],[592,129],[621,141],[762,62],[835,106],[977,68],[W,106]],
    ...(day?['#ada6ce','#dfc7cd','#ffe1bc']:['#a65c83','#ce7988','#ed9d8b']));
  hills([[0,103],[80,118],[184,94],[319,136],[410,117],[459,146],[527,154],[620,140],[680,113],[724,79],[747,78],[760,88],[838,53],[915,117],[W,68]],
    ...(day?['#7584b2','#939ac1','#c5b7c7']:['#674374','#895078','#b86881']));
  hills([[0,145],[100,116],[190,145],[302,126],[394,156],[476,143],[593,174],[691,144],[772,106],[841,90],[951,154],[1050,107],[W,101]],
    ...(day?['#526492','#677da4','#8a94b9']:['#443362','#593b69','#704571']));

  // Monserrate. The wooded spur continues beneath the terrace and station.
  const forest=day?'#42577a':'#49315d', pine=day?'#29485d':'#302449';
  for(let x=618;x<803;x++) {
    const dx=x-736;
    const slope=Math.max(0,Math.abs(dx)-12);
    const rise=dx<0?slope*.94-Math.max(0,slope-32)*.29:slope*.92;
    const top=77+Math.round(rise+Math.sin(x/4)+rand(3));
    const depth=Math.max(0,137-top-Math.round(dx*.4+Math.sin(x/5)*2));
    if(!depth) continue;
    rect(x,top,1,depth,forest);
    const branch=Math.round(9+Math.sin(x/4)*3+Math.sin(x/2));
    if(depth>branch+3 && dx<-10) rect(x,top+3,1,branch,day?'#52648a':'#573964');
    const shadow=branch+Math.max(0,12-dx)*2;
    if(depth>shadow) rect(x,top+shadow,1,depth-shadow,pine+'45');
    if (slope<32) {
      const h=rand(5)+1;
      rect(x,top-h,1,h+rand(6),pine);
      if(dx<0 && rand(3)===0) rect(x,top-h,1,1,day?'#9da58b':'#af6477');
    }
  }
  for(const [x,y,h] of [[721,82,6],[724,80,9],[746,79,5],[751,82,10],[755,83,7],[759,87,6]]) {
    for(let j=0;j<h;j++) {
      const r=Math.floor(j/4);
      rect(x-r,y-h+j,r*2+1,1,pine);
    }
  }
  const ivory=day?'#fffced':'#ffe3c1', stone=day?'#b6bbcc':'#c28b8c';
  rect(723,76,26,4,pine);
  rect(724,76,24,1,stone);
  for(let j=0;j<4;j++) rect(725+j*2,78+j,13-j*2,1,day?'#8187a1':'#794967');
  rect(729,67,18,9,stone);
  rect(729,67,10,9,ivory);
  for(let j=0;j<4;j++) rect(731-j,63+j,13+2*j,1,j?shade:haze);
  rect(731,57,7,12,ivory);
  rect(736,57,2,12,stone);
  rect(730,56,9,2,shade);
  rect(732,55,5,1,shade);
  rect(734,49,1,7,shade);
  rect(732,51,5,1,shade);
  rect(733,59,1,1,shade);
  rect(732,60,3,4,shade);
  rect(733,62,1,1,amber);
  rect(730,65,8,1,stone);
  rect(733,70,2,6,shade);
  rect(732,71,4,5,shade);
  for(const x of [730,737,740,743,746]) rect(x,69,1,4,shade);
  // Keep the city layout stable when the mountain silhouettes change.
  seed=967923266;
  const windows=day?['#abc4de','#92add4','#ffdfba']:['#ffcd87','#ff9774','#ffe8ac'];
  function block(x,floor,w,h,front,side,pitch=4) {
    const y=floor-h;
    rect(x,y,w,h,front);
    const edge=Math.floor(w*.32);
    const sideX=x<596?x+w-edge:x;
    rect(sideX,y,edge,h,side);
    const facingSun=x<596?x+w-1:x;
    rect(facingSun,y,1,h,day?'#ffdec84f':'#ff997036');
    rect(x,y,w,1,'#ffd9b277');
    rect(x+2,y-2,w*.54,2,front);
    if(rand(4)===0) rect(x+3,y-5,1,5,front);
    const panes=rand(3)+1;
    for(let row=y+2;row<floor-1;row+=pitch) {
      if(panes===3) rect(x,row,w,1,side);
      for(let col=x+1;col<x+w-1;col+=pitch){
        const lit=rand(10)<3;
        const color=lit?windows[rand(3)]:col>=sideX && col<sideX+edge?front:side;
        if(!day && lit && pitch>=4 && (col*row)%7===1) rect(col-1,row-1,panes+2,3,'#ff88452d');
        rect(col,row,Math.min(pitch-1,panes),pitch>=5?2:1,color);
      }
    }
  }
  for(let x=-4;x<W;x+=5) block(x,202,6+rand(4),21+rand(27),day?'#74759c':'#714567',day?'#a799b0':'#b1687e',3);
  for(let x=-4;x<W;x+=12) block(x,217,13+rand(5),30+rand(33),day?'#596390':'#51385e',haze);
  // Atmospheric perspective separates the foothills from the central towers.
  const mist=ctx.createLinearGradient(0,113,0,218);
  mist.addColorStop(0,'#ef9db000');
  mist.addColorStop(1,day?'#ffe1da94':'#f88b955f');
  rect(0,113,W,105,mist);
  // Glass offices, curved brick terraces and the stepped towers of Bacatá.
  for(const [x,h,w] of [[83,77,31],[126,110,24],[245,92,27],[315,76,24],[376,122,31],[411,98,19],[505,80,17],[694,84,23],[845,113,25],[884,81,30],[1033,95,24]]){
    block(x,226,w,h,shade,day?'#7785a6':'#765179',4);
    for(let k=0;k<4;k++) rect(x<596?x+w-2-k*2:x+1+k*2,226-h+k*6,1,h-k*6,'#ffc3a94a');
  }
  for(let j=0;j<16;j++){
    const y=208-4*j;
    const start=203+Math.floor(j*.85);
    rect(start,y,32-j,4,shade);
    rect(start+1,y,29-j,2,day?'#c2836f':'#a05562');
    rect(start+2,y,10,1,'#ffc49b');
    if(j%3) rect(start+12,y+2,3,1,amber);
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
    const green=day?['#263a55','#265766','#488077','#88aa76']:['#191931','#29213f','#483053','#925067'];
    oval(x,y-r,r,r,green[0]);
    for(let j=0;j<9;j++){
      const a=rand(2*r)-r, b=rand(r)-r;
      const color=rand(2)+1;
      const cx=x+a,cy=y-r+b, radius=Math.ceil(r*.49);
      oval(cx,cy,radius,radius,green[color]);
      // Jagged treetops and broken rim light on the sun-facing side.
      for(let k=0;k<radius*3;k++) {
        const n=Math.abs((x*701+y*17+k*1237+j*233)%127);
        const dx=n%(radius*2+1)-radius;
        const dy=Math.round(Math.sqrt(radius*radius-dx*dx));
        rect(cx+dx,cy-dy+(n%4)-2,1+n%3,1+n%2,
          green[color===2 && (x<596?dx:-dx)>0 && n%3===1?3:color]);
      }
    }
  }
  // La Candelaria, tiled roofs, balconies and church towers.
  function house(x,y,w) {
    y-=Math.abs(Math.round(Math.sin(x*.731)*8));
    const tile=(x%7+7)%7;
    const roof=tile<2?'#5d3952':tile<5?'#853f51':'#a65451';
    const wall=day?['#c79e90','#f3ce9b','#989ac1','#ad735c']:['#77425b','#b46b68','#615078','#874855'];
    rect(x,y-18,w,19,wall[rand(4)]);
    rect(x,y-18,w,3,'#21183699');
    for(let k=3;k<w-4;k+=6){
      rect(x+k,y-13,4,6,shade);
      rect(x+k+1,y-12,2,4,rand(3)?(day?'#849aba':amber):ink);
      rect(x+k-1,y-7,6,2,ink);
    }
    for(let k=0;k<5;k++){
      rect(x-k,y-23+k,w+2*k,1,k%2?'#b66055':roof);
      for(let i=1;i<w;i+=4) rect(x+i-k,y-23+k,2,1,tile<2?'#b46d6d':'#f59069');
    }
  }
  rect(0,223,W,113,shade);
  for(let x=0;x<W;x+=24) {
    if(x<505 || x>553) house(x,239+rand(6),25);
    if(x<486 || x>572) tree(x,248,5+rand(7));
  }
  // Movistar Arena. Concentric eaves follow the curve of the oval bowl.
  function arena(x,y) {
    const steel=day?'#647696':'#4b4669', glass=day?'#354e79':'#221e40';
    const blue=day?'#007ebc':'#176eb0', led=day?'#66caff':'#62e6ff';
    const silver=day?'#d7e4ed':'#98829b';
    const ring=(u,h)=>Math.round(h*Math.sqrt(Math.max(0,1-(u/62)**2)));
    for(let j=0;j<22;j++) {
      const span=52+j;
      rect(x-span,y+33+j,2*span,1,day?'#777697':'#4b3755');
      if(j%4===1) rect(x-span,y+33+j,2*span,1,steel);
    }
    oval(x,y+40,59,7,ink);
    oval(x,y+36,54,7,steel);
    oval(x,y+35,54,6,glass);
    for(let u=-61;u<=61;u++) {
      const k=x+u, arc=ring(u,10);
      if(Math.abs(u)<54) {
        rect(k,y+12,1,20+arc,glass);
        const bay=Math.round(47*Math.asin(u/54));
        if(bay%6===0) rect(k,y+22,1,11+arc,steel);
        else if(bay%3 && Math.abs(u)>10) {
          rect(k,y+25+arc,1,4,day?'#83abc6':'#fbad7b');
          rect(k,y+25+arc,1,1,day?'#c3dfe4':'#fff4c3');
        }
        rect(k,y+30+arc,1,1,steel);
      }
      // Upper roof and stepped wraparound ribbons.
      const roof=y+3-ring(u,15);
      rect(k,roof,1,13+arc+ring(u,15),steel);
      rect(k,roof,1,1,u<6?'#ffe2bf':silver);
      rect(k,roof+2,1,1,silver);
      const rib=Math.round(72*Math.asin(u/62));
      const lip=y+arc;
      if(lip>roof) {
        rect(k,roof+1,1,lip-roof, u<-20?'#ffdab630':'#2e234528');
        rect(k,lip-3,1,1,silver);
        rect(k,lip-1,1,1,glass);
      }
      for(let j=0;j<5;j++) {
        const row=y+2+arc+4*j+Math.round(Math.sin(u/19+j*.65)*2);
        rect(k,row,1,4,glass);
        rect(k,row,1,2,j===2?blue:u<-21?silver:steel);
        if(rib%5!==0) rect(k,row,1,1,j===2?led:u<-28?'#ffd8b6':silver);
      }
      rect(k,y+22+arc,1,1,blue);
      if (rib%3) rect(k,y+23+arc,1,1,led);
    }
    for(let j=-7;j<=7;j++) {
      const a=j*.19;
      for(let r=0;r<15;r++) {
        const u=Math.round((36+1.6*r)*Math.sin(a));
        rect(x+u,y-7+Math.round(r*Math.cos(a)),2,1,j<0?'#ffd7ae88':'#bdadc555');
      }
    }
    oval(x,y-8,41,5,steel);
    oval(x,y-9,39,4,silver);
    oval(x,y-9,34,3,glass);
    oval(x,y-8,32,2,steel);
    // Backlit sign above the glazed entrance.
    rect(x-11,y+9,23,19,glass);
    rect(x-10,y+10,21,17,blue);
    rect(x-9,y+11,19,15,day?'#078dc7':'#144880');
    ['000000000001110','001110000011111','011111000111111','111111100111011',
     '111001111110011','110000111100011','110000011000111','011000000000110','011000000000110']
      .forEach((line,j)=>[...line].forEach((pixel,i)=>{
        if(pixel==='1') rect(x-7+i,y+14+j,1,1,day?'#f3ffff':'#86ffff');
      }));
    rect(x-13,y+34,27,2,steel);
    rect(x-12,y+34,25,1,led);
    for(let u=-10;u<11;u+=4) rect(x+u,y+36,3,5,day?'#96c6de':'#ffcf93');
    for(let i=0;i<5;i++) rect(x-14-i*2,y+41+i*2,29+4*i,1,silver);
    for(const side of [-1,1]) {
      for(let i=0;i<4;i++) {
        const dx=side*(30+i*9);
        const base=y+49-Math.round(i**1.5);
        rect(x+dx,base-9,1,9,ink);
        rect(x+dx-1,base-9,3,2,day?silver:amber);
        if(!day) rect(x+dx-1,base,3,1,'#f59d6e92');
      }
      for(let i=0;i<7;i++) {
        const dx=side*(35+i*5);
        oval(x+dx,y+53-i%3,6,4,shade);
        oval(x+dx-2,y+51-i%3,4,3,day?'#386865':'#392b4d');
      }
    }
  }
  arena(959,189);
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
  for(let x=610;x<=730;x++) {
    rect(x,cable(x),1,1,shade);
    rect(x,cable(x,1),1,1,shade);
  }
  rect(722,77,8,5,shade);
  rect(721,76,10,1,day?'#ac6462':'#df8463');
  rect(723,78,2,2,amber);
  rect(726,78,3,4,ink);

  // The lower cable-car terminus rises from the neighbourhood below.
  rect(604,159,14,24,shade);
  rect(602,157,18,3,ink);
  rect(604,155,12,2,haze);
  rect(609,154,3,4,ink);
  rect(613,158,5,6,ink);
  for(let j=0;j<3;j++) {
    rect(605,162+5*j,5,3,day?'#87b0c6':'#ec9b74');
    rect(607,162+5*j,1,3,shade);
  }
  rect(615,169,2,15,shade);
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
      rect(post-sign*i,top,2+Math.ceil(i/4),2,day?'#a9aeca':'#fff7b7');
      if(!day) rect(post-sign*i-1,top-1,5,4,'#ffc47945');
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
  for(const [x,y,r] of [[308,295,17],[433,287,11],[450,292,12],[319,319,13],[431,316,13],[343,336,12],[415,337,11]]) tree(x,y,r);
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
      const x=(i*139)%W,y=(i*29)%49;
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
  // Separate uphill and downhill cables so the cabins pass at mid-span.
  for(const line of [1,0]) {
    const x=670+Math.round(54*Math.sin(t*.15+line*Math.PI+.8)),y=cable(x,line);
    const paint=line?'#bb3741':'#e14939';
    for(let dx=-2;dx<=2;dx++) rect(x+dx,cable(x+dx,line)-1,1,2,ink);
    rect(x,y,1,5,ink);
    rect(x-2,y+3,5,1,ink);
    rect(x-6,y+4,13,11,ink);
    rect(x-7,y+6,15,7,ink);
    rect(x-5,y+4,11,1,'#ffad6e');
    rect(x-6,y+5,13,1,paint);
    rect(x-6,y+11,13,2,paint);
    rect(x-5,y+13,11,1,'#a53342');
    for(const dx of [-5,-1,3]) {
      rect(x+dx,y+6,3,4,day?'#8bd0e2':'#ffe3a2');
      rect(x+dx,y+6,3,1,day?'#5386b6':'#dd8866');
      rect(x+dx,y+7,1,2,'#fff8df');
    }
    rect(x-1,y+9,2,1,ink);
    rect(x-2,y+10,4,1,ink);
    rect(x+4,y+8,1,2,ink);
    rect(x-6,y+11,12,1,'#ffa763');
    rect(x-1,y+11,3,2,'#fff1c6');
    rect(x-4,y+15,9,1,ink);
  }
  // Vehicles accelerate in screen space as they approach the viewer.
  for(let i=0;i<25;i++){
    const sign=i%2?-1:1;
    const progress=(t*.078+i*.379)%1;
    const depth=(sign<0?progress:1-progress)**2;
    const y=Math.round(212+depth*134);
    const x=avenue(y)+sign*Math.round(lane(y)*(i%4<2?.27:.75));
    const w=1+Math.round(depth*4);
    const bus=i%6===1;
    const color=bus?'#d83f43':i%3?'#96738d':'#ffc251';
    const h=bus?2*w:w+1;
    rect(x-w,y-h,2*w+1,h,color);
    rect(x-w+1,y-h+1,2*w-1,Math.max(1,Math.floor(h*.45)),ink);
    if(w>2) {
      rect(x-w+1,y-h,2*w-1,1,'#ffd6aa8c');
      rect(x-w+2,y-h+1,1,1,'#777296');
      if(bus) rect(x-w+1,y-2,w*2-1,1,'#fe8952');
    }
    if(!day && w>2) rect(x-w,y+2,2*w,2,sign<0?'#ffc67433':'#ee455331');
    for(const s of [-1,1]) rect(x+s*w-1,y,2,1+Math.round(depth),sign<0?'#fff8bf':'#ff5552');
  }
}

// A low-slung cruiser parked just below the curb on Calle 40.
function parkBike(button) {
  button.style.left=(gateX+25)/W*100+'%';
  button.style.top=(gateY+109)/H*100+'%';
  button.style.width=32/W*100+'%';
  const box=brush(button.querySelector('canvas').getContext('2d'));
  const black='#100e20', leather='#3d2b3c', steel='#777691', chrome='#d6e0ed';
  const red='#b63533', orange='#ff742f', gold='#ffc66d', white='#fff5cd';
  box(1,18,39,2,'#09081b99');
  for(const x of [7,34]) {
    for(let y=-5;y<=5;y++) {
      const r=[2,3,4,5,5,5][5-Math.abs(y)];
      box(x-r,14+y,2*r+1,1,black);
    }
    for(let y=-3;y<=3;y++) {
      const r=[1,2,3,3][3-Math.abs(y)];
      box(x-r,14+y,2*r+1,1,y<0?steel:chrome);
      if(Math.abs(y)<3) box(x-r+1,14+y,2*r-1,1,leather);
    }
    box(x-1,13,3,3,steel);
    box(x,14,1,1,white);
  }
  // Raked chrome forks, high bars, mirror and headlamp.
  for(let i=0;i<7;i++) {
    box(27+i,2+i*2,3,3,black);
    box(28+i,2+i*2,1,3,chrome);
  }
  box(23,1,6,2,black);
  box(27,0,3,1,chrome);
  box(29,3,4,4,black);
  box(32,3,2,4,gold);
  box(33,4,2,2,white);
  box(35,4,3,2,'#ffd77977');
  box(38,4,3,2,'#ffd77933');
  box(31,8,6,1,orange);
  box(35,9,4,1,red);
  // Rear fender, saddle and pinstriped fuel tank.
  box(1,7,11,3,black);
  box(0,8,3,2,'#ff4846');
  box(3,7,8,1,gold);
  box(3,8,10,1,orange);
  box(8,9,6,1,red);
  box(10,6,4,3,black);
  box(12,8,15,8,black);
  box(14,8,5,1,leather);
  box(20,5,8,5,black);
  box(21,4,5,1,black);
  box(21,5,5,1,gold);
  box(19,6,8,3,orange);
  box(18,8,7,1,red);
  box(21,7,4,1,white);
  // Finned V-twin, crankcase and two staggered exhaust pipes.
  for(let i=0;i<3;i++) {
    box(14+i,10+i,4,1,i===1?steel:chrome);
    box(22-i,10+i,4,1,i===1?steel:chrome);
  }
  box(17,13,5,4,steel);
  box(18,13,3,3,chrome);
  box(19,14,2,2,leather);
  for(const [x,y] of [[7,14],[5,16]]) {
    box(x,y,17-x,2,steel);
    box(x+1,y,15-x,1,chrome);
  }
  box(22,15,5,1,chrome);
  box(26,12,1,3,steel);
}

export function mountDistricts(host) {
  parkBike(host.querySelector('#campus-bike'));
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
