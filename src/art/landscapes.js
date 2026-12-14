// A shared pixel grid keeps the three studies crisp, including at fractional zoom.
export function paintScene(canvas, lights, scene, day) {
  const unit = Math.max(2, Math.round(canvas.clientHeight / 260));
  const w = Math.round(canvas.clientWidth / unit);
  const h = Math.round(canvas.clientHeight / unit);
  if (!w || !h) return;
  for (const layer of [canvas, lights]) {
    layer.width = w;
    layer.height = h;
  }
  const ctx = canvas.getContext('2d');
  const shine = lights.getContext('2d');
  let seed = 4807;
  const rand = n => Math.floor((seed = seed*16807 % 2147483647)*n / 2147483647);
  const round = Math.round;
  const rect = (x,y,a,b,color,c=ctx) => {
    c.fillStyle = color;
    c.fillRect(round(x),round(y),round(a),round(b));
  };
  function line(x,y,u,v,color) {
    const n = Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y),1));
    for (let i=0;i<=n;i++) rect(x+(u-x)*i/n,y+(v-y)*i/n,1,1,color);
  }
  function sky(colors) {
    const gradient = ctx.createLinearGradient(0,0,0,h);
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
    rect(0,0,w,h,gradient);
  }
  function glow(x,y,r,color,c=ctx) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,g,c);
  }
  function oval(x,y,a,b,color) {
    for (let i=-b;i<=b;i++) {
      const width = round(a*Math.sqrt(1-(i/b)**2));
      rect(x-width,y+i,2*width+1,1,color);
    }
  }
  function spark(x,y,color) {
    rect(x-1,y,3,1,color,shine);
    rect(x,y-2,1,5,color,shine);
    rect(x,y,1,1,color);
    glow(x,y,6,color+'55',shine);
  }
  function ridge(y,amplitude,color) {
    const phase = rand(20);
    let drift = 0;
    for (let x=0;x<w;x++) {
      drift = drift*.86+(rand(3)-1)*.78;
      const z = x*.029+phase;
      const top = y + amplitude*(Math.sin(z)+.45*Math.sin(z*2.3)+.17*Math.sin(z*5.4))+drift;
      rect(x,top,1,h,color);
    }
  }
  function pine(x,y,size,color) {
    rect(x,y-size,1,size,color);
    for (let i=1;i<size*.91;i++){
      const width = round(i*.21*(1-(i%5)*.08));
      rect(x-width,y-size+i,2*width+1,1,color);
    }
  }
  function hills() {
    sky(day ? ['#a3caed','#fbe6da','#e4d8ef','#8dabc9'] : ['#131934','#653e64','#303058','#121529']);
    glow(w*.72,h*.42,w*.36,day?'#fff6d9aa':'#e4797775');
    for (let i=0;i<w/2;i++) {
      const x=rand(w), y=rand(h*.36);
      if (i%18===0) spark(x,y,'#ffdeb0');
      else rect(x,y,1,1,'#ffede170');
    }
    for (let i=0;i<15;i++) {
      const x=rand(w), y=rand(h*.32)+h*.1;
      for(let j=0;j<8;j++) rect(x+rand(30),y+rand(5),6+rand(28),1,day?'#fff9ed6b':'#f4a09930');
    }
    ridge(h*.46,12,day?'#c6afca':'#744563');
    ridge(h*.52,10,day?'#a3a3c5':'#493761');
    ridge(h*.58,13,day?'#959ec1':'#2f2b50');
    for (let row=0;row<3;row++) {
      const buildings = day ? ['#a5aac8','#909abe','#7984ab'] : ['#3a3053','#232143','#15182f'];
      for (let x=-1;x<w;) {
        const width = 4+rand(9);
        const top = round(h*(.66+row*.12)-rand(33));
        rect(x,top,width,h,buildings[row]);
        rect(x,top,width,1,'#ffcfb054');
        rect(x+1,top-2,3,2,buildings[row]);
        if (rand(7)===0) {
          rect(x+2,top-10,1,9,buildings[row]);
          rect(x+2,top-11,1,1,'#ff8273',shine);
        }
        for (let y=top+3;y<h;y+=3) {
          for(let j=1;j<width-1;j+=3) {
            if (rand(4)===0) rect(x+j,y,2,1,rand(3)?'#efaf8b75':'#ffda98c0');
          }
        }
        x+=width+rand(2);
      }
    }
    ridge(h*.91,12,day?'#728eaa':'#10162c');
  }
  function woods() {
    sky(day ? ['#94c8cb','#f2f2cc','#93bfac'] : ['#0e162c','#22445a','#0c1a30']);
    const leaf = day ? ['#568e88','#73ad8c','#adda91','#f1edb2'] : ['#0c192c','#133648','#1c5b60','#418f7b'];
    glow(w*.64,h*.25,h*.54,day?'#fffbd6':'#52e0c934');
    for(let i=0;i<3;i++) {
      const color = day?['#649fa221','#5b888930','#44888050'][i]:['#091e3436','#08142b40','#09142861'][i];
      for(let x=rand(14);x<w;x+=15+rand(23)) {
        const trunk = 1+i*2+rand(4);
        rect(x,0,trunk,h,color);
        const y = h*.18+rand(h*.4);
        for(let j=0;j<trunk;j++) line(x+j,y,x+j+28,y-37,color);
      }
    }
    for (let i=0;i<10;i++) {
      const x=rand(w), size=4+rand(16);
      for(let y=0;y<h*.72;y++) rect(x-y*.46,y,size,1,day?'#fff8cb29':'#8aeee80a');
    }
    ridge(h*.79,9,leaf[1]);
    for(let x=0;x<w;x+=3+rand(9)) pine(x,h*.9+rand(19),25+rand(43),leaf[0]);
    function lantern(x,y) {
      rect(x,0,1,y,'#18213a');
      for(let j=0;j<y;j+=4) rect(x,j,1,1,'#86726a');
      glow(x,y+4,22,'#ff914773');
      glow(x,y+4,13,'#ffbc5780',shine);
      rect(x-3,y,7,10,'#643944');
      rect(x-2,y+1,5,8,'#fa8e47');
      rect(x-1,y+2,3,6,'#ffe69f');
      rect(x-4,y,9,1,'#281e32');
      rect(x-2,y-2,5,2,'#463143');
      rect(x-4,y+10,9,1,'#322336');
      rect(x,y+11,1,2,'#feab57');
    }
    lantern(w*(canvas.clientWidth < 850 ? .79 : .535),h*.26);
    lantern(w*.98,h*.38);
    if (w>310) lantern(w*.018,h*.19);
    for(let x=0;x<w;x+=3) {
      const edge = round(12+24*Math.abs(2*x/w-1)**4+5*Math.sin(x*.09)+rand(6));
      if (rand(5)===0) {
        const length=rand(27)+5;
        for(let y=0;y<length;y++) {
          rect(x,edge+y,1,1,leaf[1]);
          if (y%4===0) oval(x+(y%8?2:-2),edge+y,2,1,leaf[2]);
        }
      }
      rect(x,0,4,edge,leaf[0]);
      for(let i=0;i<4;i++) oval(x+rand(5),edge-i*3,4+rand(6),2+rand(4),leaf[rand(3)]);
    }
    for(let x=0;x<w;x+=2) {
      const bank = h-9-23*Math.abs(2*x/w-1)**3-4*Math.sin(x*.081);
      rect(x,bank,3,h,leaf[0]);
      for(let j=0;j<4;j++) oval(x,bank+rand(7)-3,2+rand(6),2+rand(3),leaf[rand(3)]);
      if(rand(7)===0) {
        rect(x,bank-7,1,6,'#abd480');
        oval(x,bank-7,2,1,rand(2)?'#ff977a':'#efc472');
        rect(x,bank-7,1,1,'#fff6b4');
      }
    }
    for (let i=0;i<w*.23;i++) {
      const x=rand(w), y=rand(h);
      if (x>w*.04 && x<w*.51 && rand(5)!==0) continue;
      rect(x,y,1,1,'#ffe8a7',i%2?ctx:shine);
      glow(x,y,4,'#ffba4d72',shine);
    }
  }
  function orbits() {
    sky(day ? ['#bdc9f8','#e2eaff','#f8dfed'] : ['#10132e','#252356','#4c3463']);
    glow(w*.63,h*.35,h*.58,day?'#ffa9b377':'#844a9f88');
    const thread=day?'#7375aa77':'#b5b8f75c';
    const bright=day?'#7a6bb2':'#ffe3ba';
    for (let i=0;i<w*h/125;i++) {
      const x=rand(w), y=rand(h);
      if (i%36===0) spark(x,y,bright);
      else rect(x,y,1,1,rand(4)?thread:bright+'80');
    }
    for(let i=0;i<w/80;i++) {
      let x=rand(w), y=rand(h);
      for (let j=0;j<5;j++) {
        const u=x+rand(25)+5, v=y+rand(43)-21;
        line(x,y,u,v,thread);
        oval(x,y,1,1,bright);
        x=u; y=v;
      }
    }
    const narrow=canvas.clientWidth<=850;
    const cx=round(w*(narrow ? .84 : .61)), cy=round(h*(narrow ? .19 : .24));
    const r=Math.min(23,round(w*.052),round(h*.085));
    glow(cx,cy,r*2.6,'#fb9be074');
    function ring(radius,front,color) {
      for(let i=0;i<radius*4;i++) {
        const t=i*Math.PI/(radius*4)+(front?0:Math.PI);
        const x=radius*Math.cos(t);
        rect(cx+x,cy+radius*.21*Math.sin(t)-x*.32,1,1,color);
      }
    }
    const planet=day ? ['#af82cc','#e695ab','#ffbb9a','#ffdea3'] : ['#624289','#9a5d99','#da86a0','#ffc292'];
    for(let k=0;k<3;k++) ring(1.65*r+k,false,planet[2]);
    for(let y=-r;y<=r;y++) {
      const a=round(Math.sqrt(r*r-y*y));
      for(let x=-a;x<=a;x++){
        const band = round((y+.26*x+r)*.35);
        const shade = (x-y*.68)/r+(band%3===0?.4:0);
        rect(cx+x,cy+y,1,1,planet[shade>.94?3:shade>.18?2:shade>-.33?1:0]);
      }
    }
    for(let k=0;k<3;k++) ring(1.65*r+k,true,planet[k+1]);
    for(let t=0;t<2*Math.PI;t+=.004) {
      const x=w*.44*Math.cos(t);
      rect(cx+x,cy+h*.31*Math.sin(t)-x*.32,1,1,thread);
    }
    spark(cx+r*2,cy-r,bright);
    ridge(h*.86,10,day?'#a595ca':'#2a2151');
    ridge(h*.95,12,day?'#7d7fb2':'#151735');
  }
  if (scene==='cerros') hills();
  if (scene==='bosque') woods();
  if (scene==='orbitas') orbits();
}
