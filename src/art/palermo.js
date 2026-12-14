// Palermo sits in the row of tiled roofs to the west of Calle 40.
const left=132, top=214;
const letters={
  P:'1110 1001 1110 1000 1000', A:'0110 1001 1111 1001 1001',
  L:'1000 1000 1000 1000 1111', E:'1111 1000 1110 1000 1111',
  R:'1110 1001 1110 1010 1001', M:'10001 11011 10101 10001 10001',
  O:'0110 1001 1001 1001 0110'
};

export function palermo(rect,day) {
  const box=(x,y,w,h,c)=>rect(left+x,top+y,w,h,c);
  const dark=day?'#343551':'#251e37', trim=day?'#d6946e':'#af6455';
  const wood=day?'#925759':'#60364a', gold=day?'#fff2c4':'#ffc681';
  const felt=day?'#377b71':'#28675f';
  // Tiled cornice, shaded storefront and recessed side entrance.
  box(0,5,59,37,dark);
  box(1,6,54,34,wood);
  for(let j=0;j<5;j++) {
    box(2-j,1+j,51+j*2,1,wood);
    for(let x=4;x<55;x+=4) box(x-j,1+j,2,1,trim);
  }
  box(0,5,56,1,trim);
  box(2,6,51,13,dark);
  box(4,7,47,1,'#426568');
  box(4,17,47,1,'#426568');
  let x=10;
  for(const letter of 'PALERMO') {
    const rows=letters[letter].split(' ');
    rows.forEach((row,v)=>[...row].forEach((p,u)=>{
      if(p==='1') box(x+u,10+v,1,1,gold);
    }));
    x+=rows[0].length+1;
  }
  // Mirrored cues with a chalked tip, maple shaft and wrapped grip.
  for(const side of [-1,1]) {
    for(let j=0;j<12;j++) {
      const u=27+side*(19+Math.floor(j/3));
      box(u,7+j,1,1,j===0?'#82cbd1':j<8?'#f7d5a5':trim);
      if(j>=8) box(u+side,7+j,1,1,j===8?'#f7d5a5':'#964957');
    }
  }
  box(0,19,56,2,trim);
  box(1,20,54,1,wood);
  box(4,21,34,18,dark);
  box(6,22,30,15,day?'#635061':'#493147');
  for(const u of [13,28]) {
    box(u,21,1,4,dark);
    for(let j=0;j<3;j++) box(u-j,24+j,1+j*2,1,felt);
    box(u-2,27,5,1,gold);
    for(let j=0;j<4;j++) box(u-3-j,28+j,7+j*2,1,'#ffb85327');
  }
  for(let j=0;j<5;j++) box(10-j,31+j,22+2*j,1,j?felt:trim);
  box(6,36,30,1,trim);
  for(const u of [7,20,33]) box(u,35,2,1,dark);
  box(40,21,13,19,dark);
  box(42,23,9,16,wood);
  for(const u of [43,47]) box(u,24,3,10,day?'#adb6c5':'#dc905f');
  box(48,35,1,1,gold);
  box(0,42,59,8,dark);
  box(0,43,59,3,day?'#77708a':'#54374c');
  box(0,46,59,1,wood);
  for(let i=0;i<6;i++) box(5+i*9,43,1,3,dark);
  for(let j=0;j<3;j++) box(39-j,40+2*j,15+2*j,1,trim);
}

export function billiards(rect,elapsed) {
  const progress=Math.min(1,elapsed/.42);
  const breakTime=Math.min(1,Math.max(0,(elapsed-.42)/.85));
  const spread=1-(1-breakTime)**2;
  const ball=(x,y,color)=>rect(left+x,top+y,2,2,color);
  ball(15+7*progress-5*spread,33+spread,'#fff2ca');
  ball(24+7*spread,33-spread,'#ffc451');
  ball(26+2*spread,32+2*spread,'#91c8d9');
  ball(26-6*spread,34-2*spread,'#f47b65');
}
