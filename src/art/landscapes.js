// A shared pixel grid keeps the three studies crisp, including at fractional zoom.
export function paintScene(canvas, lights, moving, scene, day) {
  const unit = Math.max(2, Math.round(canvas.clientHeight / 260));
  const w = Math.round(canvas.clientWidth / unit);
  const h = Math.round(canvas.clientHeight / unit);
  if (!w || !h) return;
  for (const layer of [canvas, lights, moving]) {
    layer.width = w;
    layer.height = h;
  }
  const ctx = canvas.getContext('2d');
  const shine = lights.getContext('2d');
  const fx = moving.getContext('2d');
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
    // The clickable Bogotá canvas supplies the only skyline. Continue its
    // dusk palette into mist behind the catalog, with slow, level cloud banks.
    const clouds = Array.from({length:14},()=>({
      x:rand(w), y:rand(h*.47)+h*.08, speed:1+rand(5)*.48,
      wisps:Array.from({length:7},()=>[rand(26),rand(5),6+rand(26)])
    }));
    return time=>{
      for(const cloud of clouds) {
        const x=(cloud.x+time*cloud.speed)%(w+66)-66;
        for(const [dx,dy,size] of cloud.wisps) {
          rect(x+dx,cloud.y+dy,size,1,day?'#fff9ed60':'#f4a09924',fx);
        }
      }
    };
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
    const fireflies = [];
    for (let i=0;i<w*.23;i++) {
      const x=rand(w), y=rand(h);
      if (x>w*.04 && x<w*.51 && rand(5)!==0) continue;
      fireflies.push([x,y,rand(20)]);
    }
    return time=>{
      for (const [x,y,phase] of fireflies) {
        const u=round(x+6*Math.sin(phase+time*.61));
        const v=round(y+4*Math.sin(x+time*.84));
        fx.globalAlpha=.55+.44*Math.sin(time*1.6+y);
        glow(u,v,4,'#ffba4d8f',fx);
        rect(u,v,1,1,'#fff6ab',fx);
      }
      fx.globalAlpha=1;
    };
  }
  function orbits() {
    sky(day ? ['#bdc9f8','#e2eaff','#f8dfed'] : ['#10132e','#252356','#4c3463']);
    const narrow=canvas.clientWidth<=850;
    const cx=round(w*(narrow ? .84 : .74));
    const cy=round(Math.min(h*.34,(narrow ? 166 : 185)/unit));
    glow(cx,cy,h*.54,day?'#ffa9b377':'#844a9f88');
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
    const r=Math.min(26,round(w*.056),round(76/unit),round(h*.094));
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
    return time=>{
      // A small moon travels on a tilted ellipse, passing behind the planet.
      const angle=time*.65;
      const dx=round(2.12*r*Math.cos(angle));
      const dy=round(.72*r*Math.sin(angle)-dx*.32);
      const visibility=Math.sin(angle)>0 ? 1 : Math.max(0,Math.min(1,(Math.hypot(dx,dy)-r+2)/5));
      if (visibility) {
        fx.globalAlpha=visibility;
        const x=cx+dx, y=cy+dy;
        glow(x,y,7,'#ffe2b3af',fx);
        rect(x-2,y-1,5,3,planet[0],fx);
        rect(x-1,y-2,3,5,planet[0],fx);
        rect(x,y-2,2,4,'#fff3c2',fx);
        rect(x-1,y-1,4,2,'#fff3c2',fx);
        fx.globalAlpha=1;
      }
      // Staggered shooting stars, with a short trail that fades to the sky.
      for(let i=0;i<3;i++) {
        const phase=(time+i*3)%9;
        if(phase>1.6) continue;
        const x=w*(.97-i*.16)-phase*44, y=cy*.38+phase*24;
        for(let j=0;j<16;j++) {
          fx.globalAlpha=Math.sin(Math.PI*phase/1.6)*(1-j/16);
          rect(x+j*2,y-j,2,1,day?'#81529a':'#ffe4cd',fx);
        }
        fx.globalAlpha=1;
      }
    };
  }
  const animate = {cerros:hills,bosque:woods,orbitas:orbits}[scene]();
  return time=>{
    fx.clearRect(0,0,w,h);
    animate(time);
  };
}
