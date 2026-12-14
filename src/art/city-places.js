import {t} from '../i18n/i18n.js';

// Record the owner of each painted pixel. Later surfaces (including trees)
// cover earlier buildings in exactly the same order as on the visible canvas.
export function cityPlaces(host,width,height,activate) {
  const viewport=host.querySelector('.city-view');
  const layer=host.querySelector('.districts');
  const label=host.querySelector('#city-label');
  const picker=host.querySelector('#city-places');
  const ids=new Uint16Array(width*height);
  let places, current, selected, timeout;
  function reset() {
    clear();
    ids.fill(0);
    places=[null];
    current=0;
  }
  function start(name) {
    current=places.length;
    places.push({id:current,name,rows:[],left:width,right:0,top:height,bottom:0});
  }
  function end() { current=0; }
  function paint(x,y,w,h) {
    const left=Math.max(0,Math.min(x,x+w)), right=Math.min(width,Math.max(x,x+w));
    if(left>=right) return;
    for(let j=Math.max(0,y);j<Math.min(height,y+h);j++) ids.fill(current,j*width+left,j*width+right);
  }
  function finish() {
    for(let y=0;y<height;y++) {
      for(let x=0;x<width;) {
        const id=ids[y*width+x], left=x++;
        if(!id) continue;
        while(x<width && ids[y*width+x]===id) x++;
        const place=places[id];
        place.rows.push([left,y,x-left]);
        place.left=Math.min(place.left,left);
        place.right=Math.max(place.right,x);
        place.top=Math.min(place.top,y);
        place.bottom=y;
      }
    }
    picker.length=1;
    const counts=new Map();
    const ordered=places.slice(1).filter(p=>p.rows.length).sort((a,b)=>a.left-b.left);
    for(const p of ordered) {
      const index=(counts.get(p.name)||0)+1;
      counts.set(p.name,index);
      p.title=t(p.name)+(index>1?' · '+index:'');
      p.x=(p.left+p.right)/2;
      p.y=(p.top+p.bottom)/2;
      picker.add(new Option(p.title,p.id));
    }
  }
  function hit(event) {
    const bounds=layer.getBoundingClientRect();
    const x=Math.floor((event.clientX-bounds.left)*width/bounds.width);
    const y=Math.floor((event.clientY-bounds.top)*height/bounds.height);
    if(x<0 || y<0 || x>=width || y>=height) return;
    return places[ids[y*width+x]];
  }
  function clear() {
    clearTimeout(timeout);
    const hadSelection=!!selected;
    selected=null;
    if(hadSelection) activate(null);
    label.textContent='';
    if(document.activeElement!==picker) picker.selectedIndex=0;
    viewport.classList.remove('over-building');
  }
  function position() {
    if(!selected) return;
    const bounds=layer.getBoundingClientRect();
    const x=bounds.left+selected.x*bounds.width/width;
    const y=bounds.top+selected.top*bounds.height/height;
    const bottom=bounds.top+(selected.bottom+1)*bounds.height/height;
    const left=bounds.left+selected.left*bounds.width/width;
    const right=bounds.left+selected.right*bounds.width/width;
    if(bottom<0 || y>host.clientHeight || right<0 || left>host.clientWidth) return clear();
    const half=label.offsetWidth/2+9;
    label.style.left=Math.max(half,Math.min(host.clientWidth-half,x))+'px';
    label.style.top=Math.max(68,Math.min(host.clientHeight-label.offsetHeight-12,y-label.offsetHeight-12))+'px';
  }
  function show(place) {
    clearTimeout(timeout);
    selected=place;
    label.textContent=place.title;
    position();
    if(!selected) return;
    activate(place.name);
    timeout=setTimeout(clear,2600);
  }
  picker.addEventListener('blur',()=>{ picker.selectedIndex=0; });
  picker.addEventListener('change',()=>{
    const place=places[picker.value];
    if(!place) return clear();
    viewport.scrollTo({left:place.x*layer.offsetWidth/width-viewport.clientWidth/2,
      top:place.y*layer.offsetHeight/height-viewport.clientHeight/2,behavior:'instant'});
    show(place);
  });
  viewport.addEventListener('scroll',position);
  host.addEventListener('close',clear);
  return {reset,start,end,paint,finish,clear,
    hover(event) { viewport.classList.toggle('over-building',!!hit(event)); },
    click(event) {
      const place=hit(event);
      if(place) show(place);
      else clear();
    },
    highlight(rect) {
      if(!selected) return;
      for(const [x,y,w] of selected.rows) rect(x,y,w,1,'#ffe39b26');
    }
  };
}
