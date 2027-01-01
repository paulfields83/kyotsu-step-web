'use strict';

function drawGeometryExperiment(parent, kind, state, persist) {
  const panel = el('details', parent, undefined, 'experiment');
  panel.dataset.experiment = kind;
  panel.open = state.experimentOpen;
  el('summary', panel, '中心間距離を変えて共通接線を調べる');
  const templates = el('div', panel, undefined, 'views');
  templates.setAttribute('role', 'group');
  templates.setAttribute('aria-label', '二円の半径');
  let mode = state.experimentTemplate === 'equal' ? 'equal' : 'unequal';
  const modes = {};
  for (const [key, label] of [['unequal','半径 5 と 2'], ['equal','半径 3 と 3']]) {
    modes[key] = button(templates, label, () => {
      mode = key; state.experimentTemplate = key; draw(); persist();
    });
    modes[key].dataset.template = key;
  }
  const label = el('label', panel, '中心間距離 d（1目盛りは 0.1）');
  const slider = el('input', panel); slider.id = 'experimentValue'; label.htmlFor = slider.id;
  slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.step = '1';
  const last = state.experimentValue;
  slider.value = Number.isInteger(last) && last>=0 && last<=100 ? last : 50;
  const adjust = el('div', panel, undefined, 'views');
  const minus = button(adjust, '0.1 縮める', () => step(-1));
  const plus = button(adjust, '0.1 広げる', () => step(1));
  const ns = 'http://www.w3.org/2000/svg';
  const graph = document.createElementNS(ns, 'svg');
  graph.setAttribute('viewBox','0 0 360 210');graph.setAttribute('role','img');panel.append(graph);
  el('p',panel,'実線は共通外接線、破線は共通内接線を表す。丸印が接点。');
  const out = el('output', panel);out.setAttribute('for',slider.id);
  function shape(name, attrs) {
    const n=document.createElementNS(ns,name);
    for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,String(v));
    graph.append(n);return n;
  }
  function pointLabel(x,y,s) {
    shape('text',{x,y,'text-anchor':'middle','font-size':16,'font-family':'sans-serif',fill:'#23394e',stroke:'#fff','stroke-width':3,'paint-order':'stroke'}).textContent=s;
  }
  // Clip the whole supporting line to the plot, including a vertical tangent.
  function tangent(cx,cy,r,otherX,otherR,nx,ny,orientation,example) {
    const external = orientation === 1;
    const x = cx + r*nx, y=cy + r*ny, vx=-ny, vy=nx;
    let low=-Infinity,high=Infinity;
    for (const [origin,v,min,max] of [[x,vx,6,354],[y,vy,6,204]]) {
      if(Math.abs(v)<1e-10) continue;
      const a=(min-origin)/v, b=(max-origin)/v;
      low=Math.max(low, Math.min(a,b)); high=Math.min(high, Math.max(a,b));
    }
    const paint=external?'#176d65':'#a95422';
    const line=shape('line',{
      x1:x+low*vx,y1:y+low*vy,x2:x+high*vx,y2:y+high*vy,stroke:paint,
      'stroke-width':2.1,'data-tangent':external?'external':'internal','data-example':String(example)
    });
    if(!external) line.setAttribute('stroke-dasharray','6 4');
    return [[x,y,paint],[otherX+orientation*otherR*nx,cy+orientation*otherR*ny,paint]];
  }
  function draw() {
    const t=Number(slider.value),d=t/10,equal=mode==='equal';
    const R=equal?3:5,r=equal?3:2,scale=15,cx=92,cy=105,otherX=cx+d*scale;
    const counts={external:0,internal:0};const contacts=[];
    graph.replaceChildren();
    shape('circle',{cx,cy,r:R*scale,fill:'none',stroke:'#465971','stroke-width':3.4,'data-circle':'first'});
    shape('circle',{cx:otherX,cy,r:r*scale,fill:'none',stroke:'#7e4692','stroke-width':1.8,'data-circle':'second'});
    const coincident=t===0&&equal;
    if(coincident) {
      for(const [nx,ny] of [[0,-1],[Math.SQRT1_2,Math.SQRT1_2]]) {
        contacts.push(...tangent(cx,cy,R*scale,otherX,r*scale,nx,ny,1,true));
      }
    } else if(t>0) {
      for(const side of [1,-1]) {
        const shift=10*(R-side*r);
        if(shift>t)continue;
        const nx=shift/t, ny=Math.sqrt(Math.max(0,1-nx*nx));
        for(const signedY of (shift===t?[0]:[ny,-ny])) {
          contacts.push(...tangent(cx,cy,R*scale,otherX,r*scale,nx,signedY,side,false));
          counts[side===1?'external':'internal']++;
        }
      }
    }
    for(const [x,y,color] of contacts) shape('circle',{cx:x,cy:y,r:2.6,fill:color,stroke:'#fff','stroke-width':.7});
    shape('circle',{cx,cy,r:2.7,fill:'#314963'});
    if(t===0) pointLabel(cx,cy-11,'O₁ = O₂');
    else {
      shape('circle',{cx:otherX,cy,r:2.7,fill:'#6c3e81'});
      pointLabel(cx,cy-12,'O₁');pointLabel(otherX,cy+21,'O₂');
    }
    const distance=d.toFixed(1).replace(/\.0$/,'');
    const reading=coincident?'二円が重なる。共通接線は無数にあり、図はそのうち二例。':
      '共通外接線 '+counts.external+' 本、共通内接線 '+counts.internal+' 本。合計 '+(counts.external+counts.internal)+' 本。';
    out.textContent='d = '+distance+'　'+reading;
    slider.setAttribute('aria-valuetext','中心間距離 '+distance);
    graph.setAttribute('aria-label','半径 '+R+' と '+r+' の二円。'+out.textContent);
    for(const [k,b] of Object.entries(modes)) b.setAttribute('aria-pressed',String(k===mode));
    minus.disabled=t===0;plus.disabled=t===100;
  }
  function record(){state.experimentValue=Number(slider.value);draw();persist();}
  function step(delta){slider.value=Math.max(0,Math.min(100,Number(slider.value)+delta));record();}
  slider.addEventListener('input',record);
  panel.addEventListener('toggle',()=>{
    if(!panel.isConnected||state.experimentOpen===panel.open)return;
    state.experimentOpen=panel.open;persist();
  });
  draw();
}
