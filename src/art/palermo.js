// The table and façade share one pixel grid. Only the balls are animated.
const left=558, top=263;
const letters={
  A:'01110 10001 11111 10001 10001', B:'11110 10001 11110 10001 11110',
  E:'11111 10000 11110 10000 11111', I:'111 010 010 010 111',
  L:'1000 1000 1000 1000 1111', M:'10001 11011 10101 10001 10001',
  O:'01110 10001 10001 10001 01110', P:'11110 10001 11110 10000 10000',
  R:'11110 10001 11110 10100 10010'
};
export function sidewalk(rect,day) {
  const x=left-5, y=top+56;
  for(let j=0;j<17;j++) {
    rect(x-j,y+j,90+j*2,1,day?'#514e6c':'#201a32');
    if(j<8) {
      rect(x-j,y+j,90+j*2,1,day?'#716682':'#45324a');
      for(let k=0;k<7;k++) rect(x-j+15*k,y+j,1,1,'#291d3466');
    }
    if(j===8) rect(x-j,y+j,90+j*2,1,day?'#cb9276':'#915667');
    if(!day && j%3!==0) {
      rect(x+16-j%4,y+j,18+j%4,1,'#39bc9838');
      rect(x+61-j%4,y+j,7+j%4,1,'#ffae6c50');
    }
  }
}

export function palermo(rect,day) {
  const box=(x,y,w,h,c)=>rect(left+x,top+y,w,h,c);
  const dark='#17152b', trim=day?'#ffc194':'#d88b65', gold=day?'#fff3be':'#ffcf78';
  const brick=day?'#b86154':'#7e4049', shade=day?'#714052':'#46283f';
  const teal=day?'#148279':'#155556', neon=day?'#abffdc':'#76efc1';
  function write(text,x,y,c) {
    for(const ch of text) {
      const rows=letters[ch].split(' ');
      rows.forEach((row,v)=>[...row].forEach((p,u)=>{if(p==='1') box(x+u,y+v,1,1,c)}));
      x+=rows[0].length+1;
    }
  }
  // A recessed corner, stepped parapet and a projecting eight-ball sign.
  box(0,5,80,51,dark);
  box(1,6,68,48,brick);
  box(69,7,10,47,shade);
  for(let v=8;v<53;v+=4) {
    for(let u=2;u<67;u+=8) box(u+(v%8?0:3),v,4,1,shade);
    box(70,v,7,1,brick);
  }
  box(3,3,64,4,shade);
  box(9,1,52,5,brick);
  box(10,1,50,1,trim);
  box(-1,5,72,2,trim);
  box(4,7,61,13,dark);
  box(5,8,59,1,teal);
  box(5,18,59,1,teal);
  write('PALERMO',14,12,'#a54734');
  write('PALERMO',14,11,gold);
  for(const x of [7,59]) {
    box(x,13,4,1,trim);
    box(x+1,12,2,3,trim);
  }
  box(0,21,70,6,teal);
  for(let i=0;i<70;i+=5) box(i,21,2,5,'#26786a');
  box(18,20,35,8,dark);
  write('BILLAR',20,21,neon);
  box(-1,27,72,1,neon);
  box(66,8,14,2,dark);
  for(let i=-8;i<=8;i++) {
    const r=Math.round(Math.sqrt(68-i*i));
    box(74-r,14+i,2*r+1,1,neon);
    if(Math.abs(i)<8) {
      const inner=Math.round(Math.sqrt(50-i*i));
      box(74-inner,14+i,2*inner+1,1,dark);
    }
    if(Math.abs(i)<5) {
      const k=Math.round(Math.sqrt(22-i*i));
      box(74-k,14+i,2*k+1,1,'#fff1d0');
    }
  }
  ['111','101','111','101','111'].forEach((row,v)=>[...row].forEach((p,u)=>{
    if(p==='1') box(73+u,12+v,1,1,dark);
  }));
  box(70,8,3,1,'#a8c3ce');
  // Pendant lamps and the green felt behind the shop window.
  box(4,29,44,23,dark);
  box(6,30,40,19,shade);
  for(const x of [15,36]) {
    box(x,29,1,4,dark);
    for(let i=0;i<4;i++) box(x-i,32+i,1+i*2,1,teal);
    box(x-3,35,7,1,gold);
    for(let i=0;i<6;i++) box(x-3-i,36+i,7+2*i,1,'#ffc46124');
  }
  for(let i=0;i<6;i++) box(11-i,40+i,29+2*i,1,i?'#188568':trim);
  box(6,46,39,2,trim);
  box(8,48,3,3,dark);
  box(40,48,3,3,dark);
  for(const x of [7,25,42]) box(x,45,2,1,dark);
  box(51,29,15,25,dark);
  box(53,31,11,19,teal);
  for(const x of [54,59]) box(x,32,4,12,day?'#aac3c6':'#ed9d64');
  box(55,39,1,5,shade);
  box(60,39,1,5,shade);
  box(61,45,2,1,gold);
  box(0,54,81,2,shade);
  box(-2,56,85,1,trim);
  box(-3,57,87,2,dark);
  for(let j=0;j<3;j++) box(50-j,54+2*j,17+2*j,1,trim);
}

export function billiards(rect,elapsed) {
  const progress=Math.min(1,elapsed/.42);
  const breakTime=Math.min(1,Math.max(0,(elapsed-.42)/.85));
  const spread=1-(1-breakTime)**2;
  const ball=(x,y,color)=>rect(left+x,top+y,2,2,color);
  ball(15+13*progress-5*spread,42+spread,'#fff9cf');
  ball(30+10*spread,42-1*spread,'#ffca41');
  ball(32+3*spread,41+3*spread,'#16112a');
  ball(32-10*spread,43-2*spread,'#ff6355');
}
