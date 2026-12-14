// All distances are in the same grid as the background. The boulevard
// converges on one point just below the skyline.
export const avenue=y=>Math.round(543-(y-211)*.47);
export const lane=y=>Math.round(3+(y-211)*.285);

export function traffic(rect,t,day) {
  const ink='#17162b', glass=day?'#416681':'#383551';
  const colors=['#faa735','#8a8faa','#fff2ca','#bd4752','#6174a3','#ebbe51'];
  const cars=[];
  for(let track=0;track<4;track++) {
    const inbound=track<2;
    const count=track%2?6:5;
    for(let i=0;i<count;i++) {
      // Cars within a lane retain their spacing. Adjacent lanes pass at
      // different speeds. Sort by depth so near vehicles occlude far ones.
      const progress=(t/(10+track%2*2)+i/count+track*.073)%1;
      const d=inbound?progress:1-progress;
      const depth=.32*d+.68*d*d;
      const y=Math.round(212+depth*147);
      const x=avenue(y)+Math.round(lane(y)*[-.75,-.27,.27,.75][track]);
      cars.push({x,y,inbound,depth,bus:(track===0||track===3)&&i===2,color:colors[(i+track*2)%colors.length]});
    }
  }
  for(const {x,y,inbound,depth,bus,color} of cars.sort((a,b)=>a.y-b.y)) {
    const r=Math.round(1+depth*6);
    const body=bus?'#cd3645':color;
    const lamp=inbound?(day?'#ecddba':'#fff8ce'):'#ff4e4d';
    if(r<2) {
      rect(x-1,y-2,3,2,body);
      rect(x-1,y-1,3,1,ink);
      rect(x-1,y,1,1,lamp);
      rect(x+1,y,1,1,lamp);
      continue;
    }
    const h=bus?2*r+2:r+2;
    const top=y-h, front=y-Math.max(1,Math.round(r*.55));
    rect(x-r-1,y,2*r+3,2,'#110e2299');
    if(!day) {
      for(let j=1;j<=r;j++) {
        const spread=Math.ceil(j*.38);
        for(const side of [-1,1]) rect(x+side*(r-1)-j*.48-spread,y+j,spread*2,1,
          inbound?(j<3?'#ffdc9266':'#ffd68a26'):'#f24a5938');
      }
    }
    for(const side of [-1,1]) rect(x+(r-1)*side-1,y-1,2,3,ink);
    const overhang=bus?0:Math.min(2,r-2);
    rect(x-r+overhang,top+1,2*r+1-overhang*2,h-1,body);
    rect(x-r,front-1,2*r+1,y-front+2,body);
    const edge=x-r+overhang+1;
    rect(edge,top,2*(r-overhang)-1,1,'#ffdeb9');
    for(let j=top+1;j<front;j++) {
      const inset=Math.round(overhang*(front-j)/(front-top));
      rect(x-r+1+inset,j,2*(r-inset)-1,1,glass);
    }
    rect(edge,top+1,Math.max(1,r-overhang-1),1,day?'#97c1d5':'#9c7589');
    rect(x-r,front,2*r,1,'#ffe2c166');
    rect(x+r,front-1,1,y-front+1,'#371e4266');
    if(bus) {
      rect(x-r+1,top+1,2*r-1,2,ink);
      rect(x-r+2,top+1,r,1,'#ffba43');
      rect(x,top+3,1,h-4,ink);
      rect(x-r,y-2,2*r+1,1,'#f3884a');
    }
    if(r>3) {
      rect(x-r-1,front-1,1,1,ink);
      rect(x+r+1,front-1,1,1,ink);
      rect(x-2,y-1,5,1,ink);
      rect(x-1,y,3,1,'#ffe179');
    }
    for(const side of [-1,1]) {
      const u=x+(side>0?r-1:2-r);
      if(!day) rect(u-2,y-2,4,3,inbound?'#fff5b94f':'#fa3d4e60');
      rect(u-1,y-1,2,1,lamp);
    }
  }
}
