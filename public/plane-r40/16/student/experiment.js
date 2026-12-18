'use strict';

function drawGeometryExperiment(parent,kind,state,persist){
  const panel=el('details',parent,undefined,'experiment');
  panel.dataset.experiment=kind;panel.open=state.experimentOpen;
  el('summary',panel,'滑走点 P を動かし、AP と端点を調べる');
  const tabs=el('div',panel,undefined,'views');
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','P の動ける区間');
  let mode=state.experimentTemplate==='half'?'half':'closed';
  // Positions in thousandths also include two close approaches to the open end.
  const positions=Array.from({length:130},(_,i)=>(i-40)*100).concat([8990,8999,9000]);
  const old=state.experimentValue;
  const defaults=mode==='half'?0:-4000;
  let m=positions.includes(old)&&!(mode==='half'&&old<0)?old:defaults;
  const controls={};
  for(const [k,name] of [['closed','−4 ≤ t ≤ 9'],['half','0 ≤ t < 9']]){
    controls[k]=button(tabs,name,()=>{
      mode=k;if(mode==='half'&&m<0)m=0;state.experimentTemplate=mode;remember();
    });
    controls[k].dataset.domain=k;
  }
  const lab=el('label',panel,'滑走位置 t（右端の 9 は境界との比較にも使う）');
  const slider=el('input',panel);slider.id='experimentValue';lab.htmlFor=slider.id;
  slider.type='range';slider.max=String(positions.length-1);slider.step='1';
  const fine=el('div',panel,undefined,'views');
  const prev=button(fine,'前の位置',()=>change(-1)),next=button(fine,'次の位置',()=>change(1));
  const ns='http://www.w3.org/2000/svg',graph=document.createElementNS(ns,'svg');
  graph.setAttribute('viewBox','0 0 330 255');graph.setAttribute('role','img');panel.append(graph);
  const out=el('output',panel);out.setAttribute('for',slider.id);
  el('p',panel,'右端付近では 8.9、8.99、8.999 を試せる。実際の点はこれらの間にも置ける。');
  function node(name,attrs,owner=graph){const n=document.createElementNS(ns,name);for(const [key,val] of Object.entries(attrs))n.setAttribute(key,String(val));owner.append(n);return n;}
  function line(a,b,attrs,owner=graph){return node('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs},owner);}
  function label(x,y,text,owner=graph,size=15){node('text',{x,y,'font-family':'sans-serif','font-size':size,'text-anchor':'middle',fill:'#2d4154',stroke:'#fff','stroke-width':3,'paint-order':'stroke'},owner).textContent=text;}
  function mark(pos,name,color,open=false){
    node('circle',{cx:pos[0],cy:pos[1],r:open?4.5:3.1,fill:open?'white':color,stroke:color,'stroke-width':open?2:1,'data-station':name,'data-open':String(open)});
  }
  function detail(remaining){
    const group=node('g',{'data-inset':'gap'});
    node('rect',{x:178,y:13,width:139,height:76,rx:6,stroke:'#b2c2cc',fill:'white'},group);
    label(247,31,'右端付近を拡大',group,13);
    line([194,55],[301,55],{stroke:'#527260','stroke-width':2},group);
    node('circle',{cx:194,cy:55,r:3,fill:'#955125'},group);
    node('circle',{cx:301,cy:55,r:4,stroke:'#335a70','stroke-width':2,fill:mode==='half'?'white':'#335a70'},group);
    label(194,77,'P',group,12);label(301,77,'R',group,12);label(247,77,'PR = '+remaining,group,12);
  }
  function draw(){
    graph.replaceChildren();const open=mode==='half', t=m/1000;
    slider.min=open?'40':'0';slider.value=String(positions.indexOf(m));
    for(const [k,b] of Object.entries(controls))b.setAttribute('aria-pressed',String(k===mode));
    prev.disabled=m===(open?0:-4000);next.disabled=m===9000;
    const u=13.6,H=[114,213],A=[114,213-u*12],L=[114-u*4,213],R=[114+u*9,213],P=[114+u*t,213];
    const valid=!(open&&m===9000);
    line(L,R,{stroke:'#b8c7ce','stroke-width':1.6});
    line(open?H:L,R,{stroke:'#416a62','stroke-width':3,'data-active':'rail'});
    line(A,H,{stroke:'#738995','stroke-dasharray':'4 3','stroke-width':1.3,'data-reference':'AH'});
    node('path',{d:'M '+H[0]+' '+(H[1]-7)+' h 7 v 7',stroke:'#617581','stroke-width':1.2,fill:'none'});
    if(valid)line(A,P,{stroke:'#a35124','stroke-width':2.6,'data-live':'AP'});
    else line(A,R,{stroke:'#98745b','stroke-dasharray':'5 3','stroke-width':1.4,'data-limit':'AR'});
    mark(A,'A','#324c61');mark(L,'L','#35596b');mark(H,'H','#35596b');mark(R,'R','#35596b',open);
    if(valid)mark(P,'P','#a35124');
    label(A[0]-15,A[1]+4,'A');label(L[0],L[1]+23,m===-4000?'L = P':'L');label(H[0],H[1]+23,m===0?'H = P':'H');
    label(R[0],R[1]+23,m===9000&&valid?'R = P':'R');
    if(valid&&m!==-4000&&m!==0&&m!==9000)label(P[0],P[1]-12,'P');
    if(m>=8900&&m<9000)detail((9000-m)/1000);
    let message;
    if(valid){
      const squared=(144000000+m*m)/1000000,length=Math.sqrt(squared);
      const value=Number.isInteger(length)?'AP = '+length:'AP = √'+squared+' ≈ '+length.toFixed(5);
      message='t = '+t+'、'+value+'。';
      if(m===0)message+='P は垂足 H と一致し、AP は最小値 12。';
      else if(m===9000)message+='閉区間の右端 R で最大値 15 を取る。';
      else if(m<0)message+='H の左側では、t が増えると AP は短くなる。';
      else message+='H の右側では、t が増えると AP は長くなる。';
      if(open)message+=' この区間で 12 ≤ AP < 15。';
    }else message='t = 9 はこの区間に含まれず、P は置けない。破線 AR の長さ 15 は上限。AP は 15 にいくらでも近づくが、最大値はない。';
    out.textContent=message;slider.setAttribute('aria-valuetext',valid?'位置 '+t:'位置 9、区間外の右端');
    graph.setAttribute('aria-label','A=(0,12) と水平な滑走路。'+message);
  }
  function remember(){state.experimentValue=m;draw();persist();}
  function change(step){m=positions[Number(slider.value)+step];remember();}
  slider.addEventListener('input',()=>{m=positions[Number(slider.value)];remember();});
  panel.addEventListener('toggle',()=>{if(!panel.isConnected||state.experimentOpen===panel.open)return;state.experimentOpen=panel.open;persist()});
  draw();
}
